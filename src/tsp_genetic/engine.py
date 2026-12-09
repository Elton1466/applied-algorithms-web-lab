"""Pure-Python Genetic Algorithm engine for the Traveling Salesman Problem (TSP).

Implements the three combinatorial optimization enhancements developed in
Introdução à Otimização Combinatória (SPOINOC — IFSP):
  1. Fitness conversion: Window Translation vs. Linear Scaling
  2. Parent selection: Roulette Wheel vs. Tournament (K=3)
  3. Population replacement: Generational vs. Elitist (2N -> N)
"""

from __future__ import annotations

from collections.abc import Sequence
import math
import random
import statistics
import time

from .models import City, FitnessMethod, GAConfig, GenerationSnapshot, SelectionMethod, TSPResult


def build_distance_matrix(cities: Sequence[City]) -> list[list[float]]:
    """Compute pairwise Euclidean distances between all cities."""
    n = len(cities)
    matrix = [[0.0] * n for _ in range(n)]
    for i in range(n):
        xi, yi = cities[i].x, cities[i].y
        for j in range(i + 1, n):
            dist = math.hypot(xi - cities[j].x, yi - cities[j].y)
            matrix[i][j] = dist
            matrix[j][i] = dist
    return matrix


def tour_distance(route: Sequence[int], distance_matrix: Sequence[Sequence[float]]) -> float:
    """Compute total closed-loop Euclidean tour distance (minimization objective)."""
    n = len(route)
    if n <= 1:
        return 0.0
    total = 0.0
    for idx in range(n):
        total += distance_matrix[route[idx]][route[(idx + 1) % n]]
    return total


def compute_fitness(
    costs: Sequence[float],
    method: FitnessMethod = "translacao",
    c_mult: float = 1.5,
) -> list[float]:
    """Convert minimization tour distances into positive maximization fitness values.

    - 'translacao': F(i) = (C_max - C(i)) + epsilon
    - 'escalonamento': Linear Scaling F'(i) = a * F(i) + b with non-negativity protection
    """
    if not costs:
        return []
    epsilon = 1e-5
    c_max = max(costs)
    raw_fitness = [(c_max - c) + epsilon for c in costs]

    if method == "translacao":
        return raw_fitness

    if c_mult <= 1.0:
        raise ValueError(f"scaling_multiplier (c_mult) must be > 1.0, got {c_mult}")

    f_min = min(raw_fitness)
    f_max = max(raw_fitness)
    f_med = sum(raw_fitness) / len(raw_fitness)

    if abs(f_max - f_min) < 1e-9:
        return [1.0] * len(raw_fitness)

    if f_min > (c_mult * f_med - f_max) / (c_mult - 1.0):
        delta = f_max - f_med
        if abs(delta) < 1e-9:
            return raw_fitness
        a = (c_mult - 1.0) * f_med / delta
        b = f_med * (f_max - c_mult * f_med) / delta
    else:
        delta = f_med - f_min
        if abs(delta) < 1e-9:
            return raw_fitness
        a = f_med / delta
        b = -f_min * f_med / delta

    return [max(a * f + b, epsilon) for f in raw_fitness]


def select_parent(
    population: Sequence[list[int]],
    fitnesses: Sequence[float],
    cumulative_weights: Sequence[float],
    method: SelectionMethod = "roleta",
    tournament_k: int = 3,
    rng: random.Random | None = None,
) -> list[int]:
    """Select one parent individual using Roulette Wheel or K-way Tournament selection."""
    gen = rng if rng is not None else random.Random()
    pop_size = len(population)

    if method == "torneio":
        k = max(2, min(tournament_k, pop_size))
        competitors = gen.sample(range(pop_size), k)
        best_idx = max(competitors, key=lambda idx: fitnesses[idx])
        return population[best_idx]

    chosen = gen.choices(population, cum_weights=cumulative_weights, k=1)[0]
    return chosen


