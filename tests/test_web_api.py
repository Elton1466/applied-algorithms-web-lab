"""Integration tests for the unified AlgoLab FastAPI & Vercel ASGI entrypoint."""

import importlib

from fastapi.testclient import TestClient

from web_api.app import app


def test_health_and_root_endpoints() -> None:
    client = TestClient(app)

    root_res = client.get("/api")
    assert root_res.status_code == 200
    assert root_res.json()["status"] == "online"
    assert root_res.json()["version"] == "2.1.0"

    health_res = client.get("/api/health")
    assert health_res.status_code == 200
    body = health_res.json()
    assert body["status"] == "ok"
    assert "tfidf-plagiarism-detector" in body["modules"]
    assert "tsp-genetic-optimizer" in body["modules"]


def test_plagiarism_presets_analyze_and_error_validation() -> None:
    client = TestClient(app)

    presets_res = client.get("/api/plagiarism/presets")
    assert presets_res.status_code == 200
    presets = presets_res.json()["presets"]
    assert len(presets) >= 2

    sample = presets[0]
    analyze_res = client.post(
        "/api/plagiarism/analyze",
        json={
            "documents": sample["documents"],
            "language": sample["language"],
            "smooth_idf": True,
            "top_k": 10,
        },
    )
    assert analyze_res.status_code == 200
    data = analyze_res.json()
    assert data["vocabulary_size"] > 5
    assert len(data["comparisons"]) == 2
    assert data["comparisons"][0]["percentage"] > data["comparisons"][1]["percentage"]
    assert len(data["comparisons"][0]["shared_terms"]) > 0

    # Whitespace-only document text must return HTTP 422
    bad_res = client.post(
        "/api/plagiarism/analyze",
        json={
            "documents": [
                {"name": "Doc 1", "text": "   "},
                {"name": "Doc 2", "text": "valid content here"},
            ],
            "language": "english",
        },
    )
    assert bad_res.status_code == 422


def test_tsp_presets_csv_solve_and_error_guards() -> None:
    client = TestClient(app)

    presets_res = client.get("/api/tsp/presets")
    assert presets_res.status_code == 200
    presets = presets_res.json()["presets"]
    assert any(p["id"] == "exemplo1" for p in presets)
    assert any(p["id"] == "exemplo2" for p in presets)

    csv_res = client.post(
        "/api/tsp/parse-csv",
        json={"csv_text": "cidade,x,y\n1,1,1\n2,1,5\n3,4,7\n4,5,2\n"},
    )
    assert csv_res.status_code == 200
    assert len(csv_res.json()["cities"]) == 4

    # Non-finite CSV coordinate must return HTTP 400 (never HTTP 500)
    nan_csv_res = client.post(
        "/api/tsp/parse-csv",
        json={"csv_text": "cidade,x,y\n1,nan,1\n2,1,5\n3,4,7\n"},
    )
    assert nan_csv_res.status_code == 400

    solve_res = client.post(
        "/api/tsp/solve",
        json={
            "cities": presets[0]["cities"],
            "population_size": 40,
            "generations": 80,
            "mutation_rate": 0.1,
            "fitness_method": "escalonamento",
            "selection_method": "torneio",
            "replacement_method": "menos_aptos",
            "scaling_multiplier": 1.6,
            "seed": 42,
        },
    )
    assert solve_res.status_code == 200
    body = solve_res.json()
    assert len(body["best_route"]) == 10
    assert body["best_distance"] <= body["initial_distance"]
    assert len(body["history"]) >= 2

    # Compute budget exceeding 150,000 must return HTTP 422
    over_budget_res = client.post(
        "/api/tsp/solve",
        json={
            "cities": presets[0]["cities"],
            "population_size": 300,
            "generations": 1500,
        },
    )
    assert over_budget_res.status_code == 422

    # Duplicate city IDs must return HTTP 422
    dup_id_res = client.post(
        "/api/tsp/solve",
        json={
            "cities": [
                {"id": 1, "label": "C1", "x": 1.0, "y": 1.0},
                {"id": 1, "label": "C2", "x": 2.0, "y": 2.0},
                {"id": 3, "label": "C3", "x": 3.0, "y": 3.0},
            ],
        },
    )
    assert dup_id_res.status_code == 422


def test_vercel_api_index_exports_fastapi_app() -> None:
    api_index = importlib.import_module("api.index")
    client = TestClient(api_index.app)
    res = client.get("/api/health")
    assert res.status_code == 200
