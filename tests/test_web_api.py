"""Integration tests for the unified AlgoLab FastAPI & Vercel ASGI entrypoint."""

import importlib

from fastapi.testclient import TestClient

from web_api.app import app


def test_health_and_root_endpoints():
    client = TestClient(app)

    root_res = client.get("/api")
    assert root_res.status_code == 200
    assert root_res.json()["status"] == "online"

    health_res = client.get("/api/health")
    assert health_res.status_code == 200
    body = health_res.json()
    assert body["status"] == "ok"
    assert "tfidf-plagiarism-detector" in body["modules"]
    assert "tsp-genetic-optimizer" in body["modules"]


def test_plagiarism_presets_and_analyze_endpoint():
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
        },
    )
    assert analyze_res.status_code == 200
    data = analyze_res.json()
    assert data["vocabulary_size"] > 10
    assert len(data["comparisons"]) == 2
    # Paraphrased doc should score higher than unrelated doc
    assert data["comparisons"][0]["percentage"] > data["comparisons"][1]["percentage"]
    assert len(data["comparisons"][0]["shared_terms"]) > 0


def test_tsp_presets_csv_and_solve_endpoint():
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
    cities = csv_res.json()["cities"]
    assert len(cities) == 4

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
            "seed": 42,
        },
    )
    assert solve_res.status_code == 200
    body = solve_res.json()
    assert len(body["best_route"]) == 10
    assert body["best_distance"] <= body["initial_distance"]
    assert len(body["history"]) >= 2


def test_vercel_api_index_exports_fastapi_app():
    api_index = importlib.import_module("api.index")
    client = TestClient(api_index.app)
    res = client.get("/api/health")
    assert res.status_code == 200
