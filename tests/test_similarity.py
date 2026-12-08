import math
import pytest

from plagiarism_detector.similarity import (
    classify_similarity,
    cosine_similarity,
    dot_product,
    euclidean_norm,
)


def test_dot_product_basic():
    assert dot_product([1.0, 2.0, 3.0], [4.0, 5.0, 6.0]) == 32.0
    assert dot_product([1.0, 0.0], [0.0, 1.0]) == 0.0


def test_euclidean_norm():
    assert math.isclose(euclidean_norm([3.0, 4.0]), 5.0)
    assert euclidean_norm([0.0, 0.0, 0.0]) == 0.0


def test_cosine_similarity_identical_orthogonal_and_zero_vectors():
    assert math.isclose(cosine_similarity([2.0, 5.0, 1.0], [2.0, 5.0, 1.0]), 1.0)
    assert math.isclose(cosine_similarity([1.0, 0.0, 0.0], [0.0, 1.0, 0.0]), 0.0)
    assert cosine_similarity([0.0, 0.0], [1.0, 2.0]) == 0.0


@pytest.mark.parametrize(
    ("pct", "expected_level"),
    [
        (0.0, "NONE"),
        (0.5, "NONE"),
        (12.0, "MINIMAL"),
        (33.3, "MODERATE"),
        (61.5, "SUBSTANTIAL"),
        (88.0, "HIGH"),
        (100.0, "HIGH"),
    ],
)
def test_classify_similarity_tiers(pct, expected_level):
    assessment = classify_similarity(pct)
    assert assessment.level == expected_level


def test_classify_similarity_out_of_bounds_raises():
    with pytest.raises(ValueError):
        classify_similarity(-1.0)
    with pytest.raises(ValueError):
        classify_similarity(101.0)
