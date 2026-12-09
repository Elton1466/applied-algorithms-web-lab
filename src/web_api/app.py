"""FastAPI web API unifying TF-IDF Plagiarism Detection & TSP Genetic Algorithm."""

from __future__ import annotations

from dataclasses import asdict
import math
import os
from typing import Any, Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator, model_validator

from plagiarism_detector.presets import PLAGIARISM_PRESETS
from plagiarism_detector.vectorizer import analyze_documents
from tsp_genetic import City, GAConfig, get_presets, parse_cities_csv, solve_tsp

MAX_TSP_EVALUATION_BUDGET = 150_000

app = FastAPI(
    title="AlgoLab API — TF-IDF Plagiarism & TSP Genetic Studio",
    description=(
        "Applied Algorithms & Computational Intelligence API combining a from-scratch "
        "TF-IDF Vector Space Model plagiarism detector and a Genetic Algorithm TSP solver."
    ),
    version="2.1.0",
)

_raw_origins = os.getenv("ALLOWED_ORIGINS", "*").strip()
_allowed_origins = (
    ["*"]
    if _raw_origins == "*"
    else [origin.strip() for origin in _raw_origins.split(",") if origin.strip()]
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins,
    allow_credentials=_allowed_origins != ["*"],
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Request & Response Schemas
# ---------------------------------------------------------------------------
class ApiRootResponse(BaseModel):
    status: str
    app: str
    version: str
    endpoints: dict[str, str]


class HealthResponse(BaseModel):
    status: str
    version: str
    modules: list[str]


class DocumentInput(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    text: str = Field(..., min_length=1, max_length=50000)

    @field_validator("name", "text")
    @classmethod
    def must_not_be_blank(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("Field must not be blank or whitespace-only.")
        return stripped


class PlagiarismRequest(BaseModel):
    documents: list[DocumentInput] = Field(..., min_length=2, max_length=8)
    language: Literal["portuguese", "english"] = "portuguese"
    top_k: int | None = Field(default=None, ge=1, le=200)
    smooth_idf: bool = True


class PlagiarismPresetItem(BaseModel):
    id: str
    name: str
    language: Literal["portuguese", "english"]
    documents: list[DocumentInput]


class PlagiarismPresetsResponse(BaseModel):
    presets: list[PlagiarismPresetItem]


class TermWeight(BaseModel):
    term: str
    weight: float


class DocumentSummary(BaseModel):
    index: int
    name: str
    unique_terms: int
    top_terms: list[TermWeight]


class SharedTermWeight(BaseModel):
    term: str
    base_weight: float
    candidate_weight: float
    combined_weight: float


class ComparisonResponse(BaseModel):
    doc_a_index: int
    doc_b_index: int
    doc_a_name: str
    doc_b_name: str
    similarity: float
    percentage: float
    angle_degrees: float
    level: str
    description: str
    shared_terms: list[SharedTermWeight]


class PlagiarismAnalyzeResponse(BaseModel):
    language: Literal["portuguese", "english"]
    smooth_idf: bool
    vocabulary_size: int
    documents: list[DocumentSummary]
    comparisons: list[ComparisonResponse]


class CityInput(BaseModel):
    id: int = Field(..., ge=1)
    label: str = Field(..., min_length=1, max_length=32)
    x: float = Field(..., allow_inf_nan=False)
    y: float = Field(..., allow_inf_nan=False)


class TSPPresetItem(BaseModel):
    id: str
    name: str
    description: str
    cities: list[CityInput]


class TSPPresetsResponse(BaseModel):
    presets: list[TSPPresetItem]


class TSPCsvParseRequest(BaseModel):
    csv_text: str = Field(..., min_length=5, max_length=50000)


class TSPCsvParseResponse(BaseModel):
    cities: list[CityInput]


class TSPSolveRequest(BaseModel):
    cities: list[CityInput] = Field(..., min_length=3, max_length=60)
    population_size: int = Field(default=80, ge=10, le=300)
    generations: int = Field(default=350, ge=10, le=1500)
    mutation_rate: float = Field(default=0.10, ge=0.0, le=1.0)
    fitness_method: Literal["translacao", "escalonamento"] = "translacao"
    selection_method: Literal["roleta", "torneio"] = "torneio"
    replacement_method: Literal["pais", "menos_aptos"] = "menos_aptos"
    tournament_k: int = Field(default=3, ge=2, le=10)
    scaling_multiplier: float = Field(default=1.5, gt=1.0, le=5.0)
    seed: int | None = None

    @model_validator(mode="after")
    def validate_constraints(self) -> TSPSolveRequest:
        city_ids = [c.id for c in self.cities]
        if len(city_ids) != len(set(city_ids)):
            raise ValueError("City IDs must be unique.")

        budget = self.population_size * self.generations
        if budget > MAX_TSP_EVALUATION_BUDGET:
            raise ValueError(
                f"Evaluation budget (population_size * generations = {budget}) "
                f"exceeds serverless limit of {MAX_TSP_EVALUATION_BUDGET}."
            )
        return self


class GenerationSnapshotResponse(BaseModel):
    generation: int
    best_distance: float
    mean_distance: float
    worst_distance: float
    std_dev: float
    max_fitness: float
    best_route: list[int]


class TSPSolveResponse(BaseModel):
    cities: list[CityInput]
    initial_route: list[int]
    best_route: list[int]
    initial_distance: float
    best_distance: float
    best_generation: int
    improvement_pct: float
    elapsed_ms: float
    total_generations: int
    config: dict[str, Any]
    history: list[GenerationSnapshotResponse]


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------
@app.get("/", response_model=ApiRootResponse)
@app.get("/api", response_model=ApiRootResponse)
def api_root() -> dict[str, Any]:
    return {
        "status": "online",
        "app": "AlgoLab API — TF-IDF Plagiarism & TSP Genetic Studio",
        "version": app.version,
        "endpoints": {
            "health": "/api/health",
            "plagiarism_presets": "/api/plagiarism/presets",
            "plagiarism_analyze": "/api/plagiarism/analyze",
            "tsp_presets": "/api/tsp/presets",
            "tsp_parse_csv": "/api/tsp/parse-csv",
            "tsp_solve": "/api/tsp/solve",
        },
    }


@app.get("/api/health", response_model=HealthResponse)
def health_check() -> dict[str, Any]:
    return {
        "status": "ok",
        "version": app.version,
        "modules": ["tfidf-plagiarism-detector", "tsp-genetic-optimizer"],
    }


@app.get("/api/plagiarism/presets", response_model=PlagiarismPresetsResponse)
def plagiarism_presets() -> dict[str, Any]:
    return {"presets": PLAGIARISM_PRESETS}


@app.post("/api/plagiarism/analyze", response_model=PlagiarismAnalyzeResponse)
def plagiarism_analyze(payload: PlagiarismRequest) -> dict[str, Any]:
    raw_texts = [doc.text for doc in payload.documents]
    report = analyze_documents(
        raw_texts,
        language=payload.language,
        top_k=payload.top_k,
        smooth_idf=payload.smooth_idf,
    )
    full_tfidf_dicts = report.tfidf_dicts

    base_weights = full_tfidf_dicts[0] if full_tfidf_dicts else {}
    comparisons: list[dict[str, Any]] = []
    for comp in report.comparisons:
        cand_weights = full_tfidf_dicts[comp.doc_b_index]
        shared_candidates: list[tuple[float, str, dict[str, Any]]] = []
        for term in base_weights.keys() & cand_weights.keys():
            combined = round(base_weights[term] + cand_weights[term], 4)
            shared_candidates.append(
                (
                    combined,
                    term,
                    {
                        "term": term,
                        "base_weight": round(base_weights[term], 4),
                        "candidate_weight": round(cand_weights[term], 4),
                        "combined_weight": combined,
                    },
                )
            )
        shared_candidates.sort(key=lambda entry: (-entry[0], entry[1]))
        shared = [entry[2] for entry in shared_candidates[:15]]

        clamped_sim = max(0.0, min(1.0, comp.similarity))
        angle_degrees = round(math.degrees(math.acos(clamped_sim)), 2)

        comparisons.append(
            {
                "doc_a_index": comp.doc_a_index,
                "doc_b_index": comp.doc_b_index,
                "doc_a_name": payload.documents[comp.doc_a_index].name,
                "doc_b_name": payload.documents[comp.doc_b_index].name,
                "similarity": round(clamped_sim, 6),
                "percentage": round(comp.assessment.percentage, 2),
                "angle_degrees": angle_degrees,
                "level": comp.assessment.level,
                "description": comp.assessment.description,
                "shared_terms": shared,
            }
        )

    documents_summary = [
        {
            "index": idx,
            "name": doc.name,
            "unique_terms": len(full_tfidf_dicts[idx]),
            "top_terms": [
                {"term": term, "weight": round(weight, 4)}
                for term, weight in sorted(
                    full_tfidf_dicts[idx].items(),
                    key=lambda item: (-item[1], item[0]),
                )[:8]
            ],
        }
        for idx, doc in enumerate(payload.documents)
    ]

    return {
        "language": payload.language,
        "smooth_idf": payload.smooth_idf,
        "vocabulary_size": len(report.vocabulary),
        "documents": documents_summary,
        "comparisons": comparisons,
    }


@app.get("/api/tsp/presets", response_model=TSPPresetsResponse)
def tsp_presets() -> dict[str, Any]:
    return {"presets": get_presets()}


@app.post("/api/tsp/parse-csv", response_model=TSPCsvParseResponse)
def tsp_parse_csv(payload: TSPCsvParseRequest) -> dict[str, Any]:
    try:
        cities = parse_cities_csv(payload.csv_text)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    return {"cities": [asdict(city) for city in cities]}


@app.post("/api/tsp/solve", response_model=TSPSolveResponse)
def tsp_solve(payload: TSPSolveRequest) -> dict[str, Any]:
    cities = [City(id=c.id, label=c.label, x=c.x, y=c.y) for c in payload.cities]
    config = GAConfig(
        population_size=payload.population_size,
        generations=payload.generations,
        mutation_rate=payload.mutation_rate,
        fitness_method=payload.fitness_method,
        selection_method=payload.selection_method,
        replacement_method=payload.replacement_method,
        tournament_k=payload.tournament_k,
        scaling_multiplier=payload.scaling_multiplier,
        seed=payload.seed,
    )
    try:
        result = solve_tsp(cities, config)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    return {
        "cities": [asdict(c) for c in result.cities],
        "initial_route": result.initial_route,
        "best_route": result.best_route,
        "initial_distance": result.initial_distance,
        "best_distance": result.best_distance,
        "best_generation": result.best_generation,
        "improvement_pct": result.improvement_pct,
        "elapsed_ms": result.elapsed_ms,
        "total_generations": result.total_generations,
        "config": asdict(config),
        "history": [asdict(frame) for frame in result.history],
    }
