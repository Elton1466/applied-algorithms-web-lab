"""Benchmark TSP city datasets (including original IFSP SPOINOC CSVs) and safe CSV parser."""

from __future__ import annotations

import csv
import io
import math
from typing import Any

from .models import City

MAX_CSV_CITIES = 60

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
            "name": "IFSP Example 1 (10 cities)",
            "description": "Official Combinatorial Optimization benchmark (exemplo1.csv).",
            "cities": [
                {"id": c.id, "label": c.label, "x": c.x, "y": c.y}
                for c in EXEMPLO_1_CITIES
            ],
        },
        {
            "id": "exemplo2",
            "name": "IFSP Example 2 (10 cities)",
            "description": "Clustered decimal-coordinate benchmark (exemplo2.csv).",
            "cities": [
                {"id": c.id, "label": c.label, "x": c.x, "y": c.y}
                for c in EXEMPLO_2_CITIES
            ],
        },
        {
            "id": "circle_16",
            "name": "Geometric Circle (16 cities)",
            "description": "Known global optimum perimeter benchmark for convergence validation.",
            "cities": [
                {"id": c.id, "label": c.label, "x": c.x, "y": c.y}
                for c in circle_cities
            ],
        },
        {
            "id": "clusters_18",
            "name": "3 Logistics Clusters (18 cities)",
            "description": "Multi-cluster routing scenario testing escape from local optima.",
            "cities": [
                {"id": c.id, "label": c.label, "x": c.x, "y": c.y}
                for c in CLUSTER_18_CITIES
            ],
        },
    ]


def parse_cities_csv(csv_text: str, *, max_cities: int = MAX_CSV_CITIES) -> list[City]:
    """Parse finite city coordinates from CSV text (supports cidade,x,y and comma decimals)."""
    reader = csv.DictReader(io.StringIO(csv_text.strip()))
    if not reader.fieldnames:
        raise ValueError("CSV is empty or missing a header row (expected: cidade,x,y).")

    normalized_fields = {f.strip().lower(): f for f in reader.fieldnames if f is not None}
    if "x" not in normalized_fields or "y" not in normalized_fields:
        raise ValueError("CSV must contain 'x' and 'y' columns (optionally 'cidade' or 'city').")

    x_col = normalized_fields["x"]
    y_col = normalized_fields["y"]
    city_col = normalized_fields.get("cidade") or normalized_fields.get("city") or normalized_fields.get("id")

    cities: list[City] = []
    for row_num, row in enumerate(reader, start=2):
        raw_x_val = row.get(x_col)
        raw_y_val = row.get(y_col)
        if raw_x_val is None or raw_y_val is None:
            raise ValueError(f"Row {row_num} is missing coordinate values.")

        raw_x = str(raw_x_val).strip().replace(",", ".")
        raw_y = str(raw_y_val).strip().replace(",", ".")
        if not raw_x and not raw_y:
            continue

        try:
            x = float(raw_x)
            y = float(raw_y)
        except ValueError as exc:
            raise ValueError(f"Row {row_num} contains non-numeric coordinates: ({raw_x!r}, {raw_y!r}).") from exc

        if not (math.isfinite(x) and math.isfinite(y)):
            raise ValueError(f"Row {row_num} contains non-finite coordinates (NaN/Infinity).")

        idx = len(cities) + 1
        if idx > max_cities:
            raise ValueError(f"CSV exceeds maximum supported limit of {max_cities} cities.")

        raw_id = str(row[city_col]).strip() if city_col and row.get(city_col) else str(idx)
        label = (raw_id if raw_id.upper().startswith("C") else f"C{raw_id}")[:32]
        cities.append(City(id=idx, label=label, x=x, y=y))

    if len(cities) < 3:
        raise ValueError("CSV must contain at least 3 cities.")
    return cities
