<div align="center">

# AlgoLab — TF-IDF Plagiarism Detector & TSP Genetic Algorithm Studio

**Interactive full-stack web laboratory (FastAPI + React 18 + Vite + Tailwind CSS) combining a from-scratch TF-IDF Vector Space Model plagiarism detector and an animated Genetic Algorithm visualizer for the Traveling Salesman Problem (TSP).**

[![CI](https://img.shields.io/github/actions/workflow/status/Elton1466/applied-algorithms-web-lab/ci.yml?style=flat-square&label=CI)](https://github.com/Elton1466/applied-algorithms-web-lab/actions)
[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)](https://frontend-fs31.vercel.app)
[![Python 3.11+](https://img.shields.io/badge/Python-3.11%2B-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-OpenAPI-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React 18](https://img.shields.io/badge/React-18_%2B_Tailwind-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

*Leia em Português: [README.pt-BR.md](README.pt-BR.md)*

</div>

---

## 1. Project Overview

**AlgoLab** brings together two pure-Python algorithmic engines developed during the B.Sc. in Information Systems at **IFSP — Campus São Paulo** inside a single bilingual (`EN / PT`) interactive web application engineered for **Vercel Serverless** and **Docker Compose** deployment:

1. **TF-IDF & Cosine Similarity Plagiarism Detector:** Pure-Python Vector Space Model with Unicode NFKD accent folding, cached Portuguese/English stopword filtering, smooth or classic IDF, manual dot product, L2 Euclidean norm, vector angle ($\theta^\circ$), shared term highlights, risk tiers (`NONE` → `HIGH`), and an installable CLI (`plagiarism-detector`).
2. **Genetic Algorithm TSP Optimizer (Visual Studio):** Pure-Python evolutionary solver for the Traveling Salesman Problem featuring an interactive 2D SVG map (click to add/remove cities, upload `cidade,x,y` CSV, load IFSP benchmark instances), keyframed generation playback with Gen-0 route overlay, synchronized dual-series convergence chart (`f_min` vs. `f_mean`), CSV export, and all three combinatorial optimization enhancements from **SPOINOC**:
   - **Fitness Conversion:** Window Translation $F_i = (C_{\max} - C_i) + \varepsilon$ vs. Linear Scaling $F'_i = \max(a \cdot F_i + b,\ \varepsilon)$
   - **Parent Selection:** Roulette Wheel vs. $K$-Way Tournament ($K = 3$)
   - **Population Replacement:** Elitist ($2N \to N$) vs. Generational (replacing parents)

---

## 2. Problem Statement

Standard ML and optimization libraries hide the underlying linear algebra and evolutionary mechanics behind black-box APIs and heavy compiled binaries. AlgoLab implements both pipelines explicitly in pure Python—enabling sub-second serverless cold starts while letting users inspect TF-IDF weights, vector angles, selection pressure, fitness scaling, and elitist convergence interactively in the browser.

---

## 3. Key Features

- **From-Scratch Linear Algebra NLP Engine:** Manual TF-IDF vectorization, cached stopwords (optional NLTK with built-in offline fallback), strict dimension checking on `dot_product`, and single-pass API analysis.
- **Hardened Evolutionary TSP Engine:** Finite-coordinate validation (`allow_inf_nan=False`), serverless evaluation budget protection (`population_size * generations <= 150,000`), exact `max_keyframes` downsampling, and deterministic seed reproducibility.
- **Typed FastAPI OpenAPI Backend:** Explicit Pydantic request and response models for all endpoints, Swagger UI at `/docs`, and Vercel Serverless ASGI export (`api/index.py`).
- **Modular Bilingual React SPA (`EN / PT`):** Instant English/Portuguese language switcher, dark/light theme, structured FastAPI `422` error formatting, `AbortController` fetch timeouts, and modular SVG visualization components (`TspRouteCanvas`, `TspPlaybackBar`, `TspConvergenceChart`, `TspControlsPanel`).
- **Production-Ready Delivery:** Non-root backend and unprivileged Nginx frontend containers with HTTP security headers, plus a 3-job GitHub Actions CI pipeline (Ruff, Mypy, Pytest coverage gate `>= 85%`, ESLint, Node tests, Vite build, and Docker runtime health check).

---

## 4. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Algorithmic Core** | Pure Python 3.11+ (`math`, `unicodedata`, `random`, `dataclasses`, `csv`, optional `nltk`) |
| **Backend API & CLI** | `FastAPI`, `Pydantic v2`, `Uvicorn`, `argparse` (`plagiarism-detector` CLI) |
| **Frontend SPA** | `React 18`, `Vite`, `Tailwind CSS 3`, `lucide-react`, custom interactive SVG |
| **Quality & DevOps** | `pytest`, `pytest-cov`, `ruff`, `mypy`, `ESLint`, `node:test`, Docker / Compose, `nginx-unprivileged`, Vercel, GitHub Actions |

---

## 5. Architecture

```mermaid
flowchart LR
    UI["React 18 + Vite + Tailwind SPA\n(Bilingual EN/PT · Plagiarism Lab · Modular TSP Studio)"] -->|"/api/plagiarism/*\n/api/tsp/*"| API["FastAPI OpenAPI Backend\n(api/index.py -> src/web_api/app.py)"]
    API --> TFIDF["src/plagiarism_detector/\n(Manual TF-IDF + Cosine L2 + Presets)"]
    API --> TSP["src/tsp_genetic/\n(GA Engine + CSV Parser + Presets)"]
    CLI["plagiarism-detector CLI"] --> TFIDF
```

### API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service version & loaded modules health check |
| `GET` | `/api/plagiarism/presets` | Curated English & Portuguese plagiarism benchmark presets |
| `POST` | `/api/plagiarism/analyze` | Pairwise TF-IDF cosine similarity, angle $\theta$, shared terms & top weights |
| `GET` | `/api/tsp/presets` | IFSP `exemplo1.csv`, `exemplo2.csv`, 16-city circle & 18-city cluster benchmarks |
| `POST` | `/api/tsp/parse-csv` | Parses and validates finite `cidade,x,y` CSV city coordinates (up to 60 cities) |
| `POST` | `/api/tsp/solve` | Runs the Genetic Algorithm and returns keyframed evolution history & optimal tour |

---

## 6. Project Structure

```text
applied-algorithms-web-lab/
├── .github/workflows/ci.yml                  # Ruff, Mypy, Pytest (>=85% cov), ESLint, Vite & Docker runtime CI
├── api/index.py                              # Vercel Serverless ASGI entrypoint
├── docs/academic_report_pt.pdf               # Original SPOMVAL academic report (IFSP)
├── examples/                                 # Sample .txt documents & IFSP TSP CSVs (exemplo1/exemplo2)
├── frontend/
│   ├── Dockerfile                            # Multi-stage Node 22 + nginx-unprivileged:1.27-alpine
│   ├── nginx.conf                            # Reverse proxy + HTTP security headers (port 8080)
│   ├── eslint.config.js                      # Flat ESLint configuration for React & Node tests
│   ├── src/
│   │   ├── App.jsx                           # Tab routing (?tab=), theme & EN/PT state
│   │   ├── i18n/translations.js              # Bilingual EN/PT dictionary & safe localStorage helpers
│   │   ├── services/api.js                   # Timeout-guarded fetch client & 422 error formatter
│   │   ├── utils/tspHelpers.js               # SVG coordinate projection & evolution CSV builder
│   │   └── components/
│   │       ├── Navbar.jsx                    # Navigation, API status, EN/PT switcher & theme toggle
│   │       ├── PlagiarismLab.jsx             # TF-IDF workbench, gauges & shared term weights
│   │       ├── TspVisualizerLab.jsx          # TSP studio orchestrator
│   │       └── tsp/                          # TspRouteCanvas, TspPlaybackBar, TspConvergenceChart, TspControlsPanel
│   └── tests/                                # Node unit tests (`tspHelpers.test.js`, `api.test.js`)
├── src/
│   ├── plagiarism_detector/                  # preprocessing, vectorizer, similarity, presets, cli
│   ├── tsp_genetic/                          # models, engine, presets (CSV parser)
│   └── web_api/app.py                        # Typed FastAPI application & CORS configuration
├── tests/                                    # Pytest unit & FastAPI integration suite
├── Dockerfile                                # Non-root Python 3.12 backend image
├── docker-compose.yml                        # Full-stack local orchestration (5173 -> 8080, 8000)
├── pyproject.toml                            # Package metadata, Ruff & Mypy configuration
├── vercel.json                               # Vercel full-stack routing & build rules
├── README.md
└── README.pt-BR.md
```

---

## 7. Installation

### Option 1 — Docker Compose (Fastest)

```bash
git clone https://github.com/Elton1466/applied-algorithms-web-lab.git
cd applied-algorithms-web-lab
docker compose up --build
```

- **Web App:** `http://localhost:5173`
- **Interactive OpenAPI Docs (Swagger):** `http://localhost:8000/docs`

### Option 2 — Local Development

```bash
# 1. Backend API & CLI
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
uvicorn api.index:app --reload --port 8000

# 2. Frontend SPA (second terminal)
cd frontend
npm ci
npm run dev
```

---

## 8. Usage

- **Live Web App:** Open [https://frontend-fs31.vercel.app](https://frontend-fs31.vercel.app) (toggle `EN / PT` or dark/light theme in the top navigation bar).
- **Standalone Plagiarism CLI:**

```bash
plagiarism-detector --demo
plagiarism-detector --files examples/doc_original.txt examples/doc_paraphrased.txt examples/doc_unrelated.txt --lang english --json
```

- **Deploying to Vercel:** Import the repository directly into Vercel with the default root directory; [`vercel.json`](vercel.json) builds `api/index.py` via `@vercel/python` and `frontend/` via `@vercel/static-build` with no database or required environment variables.

---

## 9. Examples

### CLI JSON Output (`examples/doc_*.txt`)

```json
{
  "language": "english",
  "vocabulary_size": 53,
  "comparisons": [
    {
      "reference": "doc_original.txt",
      "target": "doc_paraphrased.txt",
      "similarity_percent": 63.89,
      "level": "SUBSTANTIAL",
      "description": "Substantial similarity; elevated risk of paraphrased or copied content."
    },
    {
      "reference": "doc_original.txt",
      "target": "doc_unrelated.txt",
      "similarity_percent": 0.0,
      "level": "NONE",
      "description": "No meaningful overlap detected; documents appear independent."
    }
  ]
}
```

### API Request (`POST /api/tsp/solve`)

```bash
curl -sS -X POST http://localhost:8000/api/tsp/solve \
  -H "Content-Type: application/json" \
  -d '{
    "cities": [
      {"id": 1, "label": "C1", "x": 1.0, "y": 1.0},
      {"id": 2, "label": "C2", "x": 1.0, "y": 5.0},
      {"id": 3, "label": "C3", "x": 4.0, "y": 7.0},
      {"id": 4, "label": "C4", "x": 5.0, "y": 2.0}
    ],
    "population_size": 40,
    "generations": 80,
    "fitness_method": "escalonamento",
    "selection_method": "torneio",
    "replacement_method": "menos_aptos",
    "seed": 42
  }'
```

---

## 10. Testing

```bash
# Backend static analysis & tests (coverage gate >= 85%)
ruff check api src tests
mypy src api
pytest --cov=src --cov-report=term-missing --cov-fail-under=85

# Frontend lint, unit tests & production build
cd frontend
npm run lint
npm test
npm run build
```

---

## 11. Roadmap

- [ ] Side-by-side TSP run comparison table in the UI (comparing GA operator combinations on the same seed)
- [ ] Standalone CLI subcommand for the TSP Genetic Algorithm module
- [ ] Optional structured request latency logging (`X-Process-Time-Ms`)

---

## 12. Known Limitations

- **Stateless architecture:** No server-side database is used; results live in client memory and can be exported as CSV or JSON.
- **Serverless compute budget:** To prevent timeouts in stateless serverless runtimes, `/api/tsp/solve` caps city count (`<= 60`) and total evaluations (`population_size * generations <= 150,000`).
- **Lexical similarity scope:** TF-IDF measures bag-of-words lexical overlap rather than neural semantic embeddings, so heavily synonymized paraphrases score lower than direct rewordings.
- **Heuristic TSP optimality:** The Genetic Algorithm approximates near-optimal tours rather than guaranteeing exact global optimality.

---

## 13. Author & Academic Context

- **Module 1 — TF-IDF Plagiarism Detector:** Developed for **Vectors, Analytic Geometry & Linear Algebra** (*SPOMVAL*) at **IFSP — Campus São Paulo**, with **Elton Lima Araujo** ([@Elton1466](https://github.com/Elton1466)), **João Gustavo dos Santos** ([@joaogust](https://github.com/joaogust)), and **Andrey Gustavo Segantin dos Santos** ([@AndreyGustavo267](https://github.com/AndreyGustavo267)). Upstream repo: [joaogust/SPOMVAL_Detector-de-Plagios](https://github.com/joaogust/SPOMVAL_Detector-de-Plagios) · Report: [docs/academic_report_pt.pdf](docs/academic_report_pt.pdf).
- **Module 2 — Genetic Algorithm TSP Solver:** Developed for **Introduction to Combinatorial Optimization** (*SPOINOC*) at **IFSP — Campus São Paulo**, with **Elton Lima Araujo** ([@Elton1466](https://github.com/Elton1466)) and **Renan Moreira Barbosa Neto**. Original datasets preserved in [examples/tsp/](examples/tsp/).

**AI Assistance Note:** AI coding tools were used as a development assistant during pure-Python refactoring, FastAPI/React implementation, automated testing, CI/CD setup, and bilingual documentation. All mathematical formulations, code reviews, and validations were conducted and verified by the author.

Licensed under the [MIT License](LICENSE). · **Maintainer:** Elton Lima Araujo · [Portfolio](https://portfolio-elton-araujo.vercel.app/) · [GitHub](https://github.com/Elton1466) · [LinkedIn](https://www.linkedin.com/in/elton-lima-araujo/)
