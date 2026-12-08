"""Text normalization, accent folding, tokenization, and multi-language stopwords."""

from __future__ import annotations

import re
import unicodedata

FALLBACK_STOPWORDS: dict[str, set[str]] = {
    "portuguese": {
        "a", "ao", "aos", "as", "com", "como", "da", "das", "de", "do", "dos", "e",
        "em", "entre", "era", "essa", "esse", "esta", "este", "foi", "ha", "isso",
        "mas", "na", "nas", "no", "nos", "o", "os", "ou", "para", "pela", "pelo",
        "por", "que", "se", "sem", "ser", "sao", "sua", "suas", "seu", "seus",
        "tambem", "tem", "um", "uma", "umas", "uns",
    },
    "english": {
        "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "has",
        "he", "in", "is", "it", "its", "of", "on", "or", "that", "the", "to",
        "was", "were", "will", "with",
    },
}

_TOKEN_RE = re.compile(r"[a-zA-Z0-9]+")


def strip_accents(text: str) -> str:
    """Fold Unicode accents/diacritics to plain ASCII characters."""
    normalized = unicodedata.normalize("NFKD", text)
    return "".join(ch for ch in normalized if not unicodedata.combining(ch))


def normalize_text(text: str) -> str:
    """Lowercase and remove diacritics from raw text."""
    return strip_accents(text.lower())


def load_stopwords(language: str = "portuguese") -> set[str]:
    """Load stopwords from NLTK when available, falling back to a built-in set."""
    lang = language.strip().lower()
    try:
        from nltk.corpus import stopwords as nltk_stopwords

        raw = nltk_stopwords.words(lang)
        return {normalize_text(word) for word in raw}
    except Exception:
        return set(FALLBACK_STOPWORDS.get(lang, set()))


def tokenize(text: str, language: str = "portuguese", remove_stopwords: bool = True) -> list[str]:
    """Normalize text, extract alphanumeric tokens (len > 1), and optionally filter stopwords."""
    cleaned = normalize_text(text)
    tokens = [tok for tok in _TOKEN_RE.findall(cleaned) if len(tok) > 1]
    if not remove_stopwords:
        return tokens
    stop_set = load_stopwords(language)
    return [tok for tok in tokens if tok not in stop_set]
