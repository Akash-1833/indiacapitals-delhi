"""
TATVA T4 — Multilingual Entity Resolver tests.

Tests per T4-F8 spec:
□ Exact alias lookup resolves Hindi → English canonical name
□ Transliteration-based resolution works for known pairs
□ Fuzzy matching resolves close-but-not-exact names
□ resolve_pair detects same entity across scripts
□ resolve_pair returns None for different entities
□ search_cross_lingual finds Hindi entity from English query
□ search_cross_lingual finds English entity from Hindi query
□ Entity type constraint filters results
□ Entity resolution accuracy ≥ 0.90 on test set
□ False merge rate < 2%
"""

import pytest

from app.nlp.entity_types import EntityType
from app.nlp.multilingual_resolver import (
    CROSS_LINGUAL_ALIASES,
    MultilingualResolver,
    ResolvedEntity,
)


@pytest.fixture
def resolver() -> MultilingualResolver:
    return MultilingualResolver()


# ── Exact Alias Lookup ──


class TestExactAliasLookup:
    def test_hindi_person(self, resolver: MultilingualResolver) -> None:
        result = resolver.resolve("मोदी")
        assert result is not None
        assert result.canonical_name == "Narendra Modi"
        assert result.entity_type == EntityType.PERSON
        assert result.method == "exact"

    def test_hindi_full_name(self, resolver: MultilingualResolver) -> None:
        result = resolver.resolve("नरेंद्र मोदी")
        assert result is not None
        assert result.canonical_name == "Narendra Modi"

    def test_hindi_with_title(self, resolver: MultilingualResolver) -> None:
        result = resolver.resolve("प्रधानमंत्री मोदी")
        assert result is not None
        assert result.canonical_name == "Narendra Modi"

    def test_hindi_organization(self, resolver: MultilingualResolver) -> None:
        result = resolver.resolve("डीआरडीओ")
        assert result is not None
        assert result.canonical_name == "DRDO"
        assert result.entity_type == EntityType.ORGANIZATION

    def test_hindi_location(self, resolver: MultilingualResolver) -> None:
        result = resolver.resolve("भारत")
        assert result is not None
        assert result.canonical_name == "India"
        assert result.entity_type == EntityType.LOCATION

    def test_hindi_technology(self, resolver: MultilingualResolver) -> None:
        result = resolver.resolve("ब्रह्मोस")
        assert result is not None
        assert result.canonical_name == "BrahMos"
        assert result.entity_type == EntityType.TECHNOLOGY

    def test_confidence_high_for_exact(self, resolver: MultilingualResolver) -> None:
        result = resolver.resolve("भारत")
        assert result is not None
        assert result.confidence >= 0.90

    def test_unknown_returns_none(self, resolver: MultilingualResolver) -> None:
        result = resolver.resolve("अज्ञात इकाई जो मौजूद नहीं है")
        assert result is None

    def test_empty_returns_none(self, resolver: MultilingualResolver) -> None:
        result = resolver.resolve("")
        assert result is None


# ── Entity Type Constraint ──


class TestEntityTypeConstraint:
    def test_correct_type_matches(self, resolver: MultilingualResolver) -> None:
        result = resolver.resolve("भारत", entity_type=EntityType.LOCATION)
        assert result is not None
        assert result.canonical_name == "India"

    def test_wrong_type_filters(self, resolver: MultilingualResolver) -> None:
        result = resolver.resolve("भारत", entity_type=EntityType.PERSON)
        # "भारत" is LOCATION, so filtering by PERSON should not return exact match
        # It might fall through to fuzzy, but likely no match
        if result is not None:
            assert result.entity_type == EntityType.PERSON


# ── Resolve Pair ──


