"""Tests for TATVA T5-F32 — Generic Entity Prevention Filter."""

import pytest
from app.nlp.generic_entity_filter import (
    compute_entity_specificity_score,
    filter_generic_entities,
    is_generic_entity,
)


class TestIsGenericEntity:
    """Test the is_generic_entity function."""

    def test_the_president_is_generic(self):
        is_gen, reason = is_generic_entity("the president")
        assert is_gen is True
        assert reason == "generic_phrase"

    def test_the_government_is_generic(self):
        is_gen, reason = is_generic_entity("the government")
        assert is_gen is True
        assert reason == "generic_phrase"

    def test_the_prime_minister_is_generic(self):
        is_gen, reason = is_generic_entity("the prime minister")
        assert is_gen is True
        assert reason == "generic_phrase"

    def test_a_country_is_generic(self):
        is_gen, reason = is_generic_entity("a country")
        assert is_gen is True
        assert reason == "generic_phrase"

    def test_narendra_modi_is_valid(self):
        is_gen, reason = is_generic_entity("Narendra Modi")
        assert is_gen is False
        assert reason == "valid"

    def test_india_is_valid(self):
        is_gen, reason = is_generic_entity("India")
        assert is_gen is False
        assert reason == "valid"

    def test_drdo_is_valid(self):
        is_gen, reason = is_generic_entity("DRDO")
        assert is_gen is False
        assert reason == "valid"

    def test_pronoun_he(self):
        is_gen, reason = is_generic_entity("he")
        assert is_gen is True
        assert reason == "stop_word"

    def test_pronoun_they(self):
        is_gen, reason = is_generic_entity("they")
        assert is_gen is True
        assert reason == "stop_word"

    def test_sources_is_generic(self):
        is_gen, reason = is_generic_entity("sources")
        assert is_gen is True

    def test_officials_is_generic(self):
        is_gen, reason = is_generic_entity("officials")
        assert is_gen is True

    def test_single_char_too_short(self):
        is_gen, reason = is_generic_entity("x")
        assert is_gen is True
        assert reason == "too_short"

    def test_empty_string_too_short(self):
        is_gen, reason = is_generic_entity("")
        assert is_gen is True
        assert reason == "too_short"

    def test_pure_number_generic(self):
        is_gen, reason = is_generic_entity("12345")
        assert is_gen is True
        assert reason == "pure_number"

    def test_common_noun_lowercase(self):
        is_gen, reason = is_generic_entity("report")
        assert is_gen is True
        assert reason == "common_noun"

    def test_the_former_leader(self):
        is_gen, reason = is_generic_entity("the former leader")
        assert is_gen is True
        assert reason == "generic_phrase"

    def test_ins_arihant_valid(self):
        is_gen, reason = is_generic_entity("INS Arihant")
        assert is_gen is False
        assert reason == "valid"

    def test_rafale_jets_valid(self):
        is_gen, reason = is_generic_entity("Rafale Jets")
        assert is_gen is False
        assert reason == "valid"

    def test_the_military(self):
        is_gen, reason = is_generic_entity("the military")
        assert is_gen is True


class TestFilterGenericEntities:
    """Test entity list filtering."""

    def test_filters_generics(self):
        entities = [
            {"text": "Narendra Modi", "entity_type": "PERSON"},
            {"text": "the president", "entity_type": "PERSON"},
            {"text": "India", "entity_type": "LOCATION"},
            {"text": "officials", "entity_type": "PERSON"},
        ]
        valid, filtered = filter_generic_entities(entities)
        assert len(valid) == 2
        assert len(filtered) == 2
        assert valid[0]["text"] == "Narendra Modi"
        assert valid[1]["text"] == "India"

    def test_all_valid(self):
        entities = [
            {"text": "China", "entity_type": "LOCATION"},
            {"text": "QUAD", "entity_type": "ORGANIZATION"},
        ]
        valid, filtered = filter_generic_entities(entities)
        assert len(valid) == 2
        assert len(filtered) == 0

    def test_all_generic(self):
        entities = [
            {"text": "the president", "entity_type": "PERSON"},
            {"text": "sources", "entity_type": "PERSON"},
        ]
        valid, filtered = filter_generic_entities(entities)
        assert len(valid) == 0
        assert len(filtered) == 2

    def test_filtered_has_reason(self):
        entities = [{"text": "he", "entity_type": "PERSON"}]
        _, filtered = filter_generic_entities(entities)
        assert filtered[0]["filter_reason"] == "stop_word"

    def test_empty_list(self):
        valid, filtered = filter_generic_entities([])
        assert valid == []
        assert filtered == []


class TestEntitySpecificityScore:
    """Test specificity score computation."""

    def test_proper_noun_high_score(self):
        score = compute_entity_specificity_score("Narendra Modi")
        assert score >= 0.55

    def test_acronym_high_score(self):
        score = compute_entity_specificity_score("DRDO")
        assert score >= 0.75

    def test_the_prefix_lowers_score(self):
        score_plain = compute_entity_specificity_score("President")
        score_the = compute_entity_specificity_score("the president")
        assert score_the < score_plain

    def test_lowercase_lower_score(self):
        score = compute_entity_specificity_score("officials")
        assert score < 0.5

    def test_longer_name_higher(self):
        short_score = compute_entity_specificity_score("PM")
        long_score = compute_entity_specificity_score("Prime Minister Modi of India")
        assert long_score > short_score

    def test_score_bounded_0_to_1(self):
        assert 0.0 <= compute_entity_specificity_score("X") <= 1.0
        assert 0.0 <= compute_entity_specificity_score("the") <= 1.0
        assert 0.0 <= compute_entity_specificity_score("VERY LONG PROPER NAME ENTITY ORGANIZATION") <= 1.0
