"""From-scratch TF-IDF Vector Space Model & Cosine Similarity plagiarism detector."""

from .preprocessing import normalize_text, tokenize
from .similarity import classify_similarity, cosine_similarity, dot_product, euclidean_norm
from .vectorizer import analyze_documents, build_tfidf_vectors, compute_tf

__all__ = [
    "analyze_documents",
    "build_tfidf_vectors",
    "classify_similarity",
    "compute_tf",
    "cosine_similarity",
    "dot_product",
    "euclidean_norm",
    "normalize_text",
    "tokenize",
]
