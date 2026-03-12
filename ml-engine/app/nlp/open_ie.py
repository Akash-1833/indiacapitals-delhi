"""
TATVA — Open Information Extraction (OpenIE).

Discovers unknown relation types not in the predefined schema.
Uses dependency parsing to extract (subject, predicate, object) triples
and stores them as UNKNOWN_RELATION with the raw predicate text for
human review.

This is T5-F1 from the post-hackathon enhancements.
"""

from __future__ import annotations

import re
import time
from dataclasses import dataclass
from typing import Dict, List, Optional, Set, Tuple

import spacy
from spacy.tokens import Doc, Span, Token

from app.models.relation_models import ExtractedRelation
from app.nlp.entity_types import EntityType, map_spacy_label
from app.nlp.relation_types import RelationType, detect_negation, match_predicate_to_relation


@dataclass
class OpenIETriple:
    """A raw (subject, predicate, object) triple from OpenIE."""

    subject: str
    subject_type: str
    predicate: str
    raw_predicate: str  # Original verb phrase text
    object: str
    object_type: str
    confidence: float
    negated: bool
    evidence_sentence: str


class OpenInformationExtractor:
    """
    Open Information Extraction pipeline for discovering unknown relation types.

    Unlike the typed RelationExtractor which maps predicates to a fixed taxonomy,
    OpenIE preserves the raw predicate text and stores unmatched relations as
    UNKNOWN_RELATION with the extracted predicate for human review.

    Strategy:
    1. Parse dependency tree to extract all SVO triples
    2. Attempt to match to known relation types
    3. For unmatched predicates, create UNKNOWN_RELATION with raw_predicate metadata
    4. Normalize and cluster similar predicates
    """

    # Common light verbs / auxiliary patterns to skip
    SKIP_PREDICATES: Set[str] = {
        "is", "are", "was", "were", "be", "been", "being",
        "has", "have", "had", "do", "does", "did",
        "will", "would", "could", "should", "shall", "may", "might",
        "can", "must",
    }

    # Minimum confidence to include an OpenIE triple
    MIN_CONFIDENCE: float = 0.50

    def __init__(self) -> None:
        self._nlp: Optional[spacy.language.Language] = None

    def _ensure_model(self) -> spacy.language.Language:
        """Load spaCy model lazily."""
        if self._nlp is None:
            try:
                self._nlp = spacy.load("en_core_web_sm")
            except OSError:
                raise RuntimeError("spaCy model 'en_core_web_sm' not found. Run: python -m spacy download en_core_web_sm")
        return self._nlp

    def extract_open_triples(
        self,
        text: str,
        known_entities: Optional[List[Dict]] = None,
    ) -> List[ExtractedRelation]:
        """
        Extract all (subject, predicate, object) triples using OpenIE.

        Returns ExtractedRelation objects. Unknown predicates get
        predicate="UNKNOWN_RELATION" and evidence_sentence contains
        the raw predicate text.

        Args:
            text: Input text to extract triples from.
            known_entities: Optional pre-extracted entities.

        Returns:
            List of ExtractedRelation with both known and unknown types.
        """
        start = time.perf_counter()
        nlp = self._ensure_model()
        doc = nlp(text)

        # Get entities
        entity_spans = self._get_entities(doc, known_entities)

        triples: List[OpenIETriple] = []

        for sent in doc.sents:
            sent_triples = self._extract_svo_triples(sent, entity_spans)
            triples.extend(sent_triples)

        # Deduplicate
        triples = self._deduplicate_triples(triples)

        # Convert to ExtractedRelation
        relations: List[ExtractedRelation] = []
        for triple in triples:
            if triple.confidence < self.MIN_CONFIDENCE:
                continue

            # Try to match to known type
            known_type = match_predicate_to_relation(triple.raw_predicate)

            if known_type != RelationType.UNKNOWN_RELATION:
                predicate = known_type.value
                evidence = triple.evidence_sentence
            else:
                # OpenIE: store raw predicate in evidence for human review
                predicate = RelationType.UNKNOWN_RELATION.value
                normalized_pred = self._normalize_predicate(triple.raw_predicate)
                evidence = f"[OpenIE:{normalized_pred}] {triple.evidence_sentence}"

            relations.append(
                ExtractedRelation(
                    subject=triple.subject,
                    subject_type=triple.subject_type,
                    predicate=predicate,
                    object=triple.object,
                    object_type=triple.object_type,
                    confidence=round(triple.confidence, 3),
                    negated=triple.negated,
                    evidence_sentence=evidence,
                )
            )

        return relations

    def _get_entities(
        self, doc: Doc, known_entities: Optional[List[Dict]]
    ) -> List[Tuple[str, str, int, int]]:
        """Extract entity spans from doc or provided list."""
        if known_entities:
            return [
                (
                    e.get("text", ""),
                    e.get("entity_type", e.get("type", "")),
                    e.get("start_char", e.get("start", 0)),
                    e.get("end_char", e.get("end", 0)),
                )
                for e in known_entities
            ]

        entities = []
        for ent in doc.ents:
            tatva_type = map_spacy_label(ent.label_)
            if tatva_type:
                entities.append(
                    (ent.text, tatva_type.value, ent.start_char, ent.end_char)
                )
        return entities

    def _extract_svo_triples(
        self,
        sent: Span,
        entity_spans: List[Tuple[str, str, int, int]],
    ) -> List[OpenIETriple]:
        """Extract all SVO triples from a sentence."""
        triples: List[OpenIETriple] = []
        is_negated = detect_negation(sent.text)

        # Find entities in this sentence
        sent_entities = [
            (t, tp, s, e)
            for t, tp, s, e in entity_spans
            if s >= sent.start_char and e <= sent.end_char
        ]

        if len(sent_entities) < 2:
            return triples

        # Extract triples from all verbs in the sentence
        verbs = [tok for tok in sent if tok.pos_ in ("VERB", "AUX")]

        for verb in verbs:
            if verb.lemma_.lower() in self.SKIP_PREDICATES:
                continue

            # Find subject
            subject_span = self._find_arg(verb, ("nsubj", "nsubjpass"))
            if subject_span is None:
                continue

            # Find object(s)
            object_spans = self._find_all_objects(verb)
            if not object_spans:
                continue

            # Match subject to entity
            subj_entity = self._match_to_entity(subject_span, sent_entities)
            if subj_entity is None:
                continue

            # Build raw predicate
            raw_pred = self._build_full_predicate(verb)

            for obj_span in object_spans:
                obj_entity = self._match_to_entity(obj_span, sent_entities)
                if obj_entity is None or obj_entity[0] == subj_entity[0]:
                    continue

                confidence = self._compute_confidence(verb, subj_entity, obj_entity, sent)

                triples.append(
                    OpenIETriple(
                        subject=subj_entity[0],
                        subject_type=subj_entity[1],
                        predicate=raw_pred,
                        raw_predicate=raw_pred,
                        object=obj_entity[0],
                        object_type=obj_entity[1],
                        confidence=confidence,
                        negated=is_negated,
                        evidence_sentence=sent.text.strip(),
                    )
                )

        return triples

    def _find_arg(
        self, verb: Token, dep_labels: Tuple[str, ...]
    ) -> Optional[Span]:
        """Find an argument of the verb with given dependency labels."""
        for child in verb.children:
            if child.dep_ in dep_labels:
                return self._get_subtree_span(child)
        # Check verb's head
        if verb.head != verb and verb.head.pos_ in ("VERB", "AUX"):
            for child in verb.head.children:
                if child.dep_ in dep_labels:
                    return self._get_subtree_span(child)
        return None

    def _find_all_objects(self, verb: Token) -> List[Span]:
        """Find all objects of a verb (direct, prepositional, clausal)."""
        objects: List[Span] = []
        for child in verb.children:
            if child.dep_ in ("dobj", "pobj", "attr", "oprd", "dative"):
                objects.append(self._get_subtree_span(child))
            elif child.dep_ == "prep":
                for gc in child.children:
                    if gc.dep_ == "pobj":
                        objects.append(self._get_subtree_span(gc))
        return objects

    def _get_subtree_span(self, token: Token) -> Span:
        """Get the span of a token's full subtree."""
        start = min(t.i for t in token.subtree)
        end = max(t.i for t in token.subtree) + 1
        return token.doc[start:end]

    def _match_to_entity(
        self, span: Span, entities: List[Tuple[str, str, int, int]]
    ) -> Optional[Tuple[str, str]]:
        """Match a dependency span to a known entity."""
        span_lower = span.text.lower()
        for text, etype, sc, ec in entities:
            if (
                text.lower() in span_lower
                or span_lower in text.lower()
                or (span.start_char < ec and sc < span.end_char)
            ):
                return (text, etype)
        return None

    def _build_full_predicate(self, verb: Token) -> str:
        """Build the full predicate phrase including particles and prepositions."""
        parts = []
        # Include negation
        for child in verb.children:
            if child.dep_ == "neg":
                parts.append(child.text)
        parts.append(verb.text)
        # Include particles and prepositions
        for child in verb.children:
            if child.dep_ in ("prt", "prep", "advmod") and child.dep_ != "neg":
                parts.append(child.text)
        return " ".join(parts)

    def _normalize_predicate(self, raw_predicate: str) -> str:
        """
        Normalize a predicate phrase for clustering.

        Converts to lowercase, removes extra whitespace, and lemmatizes.
        """
        normalized = raw_predicate.lower().strip()
        normalized = re.sub(r"\s+", " ", normalized)
        return normalized

    def _compute_confidence(
        self,
        verb: Token,
        subject: Tuple[str, str],
        obj: Tuple[str, str],
        sent: Span,
    ) -> float:
        """Compute confidence score for an OpenIE triple."""
        base = 0.65

        # Direct dependency link → higher confidence
        for child in verb.children:
            if child.dep_ in ("nsubj", "nsubjpass"):
                base += 0.10
                break

        # Known relation type → higher confidence
        raw = self._build_full_predicate(verb)
        if match_predicate_to_relation(raw) != RelationType.UNKNOWN_RELATION:
            base += 0.10

        # Shorter sentences → more reliable
        if len(list(sent)) < 20:
            base += 0.05

        return min(1.0, base)

    def _deduplicate_triples(
        self, triples: List[OpenIETriple]
    ) -> List[OpenIETriple]:
        """Deduplicate triples, keeping highest confidence."""
        seen: Dict[Tuple[str, str, str], OpenIETriple] = {}
        for t in triples:
            key = (t.subject.lower(), t.object.lower(), t.raw_predicate.lower())
            if key not in seen or t.confidence > seen[key].confidence:
                seen[key] = t
        return list(seen.values())


# Module-level singleton
open_ie = OpenInformationExtractor()
