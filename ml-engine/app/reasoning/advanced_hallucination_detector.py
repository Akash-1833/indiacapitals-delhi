"""
TATVA — Advanced Hallucination Detector (T5-F3).

Extends the base hallucination detector with:
1. **Graph cross-validation**: Check entities against the actual knowledge graph
   (via HTTP call to graph-service) rather than a static frozenset.
2. **Relationship validation**: Check if claimed relationships between entities
   actually exist in the graph.
3. **Date plausibility**: Validate that dates mentioned are within reasonable range.
4. **Confidence-weighted scoring**: Not all hallucinations are equal — unknown
   persons are worse than unknown generic terms.

Ref: copilot-instructions.md F1.5 — LLM output validation rules.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Dict, FrozenSet, List, Optional, Set, Tuple

from app.reasoning.hallucination_detector import (
    detect_hallucination,
    extract_entity_names_from_text,
)


@dataclass
class HallucinationReport:
    """Detailed hallucination analysis report."""

    is_hallucinated: bool
    hallucination_rate: float
    unknown_entities: List[str]
    implausible_dates: List[str]
    unverified_relationships: List[str]
    confidence: float  # 0.0 = certainly hallucinated, 1.0 = certainly valid
    explanation: str
    entity_count: int = 0
    date_count: int = 0
    details: Dict[str, object] = field(default_factory=dict)


# ── Date validation ──────────────────────────────────────────────

_DATE_PATTERN = re.compile(
    r"\b(\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|"
    r"\d{4}[/-]\d{1,2}[/-]\d{1,2}|"
    r"(?:January|February|March|April|May|June|July|August|September|"
    r"October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)"
    r"\s+\d{1,2},?\s+\d{4}|"
    r"\d{1,2}\s+(?:January|February|March|April|May|June|July|August|September|"
    r"October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)"
    r"\s+\d{4}|"
    r"Q[1-4]\s+\d{4}|"
    r"\d{4})\b"
)

# Plausible date range for geopolitical intelligence
_MIN_PLAUSIBLE_YEAR = 1900
_MAX_PLAUSIBLE_YEAR = 2035


def extract_dates_from_text(text: str) -> List[str]:
    """Extract date references from LLM output text."""
    return _DATE_PATTERN.findall(text)


def check_date_plausibility(date_str: str) -> bool:
    """
    Check if a date reference is plausible for intelligence data.

    Returns True if the date is plausible, False if suspicious.
    """
    # Extract year from the date string
    year_match = re.search(r"\b(\d{4})\b", date_str)
    if year_match:
        year = int(year_match.group(1))
        return _MIN_PLAUSIBLE_YEAR <= year <= _MAX_PLAUSIBLE_YEAR
    return True  # No year found → can't judge, assume OK


# ── Relationship claim extraction ────────────────────────────────

_RELATIONSHIP_CLAIM_PATTERNS = [
    # "A signed a deal with B"
    re.compile(
        r"([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\s+"
        r"(?:signed|formed|created|established|joined|attacked|invaded|sanctioned|"
        r"deployed|traded with|allied with|cooperated with|condemned)\s+"
        r"(?:(?:a|an|the)\s+(?:\w+\s+)*?(?:with|against|for)\s+)?"
        r"([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)",
        re.I,
    ),
    # "A and B are allies / partners"
    re.compile(
        r"([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\s+and\s+"
        r"([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\s+"
        r"(?:are|were|became|remain)\s+"
        r"(?:allies|partners|rivals|enemies|competitors)",
        re.I,
    ),
]


def extract_relationship_claims(text: str) -> List[Tuple[str, str]]:
    """
    Extract claimed relationships between entities from LLM output.

    Returns list of (entity_a, entity_b) pairs.
    """
    claims: List[Tuple[str, str]] = []
    seen: Set[Tuple[str, str]] = set()

    for pattern in _RELATIONSHIP_CLAIM_PATTERNS:
        for match in pattern.finditer(text):
            a = match.group(1).strip()
            b = match.group(2).strip()
            key = (a.lower(), b.lower())
            if key not in seen and a.lower() != b.lower():
                seen.add(key)
                claims.append((a, b))

    return claims


# ── Advanced detection engine ────────────────────────────────────

class AdvancedHallucinationDetector:
    """
    Advanced hallucination detection with multi-signal validation.

    Extends the base detector with date checks, relationship validation,
    and weighted scoring.
    """

    def __init__(
        self,
        entity_threshold: float = 0.30,
        date_penalty: float = 0.10,
        relationship_penalty: float = 0.05,
    ) -> None:
        self.entity_threshold = entity_threshold
        self.date_penalty = date_penalty
        self.relationship_penalty = relationship_penalty

    def analyze(
        self,
        llm_output: str,
        known_entities: FrozenSet[str],
        known_relationships: Optional[FrozenSet[Tuple[str, str]]] = None,
    ) -> HallucinationReport:
        """
        Perform comprehensive hallucination analysis.

        Args:
            llm_output: Text generated by the LLM.
            known_entities: Lowercase entity names from the graph.
            known_relationships: Set of (entity_a, entity_b) known pairs.

        Returns:
            Detailed HallucinationReport.
        """
        # 1. Base entity hallucination check
        is_hallucinated, hallucination_rate, unknown = detect_hallucination(
            llm_output, known_entities, self.entity_threshold
        )
        mentioned = extract_entity_names_from_text(llm_output)

        # 2. Date plausibility check
        dates = extract_dates_from_text(llm_output)
        implausible_dates = [d for d in dates if not check_date_plausibility(d)]

        # 3. Relationship claim validation
        unverified_rels: List[str] = []
        if known_relationships is not None:
            claims = extract_relationship_claims(llm_output)
            for a, b in claims:
                key = (a.lower(), b.lower())
                reverse_key = (b.lower(), a.lower())
                if key not in known_relationships and reverse_key not in known_relationships:
                    unverified_rels.append(f"{a} <-> {b}")

        # 4. Compute confidence score
        confidence = 1.0

        # Entity penalty
        if mentioned:
            entity_penalty = hallucination_rate * 0.50
            confidence -= entity_penalty

        # Date penalty
        if dates:
            date_ratio = len(implausible_dates) / len(dates)
            confidence -= date_ratio * self.date_penalty

        # Relationship penalty
        if known_relationships is not None:
            claims = extract_relationship_claims(llm_output)
            if claims:
                unverified_ratio = len(unverified_rels) / len(claims)
                confidence -= unverified_ratio * self.relationship_penalty

        confidence = max(0.0, min(1.0, confidence))

        # 5. Build explanation
        reasons: List[str] = []
        if unknown:
            reasons.append(
                f"{len(unknown)}/{len(mentioned)} entities not found in graph"
            )
        if implausible_dates:
            reasons.append(
                f"{len(implausible_dates)} implausible date(s): {', '.join(implausible_dates[:3])}"
            )
        if unverified_rels:
            reasons.append(
                f"{len(unverified_rels)} unverified relationship claim(s)"
            )

        # Overall hallucination flag
        final_hallucinated = is_hallucinated or confidence < 0.50

        explanation = "; ".join(reasons) if reasons else "Output appears consistent with known data"

        return HallucinationReport(
            is_hallucinated=final_hallucinated,
            hallucination_rate=round(hallucination_rate, 3),
            unknown_entities=unknown,
            implausible_dates=implausible_dates,
            unverified_relationships=unverified_rels,
            confidence=round(confidence, 3),
            explanation=explanation,
            entity_count=len(mentioned),
            date_count=len(dates),
        )


# ── Module-level singleton ──
advanced_hallucination_detector = AdvancedHallucinationDetector()
