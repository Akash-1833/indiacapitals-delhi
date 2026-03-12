"""
TATVA — Transliteration utilities for Indian languages.

Handles Hindi ↔ English transliteration for entity resolution.
Normalizes names across scripts: "मोदी" ↔ "Modi", "अडानी" ↔ "Adani".

Uses Unicode normalization + custom transliteration mappings
for common Devanagari ↔ Latin conversions.
"""

from __future__ import annotations

import re
import unicodedata
from typing import Dict, List, Optional, Tuple

# ── Devanagari → Latin base mappings ──

DEVANAGARI_TO_LATIN: Dict[str, str] = {
    # Vowels
    "अ": "a", "आ": "aa", "इ": "i", "ई": "ee", "उ": "u", "ऊ": "oo",
    "ऋ": "ri", "ए": "e", "ऐ": "ai", "ओ": "o", "औ": "au",
    # Consonants
    "क": "k", "ख": "kh", "ग": "g", "घ": "gh", "ङ": "ng",
    "च": "ch", "छ": "chh", "ज": "j", "झ": "jh", "ञ": "ny",
    "ट": "t", "ठ": "th", "ड": "d", "ढ": "dh", "ण": "n",
    "त": "t", "थ": "th", "द": "d", "ध": "dh", "न": "n",
    "प": "p", "फ": "ph", "ब": "b", "भ": "bh", "म": "m",
    "य": "y", "र": "r", "ल": "l", "व": "v", "श": "sh",
    "ष": "sh", "स": "s", "ह": "h",
    # Special
    "क्ष": "ksh", "त्र": "tr", "ज्ञ": "gya",
    # Matras (vowel signs)
    "ा": "a", "ि": "i", "ी": "ee", "ु": "u", "ू": "oo",
    "े": "e", "ै": "ai", "ो": "o", "ौ": "au",
    # Modifiers
    "ं": "n", "ः": "h", "ँ": "n",
    "्": "",  # virama — suppresses inherent 'a'
    "़": "",  # nukta
}

# ── Known entity transliteration pairs ──

KNOWN_TRANSLITERATIONS: Dict[str, str] = {
    # Person names
    "मोदी": "modi",
    "नरेंद्र मोदी": "narendra modi",
    "राहुल गांधी": "rahul gandhi",
    "अमित शाह": "amit shah",
    "जयशंकर": "jaishankar",
    "राजनाथ सिंह": "rajnath singh",
    # Organizations
    "रक्षा अनुसंधान एवं विकास संगठन": "defence research and development organisation",
    "भारतीय वायु सेना": "indian air force",
    "भारतीय नौसेना": "indian navy",
    "भारतीय सेना": "indian army",
    "अडानी": "adani",
    "अडानी समूह": "adani group",
    "रिलायंस": "reliance",
    # Locations
    "भारत": "india",
    "चीन": "china",
    "पाकिस्तान": "pakistan",
    "रूस": "russia",
    "अमेरिका": "america",
    "जापान": "japan",
    "ऑस्ट्रेलिया": "australia",
    "नई दिल्ली": "new delhi",
    "मुंबई": "mumbai",
    "बीजिंग": "beijing",
    # Defense
    "राफेल": "rafale",
    "ब्रह्मोस": "brahmos",
    "तेजस": "tejas",
    "अग्नि": "agni",
    "पृथ्वी": "prithvi",
}

# Build reverse mapping
LATIN_TO_DEVANAGARI: Dict[str, str] = {v: k for k, v in KNOWN_TRANSLITERATIONS.items()}


def is_devanagari(text: str) -> bool:
    """Check if text contains Devanagari script characters."""
    for char in text:
        if "\u0900" <= char <= "\u097F":
            return True
    return False


def is_latin(text: str) -> bool:
    """Check if text is primarily Latin script."""
    latin_count = sum(1 for c in text if c.isascii() and c.isalpha())
    return latin_count > len(text) * 0.5


def normalize_unicode(text: str) -> str:
    """Normalize Unicode text to NFC form."""
    return unicodedata.normalize("NFC", text.strip())


