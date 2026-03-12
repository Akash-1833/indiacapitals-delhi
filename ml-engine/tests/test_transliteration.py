"""
TATVA T4 — Transliteration utility tests.

Tests per T4-F8 spec:
□ is_devanagari correctly identifies Hindi text
□ is_latin correctly identifies English text
□ normalize_unicode produces NFC form
□ transliterate_devanagari_to_latin handles known pairs
□ transliterate_devanagari_to_latin handles char-by-char
□ transliterate_latin_to_devanagari handles reverse lookups
□ generate_transliteration_variants produces both scripts
□ compute_transliteration_similarity scores matches correctly
□ Cross-script matching: "मोदी" ↔ "modi"
□ Cross-script matching: "अडानी" ↔ "adani"
"""

import pytest

from app.nlp.transliteration import (
    KNOWN_TRANSLITERATIONS,
    compute_transliteration_similarity,
    generate_transliteration_variants,
    is_devanagari,
    is_latin,
    normalize_unicode,
    transliterate_devanagari_to_latin,
    transliterate_latin_to_devanagari,
)


# ── is_devanagari ──


class TestIsDevanagari:
    def test_hindi_text(self) -> None:
        assert is_devanagari("मोदी") is True

    def test_hindi_sentence(self) -> None:
        assert is_devanagari("नरेंद्र मोदी") is True

    def test_english_text(self) -> None:
        assert is_devanagari("Modi") is False

    def test_empty(self) -> None:
        assert is_devanagari("") is False

    def test_numbers(self) -> None:
        assert is_devanagari("12345") is False

    def test_mixed_has_devanagari(self) -> None:
        assert is_devanagari("मोदी Modi") is True


# ── is_latin ──


class TestIsLatin:
    def test_english_text(self) -> None:
        assert is_latin("Modi") is True

    def test_sentence(self) -> None:
        assert is_latin("Narendra Modi") is True

    def test_hindi_text(self) -> None:
        assert is_latin("मोदी") is False

    def test_empty(self) -> None:
        assert is_latin("") is False


# ── normalize_unicode ──


class TestNormalizeUnicode:
    def test_strips_whitespace(self) -> None:
        assert normalize_unicode("  hello  ") == "hello"

    def test_hindi_text(self) -> None:
        result = normalize_unicode("मोदी")
        assert result == "मोदी"


# ── transliterate_devanagari_to_latin ──


class TestDevanagariToLatin:
    def test_known_pair_modi(self) -> None:
        result = transliterate_devanagari_to_latin("मोदी")
        assert result == "modi"

    def test_known_pair_india(self) -> None:
        result = transliterate_devanagari_to_latin("भारत")
        assert result == "india"

    def test_known_pair_china(self) -> None:
        result = transliterate_devanagari_to_latin("चीन")
        assert result == "china"

    def test_known_pair_pakistan(self) -> None:
        result = transliterate_devanagari_to_latin("पाकिस्तान")
        assert result == "pakistan"

    def test_known_pair_indian_army(self) -> None:
        result = transliterate_devanagari_to_latin("भारतीय सेना")
        assert result == "indian army"

    def test_known_pair_rafale(self) -> None:
        result = transliterate_devanagari_to_latin("राफेल")
        assert result == "rafale"

    def test_known_pair_adani(self) -> None:
        result = transliterate_devanagari_to_latin("अडानी")
        assert result == "adani"

    def test_known_pair_narendra_modi(self) -> None:
        result = transliterate_devanagari_to_latin("नरेंद्र मोदी")
        assert result == "narendra modi"

    def test_fallback_char_by_char(self) -> None:
        """Unknown Hindi text still gets transliterated character-by-character."""
        result = transliterate_devanagari_to_latin("नमस्ते")
        assert isinstance(result, str)
        assert len(result) > 0


# ── transliterate_latin_to_devanagari ──


class TestLatinToDevanagari:
    def test_known_pair_modi(self) -> None:
        result = transliterate_latin_to_devanagari("modi")
        assert result == "मोदी"

    def test_known_pair_india(self) -> None:
        result = transliterate_latin_to_devanagari("india")
        assert result == "भारत"

    def test_known_pair_china(self) -> None:
        result = transliterate_latin_to_devanagari("china")
        assert result == "चीन"

    def test_unknown_returns_none(self) -> None:
        result = transliterate_latin_to_devanagari("xyzabc")
        assert result is None

    def test_case_insensitive(self) -> None:
        result = transliterate_latin_to_devanagari("MODI")
        # normalize lowercases, so should still find it
        assert result == "मोदी"


# ── generate_transliteration_variants ──


class TestGenerateVariants:
    def test_hindi_input(self) -> None:
        variants = generate_transliteration_variants("मोदी")
        assert "मोदी" in variants
        assert "modi" in variants

    def test_english_input_with_known(self) -> None:
        variants = generate_transliteration_variants("modi")
        assert "modi" in variants
        # Should include Devanagari via reverse lookup
        assert "मोदी" in variants

    def test_english_input_unknown(self) -> None:
        variants = generate_transliteration_variants("xyzabc")
        assert "xyzabc" in variants

    def test_includes_lowercase(self) -> None:
        variants = generate_transliteration_variants("Narendra Modi")
        assert "Narendra Modi" in variants
        assert "narendra modi" in variants

    def test_includes_title_case(self) -> None:
        variants = generate_transliteration_variants("नरेंद्र मोदी")
        assert "नरेंद्र मोदी" in variants
        assert "narendra modi" in variants
        assert "Narendra Modi" in variants


# ── compute_transliteration_similarity ──


class TestTransliterationSimilarity:
    def test_exact_same_string(self) -> None:
        assert compute_transliteration_similarity("Modi", "Modi") == 1.0

    def test_case_insensitive_exact(self) -> None:
        assert compute_transliteration_similarity("Modi", "modi") == 1.0

    def test_cross_script_known_pair(self) -> None:
        score = compute_transliteration_similarity("मोदी", "modi")
        assert score >= 0.90

    def test_cross_script_adani(self) -> None:
        score = compute_transliteration_similarity("अडानी", "adani")
        assert score >= 0.90

    def test_cross_script_reverse(self) -> None:
        score = compute_transliteration_similarity("india", "भारत")
        assert score >= 0.90

    def test_no_match(self) -> None:
        score = compute_transliteration_similarity("Modi", "China")
        assert score == 0.0

    def test_partial_match_devanagari_to_latin(self) -> None:
        # "भारत" → "india"; test partial containment
        score = compute_transliteration_similarity("भारत", "india")
        assert score >= 0.85

    def test_known_transliteration_pair(self) -> None:
        """Direct known pair gives very high score."""
        score = compute_transliteration_similarity("चीन", "china")
        assert score >= 0.95
