"""
TATVA T4 — Hindi NER Pipeline tests.

Tests per T4-F8 spec:
□ HindiNERPipeline extracts PERSON entities from Hindi text
□ HindiNERPipeline extracts ORGANIZATION entities from Hindi text
□ HindiNERPipeline extracts LOCATION entities from Hindi text
□ HindiNERPipeline extracts TECHNOLOGY entities from Hindi text
□ HindiNERPipeline extracts EVENT entities from Hindi text
□ Longest match first prevents partial overlaps
□ Code-switching detects English words in Hindi context
□ Title patterns extract PM/Defence Minister entities
□ Transliterated form populated for Hindi entities
□ Hindi NER precision ≥ 0.80 on test set
"""

import pytest

from app.nlp.entity_types import EntityType
from app.nlp.hindi_ner import HindiEntity, HindiNERPipeline


@pytest.fixture
def pipeline() -> HindiNERPipeline:
    return HindiNERPipeline()


# ── Gazetteer-based entity extraction ──


class TestGazetteerExtraction:
    """Test gazetteer-based NER for each entity type."""

    def test_extract_person(self, pipeline: HindiNERPipeline) -> None:
        text = "नरेंद्र मोदी ने बैठक की"
        entities = pipeline.extract_entities(text)
        persons = [e for e in entities if e.entity_type == EntityType.PERSON]
        assert len(persons) >= 1
        assert any("मोदी" in e.text for e in persons)

    def test_extract_organization(self, pipeline: HindiNERPipeline) -> None:
        text = "डीआरडीओ ने नई मिसाइल का परीक्षण किया"
        entities = pipeline.extract_entities(text)
        orgs = [e for e in entities if e.entity_type == EntityType.ORGANIZATION]
        assert len(orgs) >= 1
        assert any("डीआरडीओ" in e.text for e in orgs)

    def test_extract_location(self, pipeline: HindiNERPipeline) -> None:
        text = "भारत और चीन के बीच सीमा विवाद"
        entities = pipeline.extract_entities(text)
        locs = [e for e in entities if e.entity_type == EntityType.LOCATION]
        assert len(locs) >= 2
        names = [e.text for e in locs]
        assert "भारत" in names
        assert "चीन" in names

    def test_extract_technology(self, pipeline: HindiNERPipeline) -> None:
        text = "राफेल विमान ने उड़ान भरी"
        entities = pipeline.extract_entities(text)
        techs = [e for e in entities if e.entity_type == EntityType.TECHNOLOGY]
        assert len(techs) >= 1
        assert any("राफेल" in e.text for e in techs)

    def test_extract_event(self, pipeline: HindiNERPipeline) -> None:
        text = "दोनों देशों के बीच शिखर सम्मेलन हुआ"
        entities = pipeline.extract_entities(text)
        events = [e for e in entities if e.entity_type == EntityType.EVENT]
        assert len(events) >= 1
        assert any("शिखर सम्मेलन" in e.text for e in events)

    def test_multiple_entity_types(self, pipeline: HindiNERPipeline) -> None:
        text = "नरेंद्र मोदी ने भारत में ब्रह्मोस मिसाइल का अनावरण किया"
        entities = pipeline.extract_entities(text)
        types = {e.entity_type for e in entities}
        assert EntityType.PERSON in types
        assert EntityType.LOCATION in types
        assert EntityType.TECHNOLOGY in types


# ── Longest match first ──


class TestLongestMatch:
    def test_narendra_modi_not_just_modi(self, pipeline: HindiNERPipeline) -> None:
        """'नरेंद्र मोदी' should match as one entity, not split into 'मोदी'."""
        text = "नरेंद्र मोदी ने कहा"
        entities = pipeline.extract_entities(text)
        person_texts = [e.text for e in entities if e.entity_type == EntityType.PERSON]
        assert "नरेंद्र मोदी" in person_texts

    def test_long_org_name(self, pipeline: HindiNERPipeline) -> None:
        """Full org name should be preferred over abbreviation."""
        text = "रक्षा अनुसंधान एवं विकास संगठन ने काम किया"
        entities = pipeline.extract_entities(text)
        org_texts = [e.text for e in entities if e.entity_type == EntityType.ORGANIZATION]
        assert "रक्षा अनुसंधान एवं विकास संगठन" in org_texts

    def test_no_overlapping_spans(self, pipeline: HindiNERPipeline) -> None:
        """No two entities should have overlapping character spans."""
        text = "प्रधानमंत्री मोदी और रक्षा मंत्री राजनाथ सिंह ने भारत में बैठक की"
        entities = pipeline.extract_entities(text)
        spans = [(e.start, e.end) for e in entities]
        for i, (s1, e1) in enumerate(spans):
            for j, (s2, e2) in enumerate(spans):
                if i != j:
                    assert not (s1 <= s2 < e1) and not (s1 < e2 <= e1), (
                        f"Overlap between {entities[i].text} and {entities[j].text}"
                    )


