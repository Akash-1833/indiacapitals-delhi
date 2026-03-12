"""
TATVA — Generic Entity Prevention Filter (T5-F32).

Prevents creating entities from generic noun phrases like
"the president", "the government", "a country", "officials".
These should be resolved to specific entities using document context,
not stored as separate graph nodes.

Rules:
1. Reject entities that are common nouns / generic references
2. Reject entities that are purely pronouns or determiners
3. Require entities to have a proper noun or be in the gazetteer
4. Flag borderline cases for human review
"""

from __future__ import annotations

import re
from typing import FrozenSet, List, Optional, Set, Tuple


# ── Generic noun phrases that should NOT become entities ──
GENERIC_PATTERNS: List[re.Pattern] = [
    # Determiners + generic titles
    re.compile(r"^(the|a|an|this|that|these|those)\s+(president|prime\s*minister|minister|"
               r"leader|official|spokesperson|government|administration|country|nation|"
               r"state|city|region|army|navy|military|force|agency|organization|"
               r"company|group|party|authority|committee|council|board|ministry|"
               r"department|bureau|office|commission|tribunal|court)s?$", re.I),

    # Pure pronouns
    re.compile(r"^(he|she|it|they|them|his|her|its|their|we|us|our|"
               r"who|whom|whose|which|that|this|these|those|"
               r"someone|somebody|anyone|anybody|everyone|everybody|"
               r"no\s*one|nobody|some|many|few|several|all|none)$", re.I),

    # Generic relative references
    re.compile(r"^(the\s+)?(former|latter|current|new|old|other|same|"
               r"above|below|said|mentioned|latter|respective)\s+", re.I),

    # Time-based generic references
    re.compile(r"^(the\s+)?(last|next|previous|upcoming|recent|latest)\s+"
               r"(year|month|week|day|decade|century|quarter|time|period|era)$", re.I),

    # Single common words that aren't entity names
    re.compile(r"^(people|sources|reports|analysts|experts|observers|"
               r"critics|supporters|officials|authorities|investigators|"
               r"researchers|scientists|witnesses|victims|suspects|"
               r"residents|citizens|voters|protesters|rebels|militants|"
               r"troops|forces|soldiers|sailors|pilots|guards)$", re.I),
]

# ── Stop words: entities that are NEVER valid on their own ──
ENTITY_STOP_WORDS: FrozenSet[str] = frozenset({
    "the", "a", "an", "and", "or", "but", "if", "then",
    "of", "in", "on", "at", "to", "for", "with", "by",
    "from", "up", "about", "into", "through", "during",
    "he", "she", "it", "they", "we", "you", "i",
    "his", "her", "its", "their", "our", "your", "my",
    "mr", "mrs", "ms", "dr", "sir", "prof",
    "also", "however", "meanwhile", "therefore", "moreover",
    "said", "told", "added", "stated", "reported",
    "according", "sources", "officials",
})

# ── Minimum entity name length (characters) ──
MIN_ENTITY_LENGTH: int = 2

# ── Maximum generic confidence — entities below this need human review ──
GENERIC_REVIEW_THRESHOLD: float = 0.40


def is_generic_entity(
    entity_text: str,
    entity_type: Optional[str] = None,
) -> Tuple[bool, str]:
    """
    Check if an entity text is a generic noun phrase that should NOT
    become a graph entity.

    Args:
        entity_text: The extracted entity text.
        entity_type: Optional entity type (PERSON, ORG, etc.).

    Returns:
        (is_generic, reason) — True if entity is generic and should be
        filtered, with a reason string.
    """
    text = entity_text.strip()

    # Too short
    if len(text) < MIN_ENTITY_LENGTH:
        return True, "too_short"

    # Single stop word
    if text.lower() in ENTITY_STOP_WORDS:
        return True, "stop_word"

    # Matches a generic pattern
    for pattern in GENERIC_PATTERNS:
        if pattern.match(text):
            return True, "generic_phrase"

    # All lowercase with no proper nouns (not a named entity)
    # Exception: known acronyms (all caps) are fine
    if text == text.lower() and not text.isupper():
        words = text.split()
        if len(words) <= 3 and all(w.islower() for w in words):
            # Likely a common noun phrase, not a named entity
            return True, "common_noun"

    # Pure digits (not a named entity, could be a metric value)
    if text.isdigit():
        return True, "pure_number"

    return False, "valid"


def filter_generic_entities(
    entities: List[dict],
    text_key: str = "text",
    type_key: str = "entity_type",
) -> Tuple[List[dict], List[dict]]:
    """
    Filter a list of extracted entities, separating valid from generic.

    Args:
        entities: List of entity dictionaries.
        text_key: Key for entity text in the dictionary.
        type_key: Key for entity type in the dictionary.

    Returns:
        (valid_entities, filtered_entities)
    """
    valid: List[dict] = []
    filtered: List[dict] = []

    for entity in entities:
        text = entity.get(text_key, "")
        etype = entity.get(type_key)
        is_generic, reason = is_generic_entity(text, etype)

        if is_generic:
            entity_copy = dict(entity)
            entity_copy["filter_reason"] = reason
            filtered.append(entity_copy)
        else:
            valid.append(entity)

    return valid, filtered


def compute_entity_specificity_score(entity_text: str) -> float:
    """
    Compute a specificity score for an entity name.

    Higher scores indicate more specific, named entities.
    Lower scores suggest generic references that need resolution.

    Returns:
        Score from 0.0 (very generic) to 1.0 (very specific).
    """
    text = entity_text.strip()
    score = 0.5  # baseline

    # Proper nouns boost
    words = text.split()
    capitalized = sum(1 for w in words if w and w[0].isupper())
    if capitalized > 0:
        score += 0.15 * (capitalized / max(len(words), 1))

    # Multi-word proper names are very specific
    if len(words) >= 3 and capitalized >= 2:
        score += 0.15

    # All caps = acronym = high specificity (but short names)
    if text.isupper() and len(text) <= 10:
        score += 0.20

    # Contains numbers (dates, indices) = moderate specificity
    if re.search(r"\d", text):
        score += 0.10

    # Longer names are typically more specific
    if len(text) > 10:
        score += 0.10

    # Starts with determiner = less specific
    if re.match(r"^(the|a|an)\s+", text, re.I):
        score -= 0.20

    # Pure lowercase = less specific
    if text == text.lower():
        score -= 0.15

    return max(0.0, min(1.0, score))