def transliterate_devanagari_to_latin(text: str) -> str:
    """
    Transliterate Devanagari text to Latin script.

    First checks known transliterations, then falls back to
    character-by-character transliteration.
    """
    text = normalize_unicode(text)

    # Check known transliterations first
    text_lower = text.lower().strip()
    if text_lower in KNOWN_TRANSLITERATIONS:
        return KNOWN_TRANSLITERATIONS[text_lower]

    # Character-by-character transliteration
    result: List[str] = []
    i = 0
    chars = list(text)

    while i < len(chars):
        # Try two-character combinations first (conjuncts)
        if i + 1 < len(chars):
            bigram = chars[i] + chars[i + 1]
            if bigram in DEVANAGARI_TO_LATIN:
                result.append(DEVANAGARI_TO_LATIN[bigram])
                i += 2
                continue

        char = chars[i]
        if char in DEVANAGARI_TO_LATIN:
            mapped = DEVANAGARI_TO_LATIN[char]
            result.append(mapped)
            # Add inherent 'a' after consonants (unless followed by virama or matra)
            if (
                "\u0915" <= char <= "\u0939"  # consonant range
                and mapped  # not virama
                and i + 1 < len(chars)
                and chars[i + 1] != "्"  # not virama
                and chars[i + 1] not in ("ा", "ि", "ी", "ु", "ू", "े", "ै", "ो", "ौ", "ं", "ः")
            ):
                result.append("a")
        elif char == " ":
            result.append(" ")
        elif char.isascii():
            result.append(char)
        # Skip unknown Devanagari characters
        i += 1

    return "".join(result).strip()


def transliterate_latin_to_devanagari(text: str) -> Optional[str]:
    """
    Look up Latin text in known transliterations to find Devanagari equivalent.

    Returns None if no known mapping exists.
    """
    text_lower = normalize_unicode(text).lower().strip()
    return LATIN_TO_DEVANAGARI.get(text_lower)


def generate_transliteration_variants(text: str) -> List[str]:
    """
    Generate all transliteration variants of a name.

    Given "मोदी", returns ["मोदी", "modi"].
    Given "Modi", returns ["Modi", "modi"].
    Given "Narendra Modi", returns ["Narendra Modi", "narendra modi", "नरेंद्र मोदी"].
    """
    text = normalize_unicode(text)
    variants: List[str] = [text]

    # Add lowercase
    text_lower = text.lower()
    if text_lower != text:
        variants.append(text_lower)

    if is_devanagari(text):
        # Devanagari → Latin
        latin = transliterate_devanagari_to_latin(text)
        if latin and latin not in variants:
            variants.append(latin)
            # Also add title case
            title = latin.title()
            if title not in variants:
                variants.append(title)
    elif is_latin(text):
        # Latin → Devanagari (known mappings only)
        devanagari = transliterate_latin_to_devanagari(text)
        if devanagari and devanagari not in variants:
            variants.append(devanagari)

    return variants


def compute_transliteration_similarity(text1: str, text2: str) -> float:
    """
    Compute similarity between two strings, accounting for transliteration.

    If one string is Devanagari and the other Latin, transliterate first,
    then compare.
    """
    t1 = normalize_unicode(text1).lower()
    t2 = normalize_unicode(text2).lower()

    # Direct match
    if t1 == t2:
        return 1.0

    # Check if cross-script
    t1_dev = is_devanagari(t1)
    t2_dev = is_devanagari(t2)

    if t1_dev and not t2_dev:
        # Transliterate t1 to Latin and compare
        t1_latin = transliterate_devanagari_to_latin(t1)
        if t1_latin == t2:
            return 0.95
        # Partial match
        if t2 in t1_latin or t1_latin in t2:
            return 0.85

    elif t2_dev and not t1_dev:
        # Transliterate t2 to Latin and compare
        t2_latin = transliterate_devanagari_to_latin(t2)
        if t2_latin == t1:
            return 0.95
        if t1 in t2_latin or t2_latin in t1:
            return 0.85

    # Check known transliteration pairs
    if t1 in KNOWN_TRANSLITERATIONS and KNOWN_TRANSLITERATIONS[t1] == t2:
        return 0.98
    if t2 in KNOWN_TRANSLITERATIONS and KNOWN_TRANSLITERATIONS[t2] == t1:
        return 0.98

    return 0.0