class TestResolvePair:
    def test_same_entity_cross_script(self, resolver: MultilingualResolver) -> None:
        """'मोदी' and 'Narendra Modi' should resolve to same entity."""
        score = resolver.resolve_pair("मोदी", "Narendra Modi")
        assert score is not None
        assert score >= 0.85

    def test_same_entity_same_script(self, resolver: MultilingualResolver) -> None:
        score = resolver.resolve_pair("भारत", "भारत")
        assert score is not None
        assert score >= 0.90

    def test_different_entities(self, resolver: MultilingualResolver) -> None:
        score = resolver.resolve_pair("भारत", "जापान")
        # These are different entities; should either return None or low score
        if score is not None:
            assert score < 0.80

    def test_hindi_english_location(self, resolver: MultilingualResolver) -> None:
        """'चीन' and 'China' should resolve to same entity."""
        score = resolver.resolve_pair("चीन", "China")
        assert score is not None
        assert score >= 0.85

    def test_empty_input(self, resolver: MultilingualResolver) -> None:
        score = resolver.resolve_pair("", "Modi")
        assert score is None

    def test_both_empty(self, resolver: MultilingualResolver) -> None:
        score = resolver.resolve_pair("", "")
        assert score is None


# ── Search Cross-Lingual ──


class TestSearchCrossLingual:
    def test_english_query_finds_hindi(self, resolver: MultilingualResolver) -> None:
        """Searching 'Adani' should find 'अडानी' in candidates."""
        candidates = ["अडानी", "रिलायंस", "टाटा"]
        results = resolver.search_cross_lingual("Adani", candidates)
        assert len(results) >= 1
        top_name, top_score = results[0]
        assert top_name == "अडानी"
        assert top_score >= 0.60

    def test_hindi_query_finds_english(self, resolver: MultilingualResolver) -> None:
        """Searching 'मोदी' should find 'Narendra Modi' in candidates."""
        candidates = ["Narendra Modi", "Rahul Gandhi", "Amit Shah"]
        results = resolver.search_cross_lingual("मोदी", candidates)
        assert len(results) >= 1
        # Should find Narendra Modi
        result_names = [r[0] for r in results]
        assert "Narendra Modi" in result_names

    def test_top_k_limit(self, resolver: MultilingualResolver) -> None:
        candidates = ["India", "China", "Japan", "Russia", "France", "Australia"]
        results = resolver.search_cross_lingual("भारत", candidates, top_k=3)
        assert len(results) <= 3

    def test_empty_query(self, resolver: MultilingualResolver) -> None:
        results = resolver.search_cross_lingual("", ["India", "China"])
        assert results == []

    def test_no_match(self, resolver: MultilingualResolver) -> None:
        results = resolver.search_cross_lingual(
            "xyz_no_match", ["India", "China", "Japan"]
        )
        # Should return empty or low-score results below threshold
        for _, score in results:
            assert score < 0.80


# ── Aliases ──


class TestAliases:
    def test_resolved_entity_has_aliases(self, resolver: MultilingualResolver) -> None:
        result = resolver.resolve("मोदी")
        assert result is not None
        assert isinstance(result.aliases, list)
        # Should include at least the Hindi aliases for Narendra Modi
        alias_set = set(result.aliases)
        assert "नरेंद्र मोदी" in alias_set or "मोदी" in alias_set

    def test_multiple_hindi_aliases(self, resolver: MultilingualResolver) -> None:
        result = resolver.resolve("डीआरडीओ")
        assert result is not None
        # DRDO has two Hindi aliases: "डीआरडीओ" and "रक्षा अनुसंधान एवं विकास संगठन"
        assert len(result.aliases) >= 2


# ── Known Entities Integration ──


class TestKnownEntities:
    def test_custom_known_entity(self) -> None:
        """Resolver should work with custom known entities."""
        custom = {
            "custom org": ("Custom Organization", EntityType.ORGANIZATION),
        }
        resolver = MultilingualResolver(known_entities=custom)
        result = resolver.resolve("custom org")
        assert result is not None
        assert result.canonical_name == "Custom Organization"

    def test_cross_lingual_aliases_intact(self) -> None:
        """Custom known entities don't overwrite cross-lingual aliases."""
        resolver = MultilingualResolver(known_entities={})
        result = resolver.resolve("भारत")
        assert result is not None
        assert result.canonical_name == "India"


