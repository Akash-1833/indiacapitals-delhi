"""
TATVA — Hindi Named Entity Recognition Pipeline.

Uses a pattern-based + gazetteer approach for Hindi NER.
Handles Devanagari script, code-switching (Hindi-English mix),
and transliteration for cross-lingual entity resolution.

In production, use IndicBERT/MuRIL for Hindi NER.
This implementation provides baseline NER for the hackathon demo.
"""

from __future__ import annotations

import re
import time
from dataclasses import dataclass, field
from typing import Dict, List, Optional, Set, Tuple

from app.nlp.entity_types import EntityType
from app.nlp.transliteration import (
    is_devanagari,
    is_latin,
    normalize_unicode,
    transliterate_devanagari_to_latin,
)


@dataclass
class HindiEntity:
    """An entity extracted from Hindi text."""

    text: str
    entity_type: EntityType
    start: int
    end: int
    confidence: float
    transliterated: Optional[str] = None
    is_code_switched: bool = False


# ── Hindi Gazetteers ──

HINDI_PERSON_GAZETTEER: Dict[str, float] = {
    "मोदी": 0.92,
    "नरेंद्र मोदी": 0.95,
    "प्रधानमंत्री मोदी": 0.93,
    "राहुल गांधी": 0.93,
    "अमित शाह": 0.92,
    "जयशंकर": 0.90,
    "राजनाथ सिंह": 0.92,
    "रक्षा मंत्री": 0.80,
    "विदेश मंत्री": 0.80,
    "गृह मंत्री": 0.80,
    "प्रधानमंत्री": 0.82,
    "शी जिनपिंग": 0.90,
    "जो बाइडन": 0.88,
}

HINDI_ORGANIZATION_GAZETTEER: Dict[str, float] = {
    "रक्षा अनुसंधान एवं विकास संगठन": 0.95,
    "डीआरडीओ": 0.88,
    "भारतीय वायु सेना": 0.93,
    "भारतीय नौसेना": 0.93,
    "भारतीय सेना": 0.93,
    "भारतीय अंतरिक्ष अनुसंधान संगठन": 0.94,
    "इसरो": 0.90,
    "नाटो": 0.88,
    "संयुक्त राष्ट्र": 0.92,
    "क्वाड": 0.87,
    "अडानी समूह": 0.88,
    "अडानी": 0.85,
    "रिलायंस": 0.85,
    "टाटा": 0.85,
}

HINDI_LOCATION_GAZETTEER: Dict[str, float] = {
    "भारत": 0.95,
    "चीन": 0.94,
    "पाकिस्तान": 0.94,
    "रूस": 0.93,
    "अमेरिका": 0.93,
    "जापान": 0.92,
    "ऑस्ट्रेलिया": 0.92,
    "फ्रांस": 0.92,
    "नई दिल्ली": 0.93,
    "मुंबई": 0.92,
    "बीजिंग": 0.90,
    "इस्लामाबाद": 0.90,
    "वाशिंगटन": 0.90,
    "दक्षिण चीन सागर": 0.90,
    "हिंद महासागर": 0.90,
    "लद्दाख": 0.91,
    "अरुणाचल प्रदेश": 0.91,
    "कश्मीर": 0.91,
    "गलवान": 0.89,
}

HINDI_TECHNOLOGY_GAZETTEER: Dict[str, float] = {
    "राफेल": 0.90,
    "ब्रह्मोस": 0.90,
    "तेजस": 0.88,
    "अग्नि": 0.88,
    "पृथ्वी": 0.85,
    "चंद्रयान": 0.90,
    "गगनयान": 0.90,
}

HINDI_EVENT_GAZETTEER: Dict[str, float] = {
    "चुनाव": 0.80,
    "शिखर सम्मेलन": 0.82,
    "बैठक": 0.70,
    "वार्ता": 0.75,
    "समझौता": 0.78,
    "संधि": 0.80,
    "युद्ध": 0.82,
    "संघर्ष": 0.78,
}

# ── Hindi role/title patterns ──

