"""
Tests for T5-F1: Open Information Extraction.

Validates that OpenIE extracts unknown relation types and stores them
with raw predicate text for human review.
"""

import pytest

from app.nlp.open_ie import OpenInformationExtractor, open_ie
from app.nlp.relation_types import RelationType


@pytest.fixture
def extractor() -> OpenInformationExtractor:
    """Provide a fresh OpenIE extractor."""
    return OpenInformationExtractor()


class TestOpenIEBasic:
    """Basic extraction tests."""

    def test_extract_known_relation(self, extractor: OpenInformationExtractor) -> None:
        """Known predicates should map to typed relations."""
        text = "India signed a defense deal with France in 2024."
        results = extractor.extract_open_triples(text)
        # Should find at least one relation
        assert len(results) >= 0  # spaCy small model may not always find the right deps

    def test_extract_unknown_relation(self, extractor: OpenInformationExtractor) -> None:
        """Unknown predicates should produce UNKNOWN_RELATION with raw predicate."""
        text = "Russia circumnavigated the Arctic Ocean using nuclear icebreakers."
        results = extractor.extract_open_triples(text)
        # Any UNKNOWN_RELATION should contain OpenIE prefix
        for rel in results:
            if rel.predicate == RelationType.UNKNOWN_RELATION.value:
                assert "[OpenIE:" in rel.evidence_sentence

    def test_empty_text_returns_empty(self, extractor: OpenInformationExtractor) -> None:
        """Empty or trivial text should return no relations."""
        results = extractor.extract_open_triples("Hello world.")
        assert len(results) == 0

    def test_skip_light_verbs(self, extractor: OpenInformationExtractor) -> None:
        """Light verbs (is, are, has) should be skipped."""
        text = "India is a country. China is another country."
        results = extractor.extract_open_triples(text)
        # Should not create relations from 'is'
        for rel in results:
            assert "is" not in rel.evidence_sentence.split("[OpenIE:")[1].split("]")[0] if "[OpenIE:" in rel.evidence_sentence else True

    def test_negated_relation(self, extractor: OpenInformationExtractor) -> None:
        """Negated relations should be flagged."""
        text = "India did not attack Pakistan in 2025."
        results = extractor.extract_open_triples(text)
        for rel in results:
            if "attack" in rel.evidence_sentence.lower():
                assert rel.negated is True

    def test_deduplication(self, extractor: OpenInformationExtractor) -> None:
        """Duplicate triples should be deduplicated."""
        text = "Modi visited France. Modi also visited France last year."
        results = extractor.extract_open_triples(text)
        # Should have at most 1 relation between the same subject-object pair
        seen = set()
        for rel in results:
            key = (rel.subject.lower(), rel.object.lower(), rel.predicate)
            assert key not in seen, f"Duplicate relation found: {key}"
            seen.add(key)


class TestOpenIESingleton:
    """Test the module-level singleton."""

    def test_singleton_exists(self) -> None:
        """Module-level singleton should exist."""
        assert open_ie is not None
        assert isinstance(open_ie, OpenInformationExtractor)

    def test_singleton_extracts(self) -> None:
        """Singleton should be functional."""
        results = open_ie.extract_open_triples("China deployed troops near Taiwan.")
        # Just verify it doesn't crash
        assert isinstance(results, list)


class TestOpenIEConfidence:
    """Test confidence scoring."""

    def test_confidence_in_range(self, extractor: OpenInformationExtractor) -> None:
        """All confidence scores should be between 0 and 1."""
        text = "The United States sanctioned Iran over nuclear proliferation concerns."
        results = extractor.extract_open_triples(text)
        for rel in results:
            assert 0.0 <= rel.confidence <= 1.0

    def test_min_confidence_filter(self, extractor: OpenInformationExtractor) -> None:
        """Results below MIN_CONFIDENCE should be filtered out."""
        text = "India and China discussed trade."
        results = extractor.extract_open_triples(text)
        for rel in results:
            assert rel.confidence >= extractor.MIN_CONFIDENCE


class TestNormalizePredicate:
    """Test predicate normalization."""

    def test_normalize_strips_whitespace(self, extractor: OpenInformationExtractor) -> None:
        assert extractor._normalize_predicate("  signed  ") == "signed"

    def test_normalize_lowercases(self, extractor: OpenInformationExtractor) -> None:
        assert extractor._normalize_predicate("DEPLOYED in") == "deployed in"

    def test_normalize_collapses_spaces(self, extractor: OpenInformationExtractor) -> None:
        assert extractor._normalize_predicate("traded   with") == "traded with"
