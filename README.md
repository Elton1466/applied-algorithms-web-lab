<div align="center">

# AlgoLab — TF-IDF Plagiarism Detector & TSP Genetic Algorithm Studio

**Interactive Full-Stack Web Lab built with Python 3.12 (FastAPI) and React 18 (Vite + Tailwind CSS) — combining a from-scratch TF-IDF Vector Space Model plagiarism detector and an animated Genetic Algorithm visualizer for the Traveling Salesman Problem (TSP).**

[🇺🇸 English](#-english) · [🇧🇷 Português](#-português)

[![CI](https://img.shields.io/github/actions/workflow/status/Elton1466/applied-algorithms-web-lab/ci.yml?style=flat-square&label=CI)](https://github.com/Elton1466/applied-algorithms-web-lab/actions)
[![Python 3.12](https://img.shields.io/badge/Python-3.12-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Serverless-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React 18](https://img.shields.io/badge/React-18_%2B_Tailwind-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vercel Ready](https://img.shields.io/badge/Vercel-Ready-000000?style=flat-square&logo=vercel&logoColor=white)](#deploying-to-vercel)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

</div>

---

## 🇺🇸 English

### Overview

**AlgoLab** unifies two from-scratch algorithmic engines developed during the B.Sc. in Information Systems at **IFSP — Campus São Paulo** into a single interactive web application engineered for **Vercel Serverless** deployment (zero heavy ML/numeric binaries, sub-second cold starts):

1. **TF-IDF & Cosine Similarity Plagiarism Detector:** Pure-Python Vector Space Model computing Unicode NFKD accent folding, Portuguese/English stopword removal, smooth TF-IDF weights, manual dot product, L2 Euclidean norm, vector angle $\theta^\circ$, shared term highlights, and risk classification (`NONE` → `HIGH`). Also retains its installable CLI (`plagiarism-detector`).
2. **Genetic Algorithm TSP Optimizer (Visual Studio):** Pure-Python evolutionary solver for the Traveling Salesman Problem featuring an interactive 2D SVG map (click to add/remove cities, upload CSV, or run IFSP benchmark instances), live animated generation playback with Gen-0 route overlay, synchronized dual-series convergence chart (`f_min` vs `f_mean`), CSV export, and all three combinatorial optimization improvements:
   - **Fitness Conversion:** Window Translation $F_i = (C_{\max} - C_i) + \varepsilon$ vs. Linear Scaling $F'_i = a \cdot F_i + b$
   - **Parent Selection:** Roulette Wheel vs. $K$-Way Tournament ($K = 3$)
   - **Population Replacement:** Elitist ($2N \to N$ keeping fittest) vs. Generational (replacing parents)

### Architecture

```mermaid
flowchart LR
    UI["React 18 + Vite + Tailwind SPA\n(Plagiarism Lab · TSP Visual Studio)"] -->|"/api/plagiarism/*\n/api/tsp/*"| API["FastAPI Serverless API\n(api/index.py · Vercel Python)"]
    API --> TFIDF["plagiarism_detector\n(Manual TF-IDF + Cosine L2)"]
    API --> TSP["tsp_genetic\n(GA Engine · Translation/Scaling · Roulette/Tournament · Elitism)"]
    CLI["plagiarism-detector CLI"] --> TFIDF
```

### Mathematical Formulations

#### 1. TF-IDF & Cosine Similarity
$$\text{IDF}(t) = \log_{10}\!\left(\frac{N + 1}{\text{df}(t) + 1}\right) + 1, \qquad \cos(\theta) = \frac{\vec{A} \cdot \vec{B}}{\|\vec{A}\|_2 \, \|\vec{B}\|_2} \in [0, 1]$$

#### 2. Genetic Algorithm Fitness Conversion (TSP Minimization → Maximization)
$$F(i) = (C_{\max} - C(i)) + \varepsilon \qquad \text{(Window Translation)}, \qquad F'(i) = \max(a \cdot F(i) + b,\ \varepsilon) \qquad \text{(Linear Scaling)}$$

### API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service & loaded modules health check |
| `GET` | `/api/plagiarism/presets` | Curated Portuguese & English plagiarism benchmark presets |
| `POST` | `/api/plagiarism/analyze` | Pairwise TF-IDF cosine similarity, angle $\theta$, shared terms & top weights |
| `GET` | `/api/tsp/presets` | IFSP `exemplo1.csv`, `exemplo2.csv`, 16-city circle & 18-city cluster benchmarks |
| `POST` | `/api/tsp/parse-csv` | Parses custom `cidade,x,y` CSV city coordinates |
| `POST` | `/api/tsp/solve` | Runs the Genetic Algorithm and returns keyframed evolution history & optimal tour |

### Getting Started

#### Option 1 — Docker Compose
```bash
git clone https://github.com/Elton1466/applied-algorithms-web-lab.git
cd applied-algorithms-web-lab
docker compose up --build
```
- **Web App:** `http://localhost:5173`
- **API Docs (Swagger):** `http://localhost:8000/docs`

#### Option 2 — Local Development & Tests
```bash
# 1. Backend API + Pytest + Ruff
python3 -m venv .venv && source .venv/bin/activate
pip install -e ".[dev]"
ruff check api src tests && pytest
uvicorn api.index:app --reload --port 8000

# 2. Frontend (second terminal)
cd frontend
npm ci && npm test && npm run dev

# 3. Standalone Plagiarism CLI
plagiarism-detector --demo
```

#### Deploying to Vercel
Import this repository directly into Vercel with the default root directory (uses [`vercel.json`](vercel.json) to deploy `api/index.py` via `@vercel/python` and `frontend/` via `@vercel/static-build`). No external database or environment variables are required.

### Academic Context & Contributors

- **Module 1 — TF-IDF Plagiarism Detector:** Developed for **Vectors, Analytic Geometry & Linear Algebra** (*SPOMVAL*) at **IFSP — Campus São Paulo**, with **Elton Lima Araujo** ([@Elton1466](https://github.com/Elton1466)), **João Gustavo dos Santos** ([@joaogust](https://github.com/joaogust)), and **Andrey Gustavo Segantin dos Santos** ([@AndreyGustavo267](https://github.com/AndreyGustavo267)). Original repo: [joaogust/SPOMVAL_Detector-de-Plagios](https://github.com/joaogust/SPOMVAL_Detector-de-Plagios) · Report: [docs/academic_report_pt.pdf](docs/academic_report_pt.pdf).
- **Module 2 — Genetic Algorithm TSP Solver:** Developed for **Introduction to Combinatorial Optimization** (*SPOINOC*) at **IFSP — Campus São Paulo**, with **Elton Lima Araujo** ([@Elton1466](https://github.com/Elton1466)) and **Renan Moreira Barbosa Neto**. Original CSV datasets preserved in [examples/tsp/](examples/tsp/).

### AI Assistance Note

AI coding tools were used as a development assistant during pure-Python engine refactoring, FastAPI + React/SVG visualization implementation, automated testing, CI/CD setup, and bilingual documentation. All mathematical formulations, code reviews, and validations were conducted and verified by the author.

---

## 🇧🇷 Português

### Visão Geral

O **AlgoLab** unifica dois projetos algorítmicos desenvolvidos do zero no Bacharelado em Sistemas de Informação do **IFSP — Campus São Paulo** em uma única aplicação web interativa pronta para deploy na **Vercel**:

1. **Detector de Plágio (TF-IDF & Similaridade de Cossenos):** Implementação manual do Modelo de Espaço Vetorial com normalização de acentos, remoção de stopwords (PT/EN), ponderação TF-IDF, produto escalar, norma Euclidiana, ângulo entre vetores ($\theta^\circ$), termos compartilhados destacados e classificação de risco (`NONE` → `HIGH`), mantendo também a CLI original (`plagiarism-detector`).
2. **Otimizador TSP com Algoritmo Genético (Visualizador Evolutivo):** Motor evolutivo em Python puro para o Problema do Caixeiro Viajante com mapa 2D interativo em SVG (clique para adicionar/remover cidades, importe CSV ou carregue `exemplo1.csv` / `exemplo2.csv`), animação geração a geração com comparativo da rota inicial (Gen 0), gráfico de convergência sincronizado (`f_min` vs `f_méd`), exportação para CSV e configuração das 3 melhorias da disciplina **SPOINOC**:
   - **Aptidão:** Translação (Janela) vs. Escalonamento Linear
   - **Seleção:** Roda da Roleta vs. Torneio ($K = 3$)
   - **Substituição:** Menos Aptos (Elitista $2N \to N$) vs. Substituição dos Pais (Geracional)

### Deploy na Vercel

Importe o repositório diretamente na Vercel mantendo o diretório raiz padrão (o arquivo [`vercel.json`](vercel.json) publica automaticamente a API FastAPI em `api/index.py` e o frontend React/Vite em `frontend/`). Nenhuma variável de ambiente ou banco externo é obrigatório.

### Créditos Acadêmicos

- **Detector de Plágio (SPOMVAL — IFSP):** Elton Lima Araujo, João Gustavo dos Santos e Andrey Gustavo Segantin dos Santos.
- **Algoritmo Genético TSP (SPOINOC — IFSP):** Elton Lima Araujo e Renan Moreira Barbosa Neto.

### Nota sobre Uso de IA

Ferramentas de IA foram utilizadas como apoio na refatoração em Python puro, criação da API FastAPI, interface visual em React/SVG, testes automatizados, CI/CD e documentação bilíngue, com revisão e validação integral pelo autor.

---

<div align="center">

**Maintainer / Autor:** Elton Lima Araujo · [Portfolio](https://portfolio-elton-araujo.vercel.app/) · [GitHub](https://github.com/Elton1466) · [LinkedIn](https://www.linkedin.com/in/elton-lima-araujo/)

</div>
