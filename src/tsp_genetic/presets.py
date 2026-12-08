"""Benchmark TSP city datasets (including original IFSP SPOINOC CSVs) and CSV parser."""

from __future__ import annotations

import csv
import io
import math
from typing import Any

from .models import City

EXEMPLO_1_CITIES: list[City] = [
    City(1, "C1", 1.0, 1.0),
    City(2, "C2", 1.0, 5.0),
    City(3, "C3", 2.0, 6.0),
    City(4, "C4", 2.0, 8.0),
    City(5, "C5", 2.0, 9.0),
    City(6, "C6", 3.0, 5.0),
    City(7, "C7", 4.0, 7.0),
    City(8, "C8", 5.0, 7.0),
    City(9, "C9", 3.0, 6.0),
    City(10, "C10", 2.0, 4.0),
]

EXEMPLO_2_CITIES: list[City] = [
    City(1, "C1", 1.0, 5.0),
    City(2, "C2", 1.0, 6.0),
    City(3, "C3", 1.25, 7.0),
    City(4, "C4", 1.6, 7.0),
    City(5, "C5", 2.0, 7.0),
    City(6, "C6", 2.5, 6.0),
    City(7, "C7", 2.5, 5.0),
    City(8, "C8", 2.25, 7.0),
    City(9, "C9", 1.5, 4.0),
    City(10, "C10", 2.0, 4.0),
]


def _build_circle_cities(count: int = 16, radius: float = 40.0) -> list[City]:
    cities: list[City] = []
    for idx in range(count):
        angle = (2.0 * math.pi * idx) / count
        x = round(50.0 + radius * math.cos(angle), 2)
        y = round(50.0 + radius * math.sin(angle), 2)
        cities.append(City(idx + 1, f"C{idx + 1}", x, y))
    return cities


CLUSTER_18_CITIES: list[City] = [
    City(1, "C1", 12.0, 18.0),
    City(2, "C2", 16.0, 24.0),
    City(3, "C3", 22.0, 15.0),
    City(4, "C4", 18.0, 10.0),
    City(5, "C5", 10.0, 12.0),
    City(6, "C6", 25.0, 28.0),
    City(7, "C7", 48.0, 78.0),
    City(8, "C8", 54.0, 84.0),
    City(9, "C9", 60.0, 74.0),
    City(10, "C10", 52.0, 68.0),
    City(11, "C11", 44.0, 72.0),
    City(12, "C12", 64.0, 82.0),
    City(13, "C13", 82.0, 26.0),
    City(14, "C14", 88.0, 32.0),
    City(15, "C15", 92.0, 18.0),
    City(16, "C16", 84.0, 12.0),
    City(17, "C17", 76.0, 20.0),
    City(18, "C18", 78.0, 34.0),
]


def get_presets() -> list[dict[str, Any]]:
    """Return curated benchmark instances for the interactive TSP visualizer."""
    circle_cities = _build_circle_cities(16)
    return [
        {
            "id": "exemplo1",
            "name": "Exemplo 1 · IFSP (10 cidades)",
            "description": "Instância oficial da disciplina Introdução à Otimização Combinatória (exemplo1.csv).",
            "cities": [
                {"id": c.id, "label": c.label, "x": c.x, "y": c.y}
                for c in EXEMPLO_1_CITIES
            ],
        },
        {
            "id": "exemplo2",
            "name": "Exemplo 2 · IFSP (10 cidades)",
            "description": "Instância oficial com coordenadas decimais agrupadas (exemplo2.csv).",
            "cities": [
                {"id": c.id, "label": c.label, "x": c.x, "y": c.y}
                for c in EXEMPLO_2_CITIES
            ],
        },
        {
            "id": "circle_16",
            "name": "Círculo Geométrico (16 cidades)",
            "description": "Benchmark com ótimo global conhecido (perímetro circular perfeito) para validar convergência.",
            "cities": [
                {"id": c.id, "label": c.label, "x": c.x, "y": c.y}
                for c in circle_cities
            ],
        },
        {
            "id": "clusters_18",
            "name": "3 Clusters Logísticos (18 cidades)",
            "description": "Cenário de roteirização com 3 polos regionais para testar escape de ótimos locais.",
            "cities": [
                {"id": c.id, "label": c.label, "x": c.x, "y": c.y}
                for c in CLUSTER_18_CITIES
            ],
        },
    ]


def parse_cities_csv(csv_text: str) -> list[City]:
    """Parse city coordinates from CSV text (supports columns cidade,x,y and comma decimals)."""
    reader = csv.DictReader(io.StringIO(csv_text.strip()))
    if not reader.fieldnames:
        raise ValueError("CSV vazio ou sem cabeçalho (esperado: cidade,x,y).")

    normalized_fields = {f.strip().lower(): f for f in reader.fieldnames}
    if "x" not in normalized_fields or "y" not in normalized_fields:
        raise ValueError("CSV deve conter as colunas 'x' e 'y' (opcionalmente 'cidade').")

    x_col = normalized_fields["x"]
    y_col = normalized_fields["y"]
    city_col = normalized_fields.get("cidade") or normalized_fields.get("city") or normalized_fields.get("id")

    cities: list[City] = []
    for idx, row in enumerate(reader, start=1):
        raw_x = str(row[x_col]).strip().replace(",", ".")
        raw_y = str(row[y_col]).strip().replace(",", ".")
        raw_id = str(row[city_col]).strip() if city_col and row.get(city_col) else str(idx)
        label = raw_id if raw_id.upper().startswith("C") else f"C{raw_id}"
        cities.append(City(id=idx, label=label, x=float(raw_x), y=float(raw_y)))

    if len(cities) < 3:
        raise ValueError("O arquivo CSV precisa conter ao menos 3 cidades.")
    return cities