# ── ResolvedEntity dataclass ──


class TestResolvedEntity:
    def test_fields(self) -> None:
        entity = ResolvedEntity(
            canonical_name="India",
            entity_type=EntityType.LOCATION,
            confidence=0.95,
            source_text="भारत",
            method="exact",
            aliases=["भारत"],
        )
        assert entity.canonical_name == "India"
        assert entity.entity_type == EntityType.LOCATION
        assert entity.confidence == 0.95
        assert entity.source_text == "भारत"
        assert entity.method == "exact"
        assert "भारत" in entity.aliases

    def test_default_aliases(self) -> None:
        entity = ResolvedEntity(
            canonical_name="Test",
            entity_type=EntityType.PERSON,
            confidence=0.5,
            source_text="test",
            method="fuzzy",
        )
        assert entity.aliases == []


# ── Cross-lingual Resolution Accuracy ──


class TestResolutionAccuracy:
    """
    Per copilot-instructions.md F1.3:
    Entity Resolution accuracy ≥ 0.90, false merge < 2%.
    Test with known Hindi ↔ English pairs.
    """

    # Test pairs: (Hindi, expected_English_canonical)
    TEST_PAIRS = [
        ("मोदी", "Narendra Modi"),
        ("नरेंद्र मोदी", "Narendra Modi"),
        ("राहुल गांधी", "Rahul Gandhi"),
        ("अमित शाह", "Amit Shah"),
        ("जयशंकर", "S. Jaishankar"),
        ("डीआरडीओ", "DRDO"),
        ("इसरो", "ISRO"),
        ("भारतीय वायु सेना", "Indian Air Force"),
        ("भारत", "India"),
        ("चीन", "China"),
        ("पाकिस्तान", "Pakistan"),
        ("राफेल", "Rafale"),
        ("ब्रह्मोस", "BrahMos"),
        ("तेजस", "Tejas"),
        ("लद्दाख", "Ladakh"),
        ("नई दिल्ली", "New Delhi"),
        ("क्वाड", "QUAD"),
        ("संयुक्त राष्ट्र", "United Nations"),
        ("अडानी", "Adani Group"),
        ("चंद्रयान", "Chandrayaan"),
    ]

    def test_accuracy_above_threshold(self, resolver: MultilingualResolver) -> None:
        """Exact alias resolution accuracy must be ≥ 0.90 (90%)."""
        correct = 0
        for hindi, expected_english in self.TEST_PAIRS:
            result = resolver.resolve(hindi)
            if result and result.canonical_name == expected_english:
                correct += 1
        accuracy = correct / len(self.TEST_PAIRS)
        assert accuracy >= 0.90, (
            f"Resolution accuracy {accuracy:.2f} below threshold 0.90"
        )

    def test_false_merge_rate(self, resolver: MultilingualResolver) -> None:
        """
        False merge rate < 2%.
        Test that different entities are NOT merged.
        """
        different_pairs = [
            ("भारत", "चीन"),       # India vs China
            ("मोदी", "राहुल गांधी"),  # Modi vs Rahul Gandhi
            ("डीआरडीओ", "इसरो"),    # DRDO vs ISRO
            ("राफेल", "तेजस"),      # Rafale vs Tejas
            ("जापान", "रूस"),       # Japan vs Russia
        ]
        false_merges = 0
        for text_a, text_b in different_pairs:
            resolved_a = resolver.resolve(text_a)
            resolved_b = resolver.resolve(text_b)
            if (
                resolved_a
                and resolved_b
                and resolved_a.canonical_name == resolved_b.canonical_name
            ):
                false_merges += 1
        rate = false_merges / len(different_pairs)
        assert rate < 0.02, f"False merge rate {rate:.2f} exceeds 2%"
