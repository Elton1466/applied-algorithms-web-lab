"""Curated Portuguese and English plagiarism benchmark presets."""

from __future__ import annotations

from typing import Any

PLAGIARISM_PRESETS: list[dict[str, Any]] = [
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
]
