"""Genetic Algorithm solver for the Traveling Salesman Problem (TSP)."""

from .engine import (
    build_distance_matrix,
    compute_fitness,
    mutate_swap,
    one_point_order_crossover,
    select_parent,
    solve_tsp,
    tour_distance,
)
from .models import City, GAConfig, GenerationSnapshot, TSPResult
from .presets import get_presets, parse_cities_csv

__all__ = [
    "City",
    "GAConfig",
    "GenerationSnapshot",
    "TSPResult",
    "build_distance_matrix",
    "compute_fitness",
    "get_presets",
    "mutate_swap",
    "one_point_order_crossover",
    "parse_cities_csv",
    "select_parent",
    "solve_tsp",
    "tour_distance",
]