def one_point_order_crossover(
    parent_a: Sequence[int],
    parent_b: Sequence[int],
    rng: random.Random | None = None,
) -> tuple[list[int], list[int]]:
    """Order-preserving 1-point permutation crossover generating two valid tours."""
    n = len(parent_a)
    if n <= 2:
        return list(parent_a), list(parent_b)

    gen = rng if rng is not None else random.Random()
    cut = gen.randint(1, n - 1)

    prefix_a = list(parent_a[:cut])
    set_a = set(prefix_a)
    child_a = prefix_a + [city for city in parent_b if city not in set_a]

    prefix_b = list(parent_b[:cut])
    set_b = set(prefix_b)
    child_b = prefix_b + [city for city in parent_a if city not in set_b]

    return child_a, child_b


def mutate_swap(
    route: list[int],
    mutation_rate: float,
    rng: random.Random | None = None,
) -> list[int]:
    """Swap two randomly chosen cities in-place with probability mutation_rate."""
    n = len(route)
    if n < 2 or mutation_rate <= 0.0:
        return route
    gen = rng if rng is not None else random.Random()
    if gen.random() < mutation_rate:
        i, j = gen.sample(range(n), 2)
        route[i], route[j] = route[j], route[i]
    return route


def _cumulative_weights(fitnesses: Sequence[float]) -> list[float]:
    total = 0.0
    cum: list[float] = []
    for f in fitnesses:
        total += f
        cum.append(total)
    return cum


def _trim_keyframes(
    history: list[GenerationSnapshot],
    max_keyframes: int,
) -> list[GenerationSnapshot]:
    """Downsample history to at most ``max_keyframes`` while keeping first, best, and last frames."""
    if len(history) <= max_keyframes:
        return history

    last_idx = len(history) - 1
    best_idx = min(range(len(history)), key=lambda i: history[i].best_distance)
    required = {0, best_idx, last_idx}

    if max_keyframes <= len(required):
        return [history[i] for i in sorted(required)[:max_keyframes]]

    keep = set(required)
    step = last_idx / (max_keyframes - 1)
    for k in range(max_keyframes):
        if len(keep) >= max_keyframes:
            break
        keep.add(round(k * step))

    # Fill any remaining slots evenly if rounding collided with required indices
    idx = 1
    while len(keep) < max_keyframes and idx < last_idx:
        keep.add(idx)
        idx += 1

    return [history[i] for i in sorted(keep)]


