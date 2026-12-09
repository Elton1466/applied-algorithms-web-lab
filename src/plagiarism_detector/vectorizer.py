"""From-scratch TF-IDF vectorization and pairwise document comparison."""

from __future__ import annotations

from collections import Counter
from collections.abc import Sequence
from dataclasses import dataclass
import math

from .preprocessing import tokenize
from .similarity import SimilarityAssessment, classify_similarity, cosine_similarity


@dataclass(frozen=True)
class PairComparison:
    doc_a_index: int
    doc_b_index: int
    similarity: float
    assessment: SimilarityAssessment


@dataclass(frozen=True)
class AnalysisReport:
    vocabulary: list[str]
    tfidf_dicts: list[dict[str, float]]
    top_terms_per_doc: list[dict[str, float]]
    vectors: list[list[float]]
    comparisons: list[PairComparison]


def compute_tf(text: str, language: str = "portuguese") -> dict[str, int]:
    """Compute raw term frequency counts after normalization and stopword removal."""
    tokens = tokenize(text, language=language)
    return dict(Counter(tokens))


def build_tfidf_vectors(
    documents: Sequence[str],
    language: str = "portuguese",
    top_k: int | None = None,
    smooth_idf: bool = True,
) -> tuple[list[str], list[dict[str, float]], list[list[float]]]:
    """Build TF-IDF term dictionaries and aligned numeric vectors for a corpus.

    When `smooth_idf=True`, IDF = log10((N + 1) / (df + 1)) + 1.0, ensuring shared
    terms across all documents retain positive weight (crucial for 2-doc identical tests).
    When `smooth_idf=False`, IDF = log10(N / df).
    """
    if top_k is not None and top_k < 1:
        raise ValueError(f"top_k must be >= 1 when specified, got {top_k}")
    if not documents:
        return [], [], []

    doc_count = len(documents)
    tf_dicts = [compute_tf(doc, language=language) for doc in documents]

    all_terms = sorted({term for tf in tf_dicts for term in tf})
    doc_freq = {
        term: sum(1 for tf in tf_dicts if term in tf)
        for term in all_terms
    }

    tfidf_dicts: list[dict[str, float]] = []
    for tf in tf_dicts:
        weights: dict[str, float] = {}
        for term, count in tf.items():
            df = doc_freq[term]
            if smooth_idf:
                idf = math.log10((doc_count + 1) / (df + 1)) + 1.0
            else:
                idf = math.log10(doc_count / df) if df > 0 else 0.0
            weights[term] = count * idf

        if top_k is not None:
            weights = dict(
                sorted(weights.items(), key=lambda item: (-item[1], item[0]))[:top_k]
            )
        tfidf_dicts.append(weights)

    vocabulary = sorted({term for weights in tfidf_dicts for term in weights})
    vectors = [
        [weights.get(term, 0.0) for term in vocabulary]
        for weights in tfidf_dicts
    ]
    return vocabulary, tfidf_dicts, vectors


def analyze_documents(
    documents: Sequence[str],
    language: str = "portuguese",
    top_k: int | None = None,
    smooth_idf: bool = True,
) -> AnalysisReport:
    """Run full TF-IDF vectorization and compare document 0 against every subsequent document."""
    vocabulary, tfidf_dicts, vectors = build_tfidf_vectors(
        documents,
        language=language,
        top_k=top_k,
        smooth_idf=smooth_idf,
    )

    comparisons: list[PairComparison] = []
    if len(vectors) >= 2:
        base_vector = vectors[0]
        for idx in range(1, len(vectors)):
            sim = cosine_similarity(base_vector, vectors[idx])
            comparisons.append(
                PairComparison(
                    doc_a_index=0,
                    doc_b_index=idx,
                    similarity=sim,
                    assessment=classify_similarity(sim * 100.0),
                )
            )

    top_terms = [
        dict(sorted(weights.items(), key=lambda item: (-item[1], item[0]))[:5])
        for weights in tfidf_dicts
    ]
    return AnalysisReport(
        vocabulary=vocabulary,
        tfidf_dicts=tfidf_dicts,
        top_terms_per_doc=top_terms,
        vectors=vectors,
        comparisons=comparisons,
    )
