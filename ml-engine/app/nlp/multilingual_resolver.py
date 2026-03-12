"""
TATVA — Multilingual Entity Resolver.

Cross-lingual entity resolution that works across Hindi and English.
Combines transliteration similarity, fuzzy string matching, and
known alias lookup to resolve entities across scripts.

Ensures "मोदी", "Narendra Modi", "PM Modi" all resolve to the same entity.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from typing import Dict, List, Optional, Set, Tuple

from app.nlp.entity_types import EntityType
from app.nlp.fuzzy_matching import jaro_winkler_similarity
from app.nlp.transliteration import (
    compute_transliteration_similarity,
    generate_transliteration_variants,
    is_devanagari,
    is_latin,
    normalize_unicode,
    transliterate_devanagari_to_latin,
    transliterate_latin_to_devanagari,
    KNOWN_TRANSLITERATIONS,
)


@dataclass
class ResolvedEntity:
    """Result of cross-lingual entity resolution."""

    canonical_name: str
    entity_type: EntityType
    confidence: float
    source_text: str
    method: str  # "exact", "transliteration", "fuzzy", "alias"
    aliases: List[str] = field(default_factory=list)


# ── Cross-lingual alias map ──
# Maps (Hindi term) -> (English canonical, EntityType)
CROSS_LINGUAL_ALIASES: Dict[str, Tuple[str, EntityType]] = {
    # Persons
    "मोदी": ("Narendra Modi", EntityType.PERSON),
    "नरेंद्र मोदी": ("Narendra Modi", EntityType.PERSON),
    "प्रधानमंत्री मोदी": ("Narendra Modi", EntityType.PERSON),
    "राहुल गांधी": ("Rahul Gandhi", EntityType.PERSON),
    "अमित शाह": ("Amit Shah", EntityType.PERSON),
    "जयशंकर": ("S. Jaishankar", EntityType.PERSON),
    "राजनाथ सिंह": ("Rajnath Singh", EntityType.PERSON),
    "शी जिनपिंग": ("Xi Jinping", EntityType.PERSON),
    "जो बाइडन": ("Joe Biden", EntityType.PERSON),
    # Organizations
    "डीआरडीओ": ("DRDO", EntityType.ORGANIZATION),
    "रक्षा अनुसंधान एवं विकास संगठन": ("DRDO", EntityType.ORGANIZATION),
    "इसरो": ("ISRO", EntityType.ORGANIZATION),
    "भारतीय अंतरिक्ष अनुसंधान संगठन": ("ISRO", EntityType.ORGANIZATION),
    "भारतीय वायु सेना": ("Indian Air Force", EntityType.ORGANIZATION),
    "भारतीय नौसेना": ("Indian Navy", EntityType.ORGANIZATION),
    "भारतीय सेना": ("Indian Army", EntityType.ORGANIZATION),
    "नाटो": ("NATO", EntityType.ORGANIZATION),
    "संयुक्त राष्ट्र": ("United Nations", EntityType.ORGANIZATION),
    "क्वाड": ("QUAD", EntityType.ORGANIZATION),
    "अडानी समूह": ("Adani Group", EntityType.ORGANIZATION),
    "अडानी": ("Adani Group", EntityType.ORGANIZATION),
    "रिलायंस": ("Reliance Industries", EntityType.ORGANIZATION),
    "टाटा": ("Tata Group", EntityType.ORGANIZATION),
    # Locations
    "भारत": ("India", EntityType.LOCATION),
    "चीन": ("China", EntityType.LOCATION),
    "पाकिस्तान": ("Pakistan", EntityType.LOCATION),
    "रूस": ("Russia", EntityType.LOCATION),
    "अमेरिका": ("United States", EntityType.LOCATION),
    "जापान": ("Japan", EntityType.LOCATION),
    "ऑस्ट्रेलिया": ("Australia", EntityType.LOCATION),
    "फ्रांस": ("France", EntityType.LOCATION),
    "नई दिल्ली": ("New Delhi", EntityType.LOCATION),
    "मुंबई": ("Mumbai", EntityType.LOCATION),
    "बीजिंग": ("Beijing", EntityType.LOCATION),
    "लद्दाख": ("Ladakh", EntityType.LOCATION),
    "अरुणाचल प्रदेश": ("Arunachal Pradesh", EntityType.LOCATION),
    "कश्मीर": ("Kashmir", EntityType.LOCATION),
    "गलवान": ("Galwan", EntityType.LOCATION),
    "दक्षिण चीन सागर": ("South China Sea", EntityType.LOCATION),
    "हिंद महासागर": ("Indian Ocean", EntityType.LOCATION),
    # Technology
    "राफेल": ("Rafale", EntityType.TECHNOLOGY),
    "ब्रह्मोस": ("BrahMos", EntityType.TECHNOLOGY),
    "तेजस": ("Tejas", EntityType.TECHNOLOGY),
    "अग्नि": ("Agni", EntityType.TECHNOLOGY),
    "चंद्रयान": ("Chandrayaan", EntityType.TECHNOLOGY),
    "गगनयान": ("Gaganyaan", EntityType.TECHNOLOGY),
}

# Build reverse lookup: English canonical → set of Hindi aliases
_REVERSE_ALIASES: Dict[str, Set[str]] = {}
for _hindi, (_english, _etype) in CROSS_LINGUAL_ALIASES.items():
    _key = _english.lower()
    if _key not in _REVERSE_ALIASES:
        _REVERSE_ALIASES[_key] = set()
    _REVERSE_ALIASES[_key].add(_hindi)


class MultilingualResolver:
    """
    Cross-lingual entity resolver.

    Resolves entities across Hindi and English using multiple signals:
    1. Exact alias lookup (highest confidence)
    2. Transliteration matching (known transliteration pairs)
    3. Transliteration + fuzzy matching (generated transliterations)
    4. Fuzzy string matching (within same script)
    """

    EXACT_CONFIDENCE = 0.95
    TRANSLITERATION_CONFIDENCE = 0.88
    FUZZY_THRESHOLD = 0.82
    TRANSLITERATION_FUZZY_THRESHOLD = 0.75

    def __init__(
        self,
        known_entities: Optional[Dict[str, Tuple[str, EntityType]]] = None,
    ) -> None:
        """
        Initialize with optional known entity database.

        Args:
            known_entities: Dict mapping entity name to (canonical_name, entity_type).
                          These are existing entities in the graph.
        """
        self._known_entities = known_entities or {}
        # Merge cross-lingual aliases
        self._alias_map: Dict[str, Tuple[str, EntityType]] = {
            **CROSS_LINGUAL_ALIASES
        }
        # Add known entities to alias map (lowercase for lookup)
        for name, (canonical, etype) in self._known_entities.items():
            self._alias_map[name.lower()] = (canonical, etype)

    def resolve(
        self,
        text: str,
        entity_type: Optional[EntityType] = None,
    ) -> Optional[ResolvedEntity]:
        """
        Resolve an entity name to its canonical form.

        Tries resolution in priority order:
        1. Exact alias match
        2. Transliteration-based match
        3. Fuzzy string match
        """
        text = normalize_unicode(text).strip()
        if not text:
            return None

        # 1. Exact alias lookup
        result = self._try_exact_alias(text, entity_type)
        if result:
            return result

        # 2. Transliteration-based lookup
        result = self._try_transliteration(text, entity_type)
        if result:
            return result

        # 3. Fuzzy matching within alias map
        result = self._try_fuzzy_match(text, entity_type)
        if result:
            return result

        return None

    def resolve_pair(
        self,
        text_a: str,
        text_b: str,
        entity_type: Optional[EntityType] = None,
    ) -> Optional[float]:
        """
        Check if two entity names (potentially in different scripts)
        refer to the same entity. Returns similarity score or None.

        Args:
            text_a: First entity name (Hindi or English)
            text_b: Second entity name (Hindi or English)
            entity_type: Optional type constraint

        Returns:
            Similarity score (0.0-1.0) if likely the same entity, None otherwise.
        """
        text_a = normalize_unicode(text_a).strip()
        text_b = normalize_unicode(text_b).strip()

        if not text_a or not text_b:
            return None

        # Case 1: Both resolve to the same canonical entity
        resolved_a = self.resolve(text_a, entity_type)
        resolved_b = self.resolve(text_b, entity_type)
        if resolved_a and resolved_b:
            if resolved_a.canonical_name.lower() == resolved_b.canonical_name.lower():
                return max(resolved_a.confidence, resolved_b.confidence)

        # Case 2: Direct string comparison (same script)
        if (is_devanagari(text_a) and is_devanagari(text_b)) or (
            is_latin(text_a) and is_latin(text_b)
        ):
            sim = jaro_winkler_similarity(text_a.lower(), text_b.lower())
            if sim >= self.FUZZY_THRESHOLD:
                return sim

        # Case 3: Cross-script transliteration similarity
        sim = compute_transliteration_similarity(text_a, text_b)
        if sim >= self.TRANSLITERATION_FUZZY_THRESHOLD:
            return sim

        return None

    def search_cross_lingual(
        self,
        query: str,
        candidates: List[str],
        top_k: int = 5,
    ) -> List[Tuple[str, float]]:
        """
        Search for entities matching a query across languages.

        Given "Adani" (English), find "अडानी" (Hindi) in candidates.
        Given "मोदी" (Hindi), find "Narendra Modi" (English) in candidates.

        Returns:
            List of (candidate, score) tuples, sorted by score descending.
        """
        query = normalize_unicode(query).strip()
        if not query:
            return []

        results: List[Tuple[str, float]] = []

        # Generate query variants (transliterations)
        query_variants = set(generate_transliteration_variants(query))
        query_variants.add(query.lower())

        for candidate in candidates:
            candidate_norm = normalize_unicode(candidate).strip()
            if not candidate_norm:
                continue

            best_score = 0.0

            # Generate candidate variants
            candidate_variants = set(generate_transliteration_variants(candidate_norm))
            candidate_variants.add(candidate_norm.lower())

            # Compare all query variants against all candidate variants
            for qv in query_variants:
                for cv in candidate_variants:
                    sim = jaro_winkler_similarity(qv.lower(), cv.lower())
                    best_score = max(best_score, sim)

            # Also try direct transliteration similarity
            trans_sim = compute_transliteration_similarity(query, candidate_norm)
            best_score = max(best_score, trans_sim)

            # Check alias resolution
            resolved = self.resolve(query)
            if resolved:
                # Check if candidate matches resolved canonical
                can_sim = jaro_winkler_similarity(
                    resolved.canonical_name.lower(), candidate_norm.lower()
                )
                best_score = max(best_score, can_sim)
                # Also check against Hindi aliases of the canonical
                key = resolved.canonical_name.lower()
                if key in _REVERSE_ALIASES:
                    for alias in _REVERSE_ALIASES[key]:
                        alias_sim = jaro_winkler_similarity(
                            alias.lower(), candidate_norm.lower()
                        )
                        best_score = max(best_score, alias_sim)

            if best_score >= 0.60:  # lenient threshold for search
                results.append((candidate, best_score))

        results.sort(key=lambda x: x[1], reverse=True)
        return results[:top_k]

    # ── Private Methods ──

    def _try_exact_alias(
        self, text: str, entity_type: Optional[EntityType]
    ) -> Optional[ResolvedEntity]:
        """Try exact alias match."""
        lookup = self._alias_map.get(text) or self._alias_map.get(text.lower())
        if lookup:
            canonical, etype = lookup
            if entity_type and etype != entity_type:
                return None
            all_aliases = self._get_all_aliases(canonical)
            return ResolvedEntity(
                canonical_name=canonical,
                entity_type=etype,
                confidence=self.EXACT_CONFIDENCE,
                source_text=text,
                method="exact",
                aliases=all_aliases,
            )
        return None

    def _try_transliteration(
        self, text: str, entity_type: Optional[EntityType]
    ) -> Optional[ResolvedEntity]:
        """Try transliteration-based matching."""
        # Transliterate and look up
        if is_devanagari(text):
            transliterated = transliterate_devanagari_to_latin(text)
            if transliterated:
                # Search in known entities and aliases by English name
                for alias, (canonical, etype) in self._alias_map.items():
                    if entity_type and etype != entity_type:
                        continue
                    # Compare transliterated form to canonical
                    sim = jaro_winkler_similarity(
                        transliterated.lower(), canonical.lower()
                    )
                    if sim >= self.FUZZY_THRESHOLD:
                        all_aliases = self._get_all_aliases(canonical)
                        return ResolvedEntity(
                            canonical_name=canonical,
                            entity_type=etype,
                            confidence=self.TRANSLITERATION_CONFIDENCE * sim,
                            source_text=text,
                            method="transliteration",
                            aliases=all_aliases,
                        )
        elif is_latin(text):
            # English text — look for Hindi aliases that match via transliteration
            for alias, (canonical, etype) in self._alias_map.items():
                if entity_type and etype != entity_type:
                    continue
                if is_devanagari(alias):
                    transliterated = transliterate_devanagari_to_latin(alias)
                    if transliterated:
                        sim = jaro_winkler_similarity(
                            text.lower(), transliterated.lower()
                        )
                        if sim >= self.FUZZY_THRESHOLD:
                            all_aliases = self._get_all_aliases(canonical)
                            return ResolvedEntity(
                                canonical_name=canonical,
                                entity_type=etype,
                                confidence=self.TRANSLITERATION_CONFIDENCE * sim,
                                source_text=text,
                                method="transliteration",
                                aliases=all_aliases,
                            )

        return None

    def _try_fuzzy_match(
        self, text: str, entity_type: Optional[EntityType]
    ) -> Optional[ResolvedEntity]:
        """Try fuzzy string matching against all known aliases."""
        best_match: Optional[Tuple[str, EntityType, float]] = None
        best_score = 0.0

        for alias, (canonical, etype) in self._alias_map.items():
            if entity_type and etype != entity_type:
                continue

            sim = jaro_winkler_similarity(text.lower(), alias.lower())
            if sim >= self.FUZZY_THRESHOLD and sim > best_score:
                best_match = (canonical, etype, sim)
                best_score = sim

            # Also compare against canonical name
            sim_canonical = jaro_winkler_similarity(text.lower(), canonical.lower())
            if sim_canonical >= self.FUZZY_THRESHOLD and sim_canonical > best_score:
                best_match = (canonical, etype, sim_canonical)
                best_score = sim_canonical

        if best_match:
            canonical, etype, score = best_match
            all_aliases = self._get_all_aliases(canonical)
            return ResolvedEntity(
                canonical_name=canonical,
                entity_type=etype,
                confidence=score * 0.90,  # Discount for fuzzy
                source_text=text,
                method="fuzzy",
                aliases=all_aliases,
            )

        return None

    def _get_all_aliases(self, canonical_name: str) -> List[str]:
        """Get all known aliases for a canonical entity name."""
        aliases: Set[str] = set()
        key = canonical_name.lower()
        # From reverse alias map
        if key in _REVERSE_ALIASES:
            aliases.update(_REVERSE_ALIASES[key])
        # From forward alias map
        for alias, (canon, _) in self._alias_map.items():
            if canon.lower() == key and alias != canonical_name:
                aliases.add(alias)
        return sorted(aliases)