# ── Code-switching ──


class TestCodeSwitching:
    def test_english_in_hindi_text(self, pipeline: HindiNERPipeline) -> None:
        """English proper nouns in Hindi text should be detected."""
        text = "भारत में DRDO ने नया मिसाइल बनाया"
        entities = pipeline.extract_entities(text)
        code_switched = [e for e in entities if e.is_code_switched]
        # DRDO should be detected as code-switched (English in Hindi text)
        assert any("DRDO" in e.text for e in code_switched)

    def test_english_proper_noun_in_hindi(self, pipeline: HindiNERPipeline) -> None:
        """Capital English words in Hindi context are flagged as code-switched."""
        text = "भारत सरकार ने Boeing से विमान खरीदे"
        entities = pipeline.extract_entities(text)
        code_switched = [e for e in entities if e.is_code_switched]
        assert any("Boeing" in e.text for e in code_switched)


# ── Title patterns ──


class TestTitlePatterns:
    def test_pm_title(self, pipeline: HindiNERPipeline) -> None:
        """'प्रधानमंत्री मोदी' should extract as PERSON."""
        text = "प्रधानमंत्री मोदी ने बयान दिया"
        entities = pipeline.extract_entities(text)
        persons = [e for e in entities if e.entity_type == EntityType.PERSON]
        # Should find either the gazetteer match or the title pattern
        assert len(persons) >= 1


# ── Transliteration ──


class TestTransliteration:
    def test_transliterated_field_populated(self, pipeline: HindiNERPipeline) -> None:
        """Hindi entities should have their transliterated Latin form."""
        text = "भारत और पाकिस्तान"
        entities = pipeline.extract_entities(text)
        for entity in entities:
            assert entity.transliterated is not None, (
                f"Entity '{entity.text}' missing transliteration"
            )

    def test_transliterated_value_correct(self, pipeline: HindiNERPipeline) -> None:
        text = "मोदी ने कहा"
        entities = pipeline.extract_entities(text)
        modi = next((e for e in entities if "मोदी" in e.text), None)
        assert modi is not None
        assert modi.transliterated is not None
        assert "modi" in modi.transliterated.lower()


# ── Confidence scores ──


class TestConfidenceScores:
    def test_confidence_range(self, pipeline: HindiNERPipeline) -> None:
        text = "नरेंद्र मोदी ने भारत में ब्रह्मोस का परीक्षण देखा"
        entities = pipeline.extract_entities(text)
        for entity in entities:
            assert 0.0 <= entity.confidence <= 1.0, (
                f"Entity '{entity.text}' has invalid confidence {entity.confidence}"
            )

    def test_high_confidence_for_known_entities(
        self, pipeline: HindiNERPipeline
    ) -> None:
        text = "नरेंद्र मोदी"
        entities = pipeline.extract_entities(text)
        assert len(entities) >= 1
        assert entities[0].confidence >= 0.85


# ── Edge cases ──


class TestEdgeCases:
    def test_empty_text(self, pipeline: HindiNERPipeline) -> None:
        entities = pipeline.extract_entities("")
        assert entities == []

    def test_pure_english_text(self, pipeline: HindiNERPipeline) -> None:
        """Pure English text won't trigger code-switching since is_devanagari fails."""
        text = "India and China border dispute"
        entities = pipeline.extract_entities(text)
        # No Hindi gazetteers match English text, so should be empty
        assert len(entities) == 0

    def test_get_supported_types(self, pipeline: HindiNERPipeline) -> None:
        types = pipeline.get_supported_types()
        assert "PERSON" in types
        assert "ORGANIZATION" in types
        assert "LOCATION" in types
        assert "TECHNOLOGY" in types
        assert "EVENT" in types

    def test_entities_sorted_by_position(self, pipeline: HindiNERPipeline) -> None:
        text = "भारत और चीन के बीच गलवान में संघर्ष"
        entities = pipeline.extract_entities(text)
        positions = [e.start for e in entities]
        assert positions == sorted(positions)