def solve_tsp(cities: Sequence[City], config: GAConfig | None = None) -> TSPResult:
    """Run the Genetic Algorithm on the provided cities and return keyframed evolution history."""
    if len(cities) < 3:
        raise ValueError("Provide at least 3 cities to solve the Traveling Salesman Problem.")

    for city in cities:
        if not (math.isfinite(city.x) and math.isfinite(city.y)):
            raise ValueError(f"City {city.label!r} contains non-finite coordinates.")

    cfg = config or GAConfig()
    if cfg.population_size < 4:
        raise ValueError("population_size must be at least 4.")
    if cfg.generations < 1:
        raise ValueError("generations must be at least 1.")
    if not (0.0 <= cfg.mutation_rate <= 1.0):
        raise ValueError("mutation_rate must be between 0.0 and 1.0.")
    if cfg.tournament_k < 2:
        raise ValueError("tournament_k must be at least 2.")
    if cfg.scaling_multiplier <= 1.0:
        raise ValueError("scaling_multiplier must be greater than 1.0.")
    if cfg.max_keyframes < 2:
        raise ValueError("max_keyframes must be at least 2.")

    start_time = time.perf_counter()
    rng = random.Random(cfg.seed)
    city_list = list(cities)
    n_cities = len(city_list)
    dist_matrix = build_distance_matrix(city_list)

    base_order = list(range(n_cities))
    population: list[list[int]] = []
    for _ in range(cfg.population_size):
        ind = base_order.copy()
        rng.shuffle(ind)
        population.append(ind)

    costs = [tour_distance(ind, dist_matrix) for ind in population]

    best_global_dist = math.inf
    best_global_route: list[int] = []
    best_generation = 0
    initial_distance = 0.0
    initial_route: list[int] = []

    sample_stride = max(1, cfg.generations // max(1, cfg.max_keyframes - 20))
    history: list[GenerationSnapshot] = []

    for gen_idx in range(cfg.generations):
        fitnesses = compute_fitness(
            costs,
            method=cfg.fitness_method,
            c_mult=cfg.scaling_multiplier,
        )
        cum_weights = _cumulative_weights(fitnesses)

        min_idx = min(range(len(costs)), key=lambda i: costs[i])
        min_dist = costs[min_idx]
        mean_dist = sum(costs) / len(costs)
        max_dist = max(costs)
        std_dev = statistics.pstdev(costs) if len(costs) > 1 else 0.0
        max_fit = max(fitnesses)
        gen_best_route = population[min_idx]

        improved = False
        if gen_idx == 0:
            initial_distance = min_dist
            initial_route = gen_best_route.copy()

        if min_dist < best_global_dist - 1e-9:
            best_global_dist = min_dist
            best_global_route = gen_best_route.copy()
            best_generation = gen_idx
            improved = True

        should_record = (
            gen_idx == 0
            or gen_idx == cfg.generations - 1
            or improved
            or (gen_idx % sample_stride == 0)
        )
        if should_record:
            history.append(
                GenerationSnapshot(
                    generation=gen_idx,
                    best_distance=round(min_dist, 4),
                    mean_distance=round(mean_dist, 4),
                    worst_distance=round(max_dist, 4),
                    std_dev=round(std_dev, 4),
                    max_fitness=round(max_fit, 4),
                    best_route=gen_best_route.copy(),
                )
            )

        # Avoid computing a discarded child generation after the final generation snapshot
        if gen_idx == cfg.generations - 1:
            break

        children: list[list[int]] = []
        while len(children) < cfg.population_size:
            p1 = select_parent(
                population,
                fitnesses,
                cum_weights,
                method=cfg.selection_method,
                tournament_k=cfg.tournament_k,
                rng=rng,
            )
            p2 = select_parent(
                population,
                fitnesses,
                cum_weights,
                method=cfg.selection_method,
                tournament_k=cfg.tournament_k,
                rng=rng,
            )
            c1, c2 = one_point_order_crossover(p1, p2, rng=rng)
            mutate_swap(c1, cfg.mutation_rate, rng=rng)
            children.append(c1)
            if len(children) < cfg.population_size:
                mutate_swap(c2, cfg.mutation_rate, rng=rng)
                children.append(c2)

        child_costs = [tour_distance(ind, dist_matrix) for ind in children]

        if cfg.replacement_method == "pais":
            population = children
            costs = child_costs
        else:
            combined_pop = population + children
            combined_costs = costs + child_costs
            ranked_indices = sorted(range(len(combined_costs)), key=lambda i: combined_costs[i])[
                : cfg.population_size
            ]
            population = [combined_pop[i] for i in ranked_indices]
            costs = [combined_costs[i] for i in ranked_indices]

    history = _trim_keyframes(history, cfg.max_keyframes)

    elapsed_ms = (time.perf_counter() - start_time) * 1000.0
    improvement_pct = (
        ((initial_distance - best_global_dist) / initial_distance) * 100.0
        if initial_distance > 0
        else 0.0
    )

    return TSPResult(
        cities=city_list,
        best_route=best_global_route,
        initial_route=initial_route,
        initial_distance=round(initial_distance, 4),
        best_distance=round(best_global_dist, 4),
        best_generation=best_generation,
        improvement_pct=round(improvement_pct, 2),
        elapsed_ms=round(elapsed_ms, 2),
        total_generations=cfg.generations,
        history=history,
    )
