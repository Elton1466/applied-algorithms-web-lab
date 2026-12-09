"""From-scratch TF-IDF Vector Space Model & Cosine Similarity plagiarism detector."""

from .preprocessing import load_stopwords, normalize_text, tokenize
from .presets import PLAGIARISM_PRESETS
from .similarity import classify_similarity, cosine_similarity, dot_product, euclidean_norm
from .vectorizer import AnalysisReport, PairComparison, analyze_documents, build_tfidf_vectors, compute_tf

__all__ = [
    "PLAGIARISM_PRESETS",
    "AnalysisReport",
    "PairComparison",
    "analyze_documents",
    "build_tfidf_vectors",
    "classify_similarity",
    "compute_tf",
    "cosine_similarity",
    "dot_product",
    "euclidean_norm",
    "load_stopwords",
    "normalize_text",
    "tokenize",
]
