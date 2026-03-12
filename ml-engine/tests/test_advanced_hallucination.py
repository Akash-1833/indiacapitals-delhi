"""Tests for TATVA T5-F3 — Advanced Hallucination Detector."""

import pytest
from app.reasoning.advanced_hallucination_detector import (
    AdvancedHallucinationDetector,
    HallucinationReport,
    advanced_hallucination_detector,
    check_date_plausibility,
    extract_dates_from_text,
    extract_relationship_claims,
)


class TestDateExtraction:
    """Test date pattern extraction."""

    def test_extract_iso_date(self):
        dates = extract_dates_from_text("The deal was signed on 2024-03-15.")
        assert any("2024" in d for d in dates)

    def test_extract_quarter(self):
        dates = extract_dates_from_text("Trade volume in Q3 2024 was high.")
        assert any("Q3 2024" in d for d in dates)

    def test_extract_month_year(self):
        dates = extract_dates_from_text("In January 15, 2025 the summit occurred.")
        assert len(dates) >= 1

    def test_extract_year_only(self):
        dates = extract_dates_from_text("The agreement was signed in 2023.")
        assert "2023" in dates

    def test_no_dates(self):
        dates = extract_dates_from_text("No date information here.")
        assert len(dates) == 0


class TestDatePlausibility:
    """Test date plausibility checking."""

    def test_plausible_modern_date(self):
        assert check_date_plausibility("2024") is True

    def test_plausible_historical(self):
        assert check_date_plausibility("1947") is True

    def test_implausible_future(self):
        assert check_date_plausibility("2099") is False

    def test_implausible_ancient(self):
        assert check_date_plausibility("1200") is False

    def test_no_year_assumes_ok(self):
        assert check_date_plausibility("March") is True


class TestRelationshipClaims:
    """Test relationship claim extraction."""

    def test_signed_deal(self):
        text = "India signed a trade deal with France in 2024."
        claims = extract_relationship_claims(text)
        assert len(claims) >= 1
        a, b = claims[0]
        assert "india" in a.lower() or "france" in a.lower()

    def test_allies(self):
        text = "India and Japan are allies in the Indo-Pacific."
        claims = extract_relationship_claims(text)
        assert len(claims) >= 1

    def test_no_relationships(self):
        text = "The weather was sunny today."
        claims = extract_relationship_claims(text)
        assert len(claims) == 0

    def test_deduplication(self):
        text = "India signed a deal with France. India signed a pact with France."
        claims = extract_relationship_claims(text)
        # Should be deduplicated
        assert len(claims) <= 2


class TestAdvancedDetector:
    """Test AdvancedHallucinationDetector."""

    def setup_method(self):
        self.detector = AdvancedHallucinationDetector()
        self.known = frozenset({"india", "china", "drdo", "quad", "narendra modi"})
        self.known_rels = frozenset({("india", "china"), ("india", "quad")})

    def test_valid_output(self):
        text = "India and China continue to negotiate on border disputes."
        report = self.detector.analyze(text, self.known)
        assert report.is_hallucinated is False
        assert report.confidence > 0.50

    def test_hallucinated_entities(self):
        text = (
            "Zorblax Corporation and Quantum Dynamics signed a deal "
            "with Nexus Global Alliance. India was involved."
        )
        report = self.detector.analyze(text, self.known)
        assert len(report.unknown_entities) >= 2

    def test_implausible_date(self):
        text = "India signed a deal in 2099 with China."
        report = self.detector.analyze(text, self.known)
        assert len(report.implausible_dates) >= 1

    def test_unverified_relationships(self):
        text = "Brazil signed a defense pact with Japan."
        report = self.detector.analyze(
            text, self.known, self.known_rels
        )
        assert len(report.unverified_relationships) >= 1

    def test_report_has_explanation(self):
        text = "Zorblax attacked Mars Base Alpha in 2099."
        report = self.detector.analyze(text, self.known)
        assert len(report.explanation) > 0
        assert report.is_hallucinated is True

    def test_confidence_range(self):
        text = "India and DRDO are collaborating."
        report = self.detector.analyze(text, self.known)
        assert 0.0 <= report.confidence <= 1.0

    def test_empty_text(self):
        report = self.detector.analyze("", self.known)
        assert report.is_hallucinated is False
        assert report.confidence == 1.0

    def test_no_known_relationships_provided(self):
        text = "India signed a deal with China."
        report = self.detector.analyze(text, self.known, known_relationships=None)
        assert len(report.unverified_relationships) == 0


class TestSingleton:
    """Test module singleton."""

    def test_exists(self):
        assert advanced_hallucination_detector is not None

    def test_is_correct_type(self):
        assert isinstance(advanced_hallucination_detector, AdvancedHallucinationDetector)
