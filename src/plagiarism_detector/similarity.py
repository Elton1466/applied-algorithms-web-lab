"""Manual linear algebra operations for Vector Space Model similarity scoring."""

from __future__ import annotations

from collections.abc import Sequence
from dataclasses import dataclass
import math


@dataclass(frozen=True)
class SimilarityAssessment:
    percentage: float
    level: str
    description: str


def dot_product(vector_a: Sequence[float], vector_b: Sequence[float]) -> float:
    """Compute the inner (dot) product A . B manually, rejecting mismatched dimensions."""
    if len(vector_a) != len(vector_b):
        raise ValueError(
            f"Vector dimension mismatch: len(vector_a)={len(vector_a)}, len(vector_b)={len(vector_b)}"
        )
    return sum(a * b for a, b in zip(vector_a, vector_b, strict=True))


def euclidean_norm(vector: Sequence[float]) -> float:
    """Compute the L2 (Euclidean) norm ||v|| = sqrt(sum(v_i^2))."""
    return math.sqrt(sum(value * value for value in vector))


def cosine_similarity(vector_a: Sequence[float], vector_b: Sequence[float]) -> float:
    """Compute cosine similarity (A . B) / (||A|| * ||B||) clamped to [0.0, 1.0]."""
    if len(vector_a) != len(vector_b):
        raise ValueError(
            f"Vector dimension mismatch: len(vector_a)={len(vector_a)}, len(vector_b)={len(vector_b)}"
        )
    norm_a = euclidean_norm(vector_a)
    norm_b = euclidean_norm(vector_b)
    if norm_a == 0.0 or norm_b == 0.0:
        return 0.0
    score = dot_product(vector_a, vector_b) / (norm_a * norm_b)
    return max(0.0, min(1.0, score))


def classify_similarity(percentage: float) -> SimilarityAssessment:
    """Map similarity percentage (0..100) to an interpretable plagiarism risk tier."""
    if 0.0 <= percentage < 1.0:
        return SimilarityAssessment(
            percentage=percentage,
            level="NONE",
            description="No meaningful overlap detected; documents appear independent.",
        )
    if 1.0 <= percentage < 25.0:
        return SimilarityAssessment(
            percentage=percentage,
            level="MINIMAL",
            description="Low lexical similarity; not indicative of plagiarism.",
        )
    if 25.0 <= percentage < 50.0:
        return SimilarityAssessment(
            percentage=percentage,
            level="MODERATE",
            description="Moderate overlap; shared topic vocabulary without strong plagiarism signal.",
        )
    if 50.0 <= percentage < 75.0:
        return SimilarityAssessment(
            percentage=percentage,
            level="SUBSTANTIAL",
            description="Substantial similarity; elevated risk of paraphrased or copied content.",
        )
    if 75.0 <= percentage <= 100.0:
        return SimilarityAssessment(
            percentage=percentage,
            level="HIGH",
            description="High similarity; strong evidence of direct copying or heavy overlap.",
        )
    raise ValueError(f"Similarity percentage out of bounds [0, 100]: {percentage}")
