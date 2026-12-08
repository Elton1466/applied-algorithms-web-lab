"""FastAPI web API unifying TF-IDF Plagiarism Detection & TSP Genetic Algorithm."""

from __future__ import annotations

from dataclasses import asdict
import math
import os
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from plagiarism_detector.vectorizer import analyze_documents, build_tfidf_vectors
from tsp_genetic import City, GAConfig, get_presets, parse_cities_csv, solve_tsp

app = FastAPI(
    title="AlgoLab API — TF-IDF Plagiarism & TSP Genetic Studio",
    description=(
        "Applied Algorithms & Computational Intelligence API combining a from-scratch "
        "TF-IDF Vector Space Model plagiarism detector and a Genetic Algorithm TSP solver."
    ),
    version="2.0.0",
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
# Plagiarism Schemas & Presets
# ---------------------------------------------------------------------------
class DocumentInput(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    text: str = Field(..., min_length=1, max_length=50000)


class PlagiarismRequest(BaseModel):
    documents: list[DocumentInput] = Field(..., min_length=2, max_length=8)
    language: Literal["portuguese", "english"] = "portuguese"
    top_k: int | None = Field(default=None, ge=1, le=200)
    smooth_idf: bool = True


PLAGIARISM_PRESETS = [
    {
        "id": "pt_academic",
        "name": "Benchmark Acadêmico (Português)",
        "language": "portuguese",
        "documents": [
            {
                "name": "Texto Base (Original)",
                "text": (
                    "O detector de plágio utiliza o modelo de espaço vetorial com ponderação TF-IDF "
                    "e similaridade de cossenos para medir a proximidade semântica entre documentos "
                    "acadêmicos. A remoção de stopwords e a normalização de acentos melhoram a "
                    "precisão matemática da comparação vetorial."
                ),
            },
            {
                "name": "Paráfrase Suspeita",
                "text": (
                    "Um sistema detector de plágio aplica o modelo de espaço vetorial com pesos TF-IDF "
                    "e cálculo de similaridade de cossenos para avaliar a proximidade entre documentos "
                    "acadêmicos, usando normalização de acentos e filtro de stopwords na comparação."
                ),
            },
            {
                "name": "Documento Independente",
                "text": (
                    "A previsão meteorológica para o litoral paulista indica ventos moderados vindos "
                    "do oceano, aumento gradual da nebulosidade ao entardecer e temperaturas amenas "
                    "durante todo o final de semana."
                ),
            },
        ],
    },
    {
        "id": "en_algorithms",
        "name": "Algorithms Benchmark (English)",
        "language": "english",
        "documents": [
            {
                "name": "Reference Paper",
                "text": (
                    "Information retrieval systems represent text documents as weighted vectors using "
                    "term frequency and inverse document frequency. Cosine similarity computes the angle "
                    "between document vectors to estimate lexical overlap independently of document length."
                ),
            },
            {
                "name": "Heavy Overlap Draft",
                "text": (
                    "Modern information retrieval systems encode text documents into weighted vectors "
                    "through term frequency and inverse document frequency, using cosine similarity "
                    "to compute the angle and measure lexical overlap regardless of document length."
                ),
            },
            {
                "name": "Unrelated Essay",
                "text": (
                    "Sourdough bread fermentation relies on wild yeast and lactic acid bacteria working "
                    "slowly at cool ambient temperatures to build gluten strength, aroma, and crisp crust."
                ),
            },
        ],
    },
]


# ---------------------------------------------------------------------------
# TSP Schemas
# ---------------------------------------------------------------------------
class CityInput(BaseModel):
    id: int = Field(..., ge=1)
    label: str = Field(..., min_length=1, max_length=32)
    x: float
    y: float


class TSPSolveRequest(BaseModel):
    cities: list[CityInput] = Field(..., min_length=3, max_length=60)
    population_size: int = Field(default=80, ge=10, le=300)
    generations: int = Field(default=350, ge=10, le=1500)
    mutation_rate: float = Field(default=0.10, ge=0.0, le=1.0)
    fitness_method: Literal["translacao", "escalonamento"] = "translacao"
    selection_method: Literal["roleta", "torneio"] = "torneio"
    replacement_method: Literal["pais", "menos_aptos"] = "menos_aptos"
    tournament_k: int = Field(default=3, ge=2, le=10)
    seed: int | None = None


class TSPCsvParseRequest(BaseModel):
    csv_text: str = Field(..., min_length=5, max_length=50000)


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------
@app.get("/")
@app.get("/api")
def api_root():
    return {
        "status": "online",
        "app": "AlgoLab API — TF-IDF Plagiarism & TSP Genetic Studio",
        "endpoints": {
            "health": "/api/health",
            "plagiarism_presets": "/api/plagiarism/presets",
            "plagiarism_analyze": "/api/plagiarism/analyze",
            "tsp_presets": "/api/tsp/presets",
            "tsp_parse_csv": "/api/tsp/parse-csv",
            "tsp_solve": "/api/tsp/solve",
        },
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "modules": ["tfidf-plagiarism-detector", "tsp-genetic-optimizer"],
    }


@app.get("/api/plagiarism/presets")
def plagiarism_presets():
    return {"presets": PLAGIARISM_PRESETS}


@app.post("/api/plagiarism/analyze")
def plagiarism_analyze(payload: PlagiarismRequest):
    raw_texts = [doc.text for doc in payload.documents]
    report = analyze_documents(
        raw_texts,
        language=payload.language,
        top_k=payload.top_k,
        smooth_idf=payload.smooth_idf,
    )
    _, full_tfidf_dicts, _ = build_tfidf_vectors(
        raw_texts,
        language=payload.language,
        top_k=payload.top_k,
        smooth_idf=payload.smooth_idf,
    )

    base_weights = full_tfidf_dicts[0] if full_tfidf_dicts else {}
    comparisons = []
    for comp in report.comparisons:
        cand_weights = full_tfidf_dicts[comp.doc_b_index]
        shared = sorted(
            (
                {
                    "term": term,
                    "base_weight": round(base_weights[term], 4),
                    "candidate_weight": round(cand_weights[term], 4),
                    "combined_weight": round(base_weights[term] + cand_weights[term], 4),
                }
                for term in base_weights.keys() & cand_weights.keys()
            ),
            key=lambda item: (-item["combined_weight"], item["term"]),
        )[:15]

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


@app.get("/api/tsp/presets")
def tsp_presets():
    return {"presets": get_presets()}


@app.post("/api/tsp/parse-csv")
def tsp_parse_csv(payload: TSPCsvParseRequest):
    try:
        cities = parse_cities_csv(payload.csv_text)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    return {"cities": [asdict(city) for city in cities]}


@app.post("/api/tsp/solve")
def tsp_solve(payload: TSPSolveRequest):
    cities = [City(id=c.id, label=c.label, x=c.x, y=c.y) for c in payload.cities]
    config = GAConfig(
        population_size=payload.population_size,
        generations=payload.generations,
        mutation_rate=payload.mutation_rate,
        fitness_method=payload.fitness_method,
        selection_method=payload.selection_method,
        replacement_method=payload.replacement_method,
        tournament_k=payload.tournament_k,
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
