"""Data models for the Traveling Salesman Problem Genetic Algorithm engine."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Literal

FitnessMethod = Literal["translacao", "escalonamento"]
SelectionMethod = Literal["roleta", "torneio"]
ReplacementMethod = Literal["pais", "menos_aptos"]


@dataclass(frozen=True)
class City:
    id: int
    label: str
    x: float
    y: float


@dataclass(frozen=True)
class GAConfig:
    population_size: int = 80
    generations: int = 300
    mutation_rate: float = 0.10
    fitness_method: FitnessMethod = "translacao"
    selection_method: SelectionMethod = "torneio"
    replacement_method: ReplacementMethod = "menos_aptos"
    tournament_k: int = 3
    scaling_multiplier: float = 1.5
    seed: int | None = None
    max_keyframes: int = 180


@dataclass(frozen=True)
class GenerationSnapshot:
    generation: int
    best_distance: float
    mean_distance: float
    worst_distance: float
    std_dev: float
    max_fitness: float
    best_route: list[int]


@dataclass(frozen=True)
class TSPResult:
    cities: list[City]
    best_route: list[int]
    initial_route: list[int]
    initial_distance: float
    best_distance: float
    best_generation: int
    improvement_pct: float
    elapsed_ms: float
    total_generations: int
    history: list[GenerationSnapshot]
