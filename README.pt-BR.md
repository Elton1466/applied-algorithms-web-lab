<div align="center">

# AlgoLab — Detector de Plágio TF-IDF & Visualizador TSP (Algoritmo Genético)

**Laboratório web interativo full-stack (FastAPI + React 18 + Vite + Tailwind CSS) que unifica um detector de plágio via Modelo de Espaço Vetorial TF-IDF implementado do zero e um visualizador evolutivo para o Problema do Caixeiro Viajante (TSP).**

[![CI](https://img.shields.io/github/actions/workflow/status/Elton1466/applied-algorithms-web-lab/ci.yml?style=flat-square&label=CI)](https://github.com/Elton1466/applied-algorithms-web-lab/actions)
[![Demo Online](https://img.shields.io/badge/Demo_Online-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)](https://frontend-fs31.vercel.app)
[![Python 3.11+](https://img.shields.io/badge/Python-3.11%2B-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-OpenAPI-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React 18](https://img.shields.io/badge/React-18_%2B_Tailwind-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Licença: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

*Read in English: [README.md](README.md)*

</div>

---

## 1. Visão Geral

O **AlgoLab** unifica dois motores algorítmicos implementados em Python puro durante o Bacharelado em Sistemas de Informação no **IFSP — Campus São Paulo** em uma única aplicação web bilíngue (`EN / PT`) pronta para **Vercel Serverless** e **Docker Compose**:

1. **Detector de Plágio (TF-IDF & Similaridade de Cossenos):** Modelo de Espaço Vetorial em Python puro com remoção de acentos (Unicode NFKD), stopwords em cache (Português/Inglês), IDF suavizado ou clássico, produto escalar manual, norma Euclidiana L2, ângulo entre vetores ($\theta^\circ$), termos compartilhados destacados, classificação de risco (`NONE` → `HIGH`) e CLI instalável (`plagiarism-detector`).
2. **Otimizador TSP com Algoritmo Genético:** Motor evolutivo em Python puro com mapa 2D interativo em SVG (clique para adicionar/remover cidades, importe CSV `cidade,x,y` ou carregue os benchmarks do IFSP), animação geração a geração com comparativo da rota inicial (Gen 0), gráfico de convergência sincronizado (`f_min` vs. `f_méd`), exportação CSV e as 3 melhorias combinatórias da disciplina **SPOINOC**:
   - **Conversão de Aptidão:** Translação (Janela) vs. Escalonamento Linear
   - **Seleção de Pais:** Roda da Roleta vs. Torneio ($K = 3$)
   - **Substituição Populacional:** Elitista ($2N \to N$) vs. Geracional (substituição dos pais)

---

## 2. Principais Funcionalidades

- **Motor NLP em Álgebra Linear Pura:** Cálculo manual de TF-IDF em passagem única na API, stopwords em cache com fallback offline e validação rigorosa de dimensões em `dot_product`.
- **Motor Evolutivo TSP Endurecido:** Validação de coordenadas finitas (`allow_inf_nan=False`), teto de orçamento computacional serverless (`população × gerações <= 150.000`), amostragem exata de quadros (`max_keyframes`) e reprodutibilidade por seed.
- **API FastAPI Tipada (OpenAPI):** Schemas Pydantic de entrada e resposta para todas as rotas, documentação interativa em `/docs` e entrypoint serverless em `api/index.py`.
- **SPA React Modular e Bilíngue (`EN / PT`):** Alternador instantâneo Inglês/Português, tema claro/escuro, formatação legível de erros `422` do FastAPI, timeouts via `AbortController` e subcomponentes SVG dedicados (`TspRouteCanvas`, `TspPlaybackBar`, `TspConvergenceChart`, `TspControlsPanel`).
- **Entrega Segura e Verificada:** Containers non-root (Python + `nginx-unprivileged` com headers de segurança HTTP) e CI com 3 jobs no GitHub Actions (`Ruff`, `Mypy`, `Pytest` com cobertura `>= 85%`, `ESLint`, testes Node, build Vite e teste de runtime Docker).

---

## 3. Instalação e Execução

### Opção 1 — Docker Compose

```bash
git clone https://github.com/Elton1466/applied-algorithms-web-lab.git
cd applied-algorithms-web-lab
docker compose up --build
```

- **Aplicação Web:** `http://localhost:5173`
- **Swagger / OpenAPI:** `http://localhost:8000/docs`

### Opção 2 — Desenvolvimento Local

```bash
# 1. Backend FastAPI e CLI
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
uvicorn api.index:app --reload --port 8000

# 2. Frontend React/Vite (segundo terminal)
cd frontend
npm ci
npm run dev
```

### CLI Standalone do Detector de Plágio

```bash
plagiarism-detector --demo
plagiarism-detector --files examples/doc_original.txt examples/doc_paraphrased.txt examples/doc_unrelated.txt --lang english --json
```

---

## 4. Testes e Qualidade

```bash
# Backend (gate de cobertura >= 85%)
ruff check api src tests
mypy src api
pytest --cov=src --cov-report=term-missing --cov-fail-under=85

# Frontend
cd frontend
npm run lint
npm test
npm run build
```

---

## 5. Limitações Conhecidas

- **Arquitetura stateless:** Não há banco de dados externo; os resultados ficam na sessão do navegador e podem ser exportados em CSV/JSON.
- **Orçamento computacional serverless:** Para evitar timeouts em funções serverless, `/api/tsp/solve` limita a instância a até 60 cidades e 150.000 avaliações totais (`população × gerações`).
- **Escopo lexical (TF-IDF):** Mede sobreposição de vocabulário (*bag-of-words*), não embeddings semânticos neurais; paráfrases com troca extensiva de sinônimos obtêm pontuação menor.
- **Natureza heurística (TSP):** O Algoritmo Genético busca rotas quase ótimas sem garantia matemática de ótimo global exato.

---

## 6. Autoria e Contexto Acadêmico

- **Módulo 1 — Detector de Plágio TF-IDF (SPOMVAL — IFSP):** Elton Lima Araujo ([@Elton1466](https://github.com/Elton1466)), João Gustavo dos Santos ([@joaogust](https://github.com/joaogust)) e Andrey Gustavo Segantin dos Santos ([@AndreyGustavo267](https://github.com/AndreyGustavo267)). Relatório: [docs/academic_report_pt.pdf](docs/academic_report_pt.pdf).
- **Módulo 2 — Algoritmo Genético TSP (SPOINOC — IFSP):** Elton Lima Araujo ([@Elton1466](https://github.com/Elton1466)) e Renan Moreira Barbosa Neto. Datasets originais em [examples/tsp/](examples/tsp/).

**Nota sobre Uso de IA:** Ferramentas de IA foram utilizadas como apoio na refatoração em Python puro, implementação da API FastAPI e interface React/SVG, testes automatizados, CI/CD e documentação bilíngue, com revisão e validação integral pelo autor.

Licenciado sob a [Licença MIT](LICENSE). · **Mantenedor:** Elton Lima Araujo · [Portfólio](https://portfolio-elton-araujo.vercel.app/) · [GitHub](https://github.com/Elton1466) · [LinkedIn](https://www.linkedin.com/in/elton-lima-araujo/)
