"""Unit tests for the pure-Python Genetic Algorithm TSP optimizer and CSV parser."""

import math
import random

import pytest

from tsp_genetic import (
    City,
    GAConfig,
    build_distance_matrix,
    compute_fitness,
    get_presets,
    mutate_swap,
    one_point_order_crossover,
    parse_cities_csv,
    solve_tsp,
    tour_distance,
)


def test_distance_matrix_and_tour_distance_square() -> None:
    cities = [
        City(1, "C1", 0.0, 0.0),
        City(2, "C2", 3.0, 0.0),
        City(3, "C3", 3.0, 4.0),
        City(4, "C4", 0.0, 4.0),
    ]
    matrix = build_distance_matrix(cities)
    assert math.isclose(matrix[0][1], 3.0)
    assert math.isclose(matrix[0][2], 5.0)
    assert math.isclose(tour_distance([0, 1, 2, 3], matrix), 14.0)
    assert tour_distance([0], matrix) == 0.0


@pytest.mark.parametrize("method", ["translacao", "escalonamento"])
def test_compute_fitness_orders_lower_cost_higher(method: str) -> None:
    costs = [10.0, 20.0, 30.0, 40.0]
    fitnesses = compute_fitness(costs, method=method)  # type: ignore[arg-type]
    assert len(fitnesses) == len(costs)
    assert all(f > 0 for f in fitnesses)
    assert fitnesses[0] > fitnesses[-1]


def test_compute_fitness_edge_cases() -> None:
    assert compute_fitness([]) == []
    assert compute_fitness([15.0, 15.0, 15.0], method="escalonamento") == [1.0, 1.0, 1.0]

    with pytest.raises(ValueError, match="scaling_multiplier"):
        compute_fitness([10.0, 20.0], method="escalonamento", c_mult=1.0)


def test_one_point_order_crossover_preserves_valid_permutations() -> None:
    rng = random.Random(42)
    p1 = [0, 1, 2, 3, 4, 5, 6, 7]
    p2 = [7, 5, 3, 1, 6, 4, 2, 0]
    c1, c2 = one_point_order_crossover(p1, p2, rng=rng)
    assert sorted(c1) == list(range(8))
    assert sorted(c2) == list(range(8))


def test_mutate_swap_preserves_permutation() -> None:
    route = [0, 1, 2, 3, 4]
    mutated = mutate_swap(route.copy(), mutation_rate=1.0, rng=random.Random(7))
    assert sorted(mutated) == [0, 1, 2, 3, 4]
    assert mutated != route


@pytest.mark.parametrize(
    ("fitness_method", "selection_method", "replacement_method"),
    [
        ("translacao", "roleta", "menos_aptos"),
        ("escalonamento", "torneio", "menos_aptos"),
        ("translacao", "torneio", "pais"),
        ("escalonamento", "roleta", "pais"),
    ],
)
def test_solve_tsp_all_improvement_combinations_and_keyframe_cap(
    fitness_method: str,
    selection_method: str,
    replacement_method: str,
) -> None:
    preset = get_presets()[0]
    cities = [City(**c) for c in preset["cities"]]
    cfg = GAConfig(
        population_size=30,
        generations=80,
        mutation_rate=0.12,
        fitness_method=fitness_method,  # type: ignore[arg-type]
        selection_method=selection_method,  # type: ignore[arg-type]
        replacement_method=replacement_method,  # type: ignore[arg-type]
        seed=123,
        max_keyframes=20,
    )
    result = solve_tsp(cities, cfg)

    assert len(result.best_route) == len(cities)
    assert sorted(result.best_route) == list(range(len(cities)))
    assert result.best_distance <= result.initial_distance
    assert 2 <= len(result.history) <= cfg.max_keyframes
    assert result.history[0].generation == 0
    assert result.history[-1].generation == cfg.generations - 1


def test_solve_tsp_determinism_and_config_guards() -> None:
    preset = get_presets()[0]
    cities = [City(**c) for c in preset["cities"]]
    cfg = GAConfig(population_size=24, generations=30, seed=99)

    r1 = solve_tsp(cities, cfg)
    r2 = solve_tsp(cities, cfg)
    assert r1.best_distance == r2.best_distance
    assert r1.best_route == r2.best_route

    with pytest.raises(ValueError, match="non-finite"):
        solve_tsp([City(1, "C1", math.nan, 1.0), City(2, "C2", 2.0, 2.0), City(3, "C3", 3.0, 3.0)])

    with pytest.raises(ValueError, match="scaling_multiplier"):
        solve_tsp(cities, GAConfig(scaling_multiplier=1.0))

    with pytest.raises(ValueError, match="max_keyframes"):
        solve_tsp(cities, GAConfig(max_keyframes=1))


def test_parse_cities_csv_valid_and_invalid_cases() -> None:
    raw_csv = 'cidade,x,y\n1,"1,25","7,5"\n2,2.0,4.0\n3,3.5,6.0\n'
    cities = parse_cities_csv(raw_csv)
    assert len(cities) == 3
    assert math.isclose(cities[0].x, 1.25)
    assert math.isclose(cities[0].y, 7.5)

    with pytest.raises(ValueError, match="at least 3 cities"):
        parse_cities_csv("cidade,x,y\n1,1,1\n2,2,2\n")

    with pytest.raises(ValueError, match="non-finite"):
        parse_cities_csv("cidade,x,y\n1,nan,1\n2,2,2\n3,3,3\n")

    with pytest.raises(ValueError, match="non-numeric"):
        parse_cities_csv("cidade,x,y\n1,abc,1\n2,2,2\n3,3,3\n")

    too_many = "cidade,x,y\n" + "\n".join(f"{i},{i},{i}" for i in range(1, 65))
    with pytest.raises(ValueError, match="maximum supported limit"):
        parse_cities_csv(too_many)