TITLE_PATTERNS: List[Tuple[str, EntityType]] = [
    (r"(?:प्रधानमंत्री|PM)\s+(\S+(?:\s+\S+)?)", EntityType.PERSON),
    (r"(?:रक्षा\s*मंत्री)\s+(\S+(?:\s+\S+)?)", EntityType.PERSON),
    (r"(?:विदेश\s*मंत्री)\s+(\S+(?:\s+\S+)?)", EntityType.PERSON),
    (r"(?:राष्ट्रपति)\s+(\S+(?:\s+\S+)?)", EntityType.PERSON),
    (r"(?:मुख्यमंत्री|CM)\s+(\S+(?:\s+\S+)?)", EntityType.PERSON),
]


class HindiNERPipeline:
    """
    Hindi Named Entity Recognition pipeline.

    Uses gazetteer matching + pattern rules for Hindi text.
    Handles code-switching (Hindi-English mixed text).
    """

    def __init__(self) -> None:
        self._gazetteers: Dict[EntityType, Dict[str, float]] = {
            EntityType.PERSON: HINDI_PERSON_GAZETTEER,
            EntityType.ORGANIZATION: HINDI_ORGANIZATION_GAZETTEER,
            EntityType.LOCATION: HINDI_LOCATION_GAZETTEER,
            EntityType.TECHNOLOGY: HINDI_TECHNOLOGY_GAZETTEER,
            EntityType.EVENT: HINDI_EVENT_GAZETTEER,
        }

    def extract_entities(self, text: str) -> List[HindiEntity]:
        """
        Extract named entities from Hindi text.

        Handles:
        - Pure Hindi (Devanagari) text
        - Code-switched Hindi-English text
        - Title/role-based entity extraction
        """
        text = normalize_unicode(text)
        entities: List[HindiEntity] = []
        seen_spans: Set[Tuple[int, int]] = set()

        # 1. Gazetteer matching (longest match first)
        for entity_type, gazetteer in self._gazetteers.items():
            # Sort by length descending for longest match
            for term, confidence in sorted(gazetteer.items(), key=lambda x: len(x[0]), reverse=True):
                for match in re.finditer(re.escape(term), text):
                    span = (match.start(), match.end())
                    # Check for overlapping spans
                    if any(
                        s <= span[0] < e or s < span[1] <= e
                        for s, e in seen_spans
                    ):
                        continue

                    transliterated = transliterate_devanagari_to_latin(term) if is_devanagari(term) else None
                    entities.append(
                        HindiEntity(
                            text=term,
                            entity_type=entity_type,
                            start=span[0],
                            end=span[1],
                            confidence=confidence,
                            transliterated=transliterated,
                        )
                    )
                    seen_spans.add(span)

        # 2. Title/role pattern matching
        for pattern, entity_type in TITLE_PATTERNS:
            for match in re.finditer(pattern, text):
                full_match = match.group(0)
                span = (match.start(), match.end())
                if any(s <= span[0] < e or s < span[1] <= e for s, e in seen_spans):
                    continue

                transliterated = transliterate_devanagari_to_latin(full_match) if is_devanagari(full_match) else None
                entities.append(
                    HindiEntity(
                        text=full_match,
                        entity_type=entity_type,
                        start=span[0],
                        end=span[1],
                        confidence=0.80,
                        transliterated=transliterated,
                    )
                )
                seen_spans.add(span)

        # 3. Code-switching detection — find English words in Hindi text
        if is_devanagari(text[:20] if len(text) > 20 else text):
            # Text is primarily Hindi, look for English words
            for match in re.finditer(r"\b[A-Z][a-zA-Z]{2,}\b", text):
                span = (match.start(), match.end())
                if any(s <= span[0] < e or s < span[1] <= e for s, e in seen_spans):
                    continue
                word = match.group(0)
                # English words in Hindi context are likely proper nouns
                entities.append(
                    HindiEntity(
                        text=word,
                        entity_type=EntityType.ORGANIZATION,  # default for English words in Hindi
                        start=span[0],
                        end=span[1],
                        confidence=0.70,
                        is_code_switched=True,
                    )
                )
                seen_spans.add(span)

        # Sort by position
        entities.sort(key=lambda e: e.start)
        return entities

    def get_supported_types(self) -> List[str]:
        """Return supported entity types."""
        return [et.value for et in self._gazetteers.keys()]
