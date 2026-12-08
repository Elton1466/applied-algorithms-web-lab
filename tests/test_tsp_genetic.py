"""Unit tests for the pure-Python Genetic Algorithm TSP optimizer."""

import math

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


def test_distance_matrix_and_tour_distance_square():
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


@pytest.mark.parametrize("method", ["translacao", "escalonamento"])
def test_compute_fitness_orders_lower_cost_higher(method):
    costs = [10.0, 20.0, 30.0, 40.0]
    fitnesses = compute_fitness(costs, method=method)
    assert len(fitnesses) == len(costs)
    assert all(f > 0 for f in fitnesses)
    assert fitnesses[0] > fitnesses[-1]


def test_compute_fitness_linear_scaling_handles_converged_population():
    fitnesses = compute_fitness([15.0, 15.0, 15.0], method="escalonamento")
    assert fitnesses == [1.0, 1.0, 1.0]


def test_one_point_order_crossover_preserves_valid_permutations():
    import random

    rng = random.Random(42)
    p1 = [0, 1, 2, 3, 4, 5, 6, 7]
    p2 = [7, 5, 3, 1, 6, 4, 2, 0]
    c1, c2 = one_point_order_crossover(p1, p2, rng=rng)
    assert sorted(c1) == list(range(8))
    assert sorted(c2) == list(range(8))


def test_mutate_swap_preserves_permutation():
    import random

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
def test_solve_tsp_all_improvement_combinations(
    fitness_method,
    selection_method,
    replacement_method,
):
    preset = get_presets()[0]
    cities = [City(**c) for c in preset["cities"]]
    cfg = GAConfig(
        population_size=40,
        generations=80,
        mutation_rate=0.12,
        fitness_method=fitness_method,
        selection_method=selection_method,
        replacement_method=replacement_method,
        seed=123,
    )
    result = solve_tsp(cities, cfg)

    assert len(result.best_route) == len(cities)
    assert sorted(result.best_route) == list(range(len(cities)))
    assert result.best_distance <= result.initial_distance
    assert len(result.history) >= 2
    assert result.history[0].generation == 0
    assert result.history[-1].generation == cfg.generations - 1


def test_parse_cities_csv_handles_comma_decimals():
    raw_csv = "cidade,x,y\n1,\"1,25\",\"7,5\"\n2,2.0,4.0\n3,3.5,6.0\n"
    cities = parse_cities_csv(raw_csv)
    assert len(cities) == 3
    assert math.isclose(cities[0].x, 1.25)
    assert math.isclose(cities[0].y, 7.5)


def test_parse_cities_csv_rejects_fewer_than_three_cities():
    with pytest.raises(ValueError, match="ao menos 3 cidades"):
        parse_cities_csv("cidade,x,y\n1,1,1\n2,2,2\n")
