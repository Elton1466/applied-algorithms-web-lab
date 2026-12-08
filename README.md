<div align="center">

# TF-IDF & Cosine Similarity Plagiarism Detector

**From-scratch Vector Space Model and manual linear algebra engine in Python implementing TF-IDF term weighting, Euclidean norm, dot product, cosine similarity, and multi-language NLP preprocessing.**

[🇺🇸 English](#-english) · [🇧🇷 Português](#-português)

[![CI](https://img.shields.io/github/actions/workflow/status/Elton1466/tfidf-plagiarism-detector/ci.yml?style=flat-square&label=CI)](https://github.com/Elton1466/tfidf-plagiarism-detector/actions)
[![Python](https://img.shields.io/badge/Python-3.11%2B-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)
[![NLP](https://img.shields.io/badge/NLP-NLTK_%2B_TF--IDF-10B981?style=flat-square)](#mathematical-formulation)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker&logoColor=white)](#getting-started)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

</div>

---

## 🇺🇸 English

### Problem & Solution

- **Problem:** Quantifying textual overlap and detecting paraphrased or copied passages requires translating unstructured natural language into comparable mathematical representations.
- **Solution:** A clean, dependency-minimal Python package that implements the **Vector Space Model** from first principles — without black-box ML vectorizers — combining Unicode normalization, multi-language stopword filtering (Portuguese & English), smooth TF-IDF weighting, manual dot product, L2 norm, and cosine similarity scoring via an installable CLI.

### Mathematical Formulation

Given a corpus of $N$ documents and a term $t$ appearing in $\text{df}(t)$ documents with raw term frequency $\text{tf}(t, d)$ in document $d$:

$$\text{IDF}(t) = \log_{10}\!\left(\frac{N + 1}{\text{df}(t) + 1}\right) + 1$$

$$\text{TF-IDF}(t, d) = \text{tf}(t, d) \times \text{IDF}(t)$$

Each document is represented as a vector $\vec{A}, \vec{B} \in \mathbb{R}^{|V|}$ over the shared vocabulary $V$, and similarity is measured by the cosine of the angle between them:

$$\cos(\theta) = \frac{\vec{A} \cdot \vec{B}}{\|\vec{A}\|_2 \, \|\vec{B}\|_2} = \frac{\sum_{i=1}^{|V|} A_i B_i}{\sqrt{\sum_{i=1}^{|V|} A_i^2}\,\sqrt{\sum_{i=1}^{|V|} B_i^2}} \in [0, 1]$$

### NLP Pipeline

```mermaid
flowchart LR
    Raw[Raw Text / .txt Files] --> Norm[Unicode NFKD Accent Folding & Lowercasing]
    Norm --> Stop[Tokenization & Stopword Removal · EN/PT]
    Stop --> TFIDF[Manual TF-IDF Weight Matrix]
    TFIDF --> Cos[Manual Dot Product & L2 Cosine Similarity]
    Cos --> Risk[Plagiarism Risk Tier · NONE → HIGH]
```

### Getting Started

```bash
git clone https://github.com/Elton1466/tfidf-plagiarism-detector.git
cd tfidf-plagiarism-detector
python3 -m venv .venv && source .venv/bin/activate
pip install -e . pytest ruff
python -m nltk.downloader stopwords

# Run built-in demo corpus (Portuguese)
plagiarism-detector --demo

# Compare custom files (English or Portuguese)
plagiarism-detector --files examples/doc_original.txt examples/doc_paraphrased.txt examples/doc_unrelated.txt --lang english

# Emit JSON output
plagiarism-detector --demo --json

# Run tests & linter
ruff check src tests && pytest
```

#### Running with Docker
```bash
docker build -t tfidf-plagiarism-detector .
docker run --rm tfidf-plagiarism-detector --demo
```

### Academic Context & Contributors

Developed for **Vectors, Analytic Geometry & Linear Algebra** (*Vetores, Geometria Analítica e Álgebra Linear*) in the B.Sc. in Information Systems program at **IFSP — Campus São Paulo**, in collaboration with:

- **Elton Lima Araujo** — [GitHub (@Elton1466)](https://github.com/Elton1466) · [LinkedIn](https://www.linkedin.com/in/elton-lima-araujo/)
- **João Gustavo dos Santos** — [GitHub (@joaogust)](https://github.com/joaogust) · [LinkedIn](https://www.linkedin.com/in/joao-gustavo-dos-santos/)
- **Andrey Gustavo Segantin dos Santos** — [GitHub (@AndreyGustavo267)](https://github.com/AndreyGustavo267) · [LinkedIn](https://linkedin.com/in/andrey-gustavo-s-dos-santos-6691a333a)

*Original academic team repository:* [joaogust/SPOMVAL_Detector-de-Plagios](https://github.com/joaogust/SPOMVAL_Detector-de-Plagios). Academic report archived in [docs/academic_report_pt.pdf](docs/academic_report_pt.pdf).

### AI Assistance Note

AI coding tools were used as a development assistant during package modularization, CLI design, unit test scaffolding, containerization, CI setup, and bilingual documentation. All mathematical formulations, code reviews, and validations were conducted and verified by the author.

### License & Contact

Licensed under the [MIT License](LICENSE).  
**Portfolio Maintainer:** Elton Lima Araujo · [LinkedIn](https://www.linkedin.com/in/elton-lima-araujo/) · [Email](mailto:eltonlimaaraujo@outlook.com) · [Portfolio](https://portfolio-elton-araujo.vercel.app/)

---

## 🇧🇷 Português

### Problema & Solução

- **Problema:** Quantificar similaridade textual e detectar indícios de plágio exige converter textos não estruturados em vetores numéricos comparáveis matematicamente.
- **Solução:** Pacote Python modular que implementa o **Modelo de Espaço Vetorial** do zero — sem bibliotecas de ML de "caixa preta" — reunindo normalização Unicode, remoção de *stopwords* (Português e Inglês), cálculo manual de TF-IDF, produto escalar, norma Euclidiana e similaridade de cossenos com interface CLI e saída JSON.

### Como Executar

```bash
git clone https://github.com/Elton1466/tfidf-plagiarism-detector.git
cd tfidf-plagiarism-detector
python3 -m venv .venv && source .venv/bin/activate
pip install -e . pytest ruff

# Demonstração integrada (Português)
plagiarism-detector --demo

# Comparar arquivos personalizados
plagiarism-detector --files examples/doc_original.txt examples/doc_paraphrased.txt examples/doc_unrelated.txt --lang english

# Executar lint e testes unitários
ruff check src tests && pytest
```

### Contexto Acadêmico & Equipe

Projeto desenvolvido para a disciplina **Vetores, Geometria Analítica e Álgebra Linear** no **IFSP — Campus São Paulo**, em conjunto com:

- **Elton Lima Araujo** — [GitHub (@Elton1466)](https://github.com/Elton1466) · [LinkedIn](https://www.linkedin.com/in/elton-lima-araujo/)
- **João Gustavo dos Santos** — [GitHub (@joaogust)](https://github.com/joaogust) · [LinkedIn](https://www.linkedin.com/in/joao-gustavo-dos-santos/)
- **Andrey Gustavo Segantin dos Santos** — [GitHub (@AndreyGustavo267)](https://github.com/AndreyGustavo267) · [LinkedIn](https://linkedin.com/in/andrey-gustavo-s-dos-santos-6691a333a)

*Repositório acadêmico original da equipe:* [joaogust/SPOMVAL_Detector-de-Plagios](https://github.com/joaogust/SPOMVAL_Detector-de-Plagios). Relatório completo em [docs/academic_report_pt.pdf](docs/academic_report_pt.pdf).

### Nota sobre Uso de IA

Ferramentas de IA foram utilizadas como apoio na modularização do pacote Python, interface CLI, testes unitários, containerização, CI e documentação bilíngue. Todas as formulações matemáticas, revisões e validações foram conduzidas e verificadas pelo autor.

### Licença & Contato

Distribuído sob a licença [MIT](LICENSE).  
**Responsável pelo portfólio:** Elton Lima Araujo · [LinkedIn](https://www.linkedin.com/in/elton-lima-araujo/) · [E-mail](mailto:eltonlimaaraujo@outlook.com) · [Portfólio](https://portfolio-elton-araujo.vercel.app/)

---

<div align="center">

[↑ Back to Top / Voltar ao topo](#tf-idf--cosine-similarity-plagiarism-detector)

</div>
