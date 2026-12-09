"""Command-line interface for the TF-IDF Cosine Similarity Plagiarism Detector."""

from __future__ import annotations

import argparse
from collections.abc import Sequence
import json
from pathlib import Path

from .vectorizer import analyze_documents

DEMO_DOCUMENTS = [
    (
        "O coração é um órgão vital para a saúde e a vida. A função principal do coração é bombear "
        "o sangue para todo o corpo. O bombeamento contínuo do coração garante que o oxigênio chegue "
        "a cada célula. Manter a saúde do coração é crucial. Uma boa saúde cardíaca garante uma vida "
        "mais longa. Portanto, cuidar do órgão coração é fundamental para a saúde humana."
    ),
    (
        "O coração é um órgão chave para a saúde e a existência. A tarefa primordial do coração é "
        "impulsionar o sangue por todo o organismo. O impulso constante do coração assegura que o "
        "oxigênio alcance toda célula. Preservar a saúde do coração é essencial. Uma excelente saúde "
        "cardíaca garante uma existência melhor. Assim, zelar pelo órgão coração é necessário para "
        "a saúde geral."
    ),
    (
        "O sol é a fonte principal de energia para as plantas. As plantas utilizam a luz do sol no "
        "processo de fotossíntese. A fotossíntese é o processo onde as plantas convertem luz em "
        "alimento. O sol é indispensável para que o processo da fotossíntese ocorra. Sem o sol, as "
        "plantas não produziriam alimento. Portanto, a energia do sol sustenta a vida das plantas."
    ),
]


def parse_args(argv: Sequence[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        prog="plagiarism-detector",
        description="Detect textual similarity via manual TF-IDF and cosine similarity.",
    )
    parser.add_argument(
        "--files",
        nargs="+",
        type=Path,
        help="Two or more UTF-8 text files to compare (first file is the reference).",
    )
    parser.add_argument(
        "--demo",
        action="store_true",
        help="Run built-in 3-document Portuguese demonstration corpus.",
    )
    parser.add_argument(
        "--lang",
        default="portuguese",
        choices=["portuguese", "english"],
        help="Stopword language (default: portuguese).",
    )
    parser.add_argument(
        "--top-k",
        type=int,
        default=None,
        help="Optional cap on top-K TF-IDF terms kept per document.",
    )
    parser.add_argument(
        "--json",
        action="store_true",
        dest="as_json",
        help="Emit machine-readable JSON output.",
    )
    return parser.parse_args(argv)


def main(argv: Sequence[str] | None = None) -> int:
    args = parse_args(argv)

    if args.files:
        if len(args.files) < 2:
            raise SystemExit("Provide at least two files with --files.")
        documents = [path.read_text(encoding="utf-8") for path in args.files]
        labels = [path.name for path in args.files]
    else:
        documents = list(DEMO_DOCUMENTS)
        labels = ["Reference (Text 1)", "Paraphrased (Text 2)", "Unrelated (Text 3)"]

    report = analyze_documents(documents, language=args.lang, top_k=args.top_k)

    if args.as_json:
        payload = {
            "language": args.lang,
            "vocabulary_size": len(report.vocabulary),
            "top_terms": [
                {"document": label, "terms": terms}
                for label, terms in zip(labels, report.top_terms_per_doc, strict=True)
            ],
            "comparisons": [
                {
                    "reference": labels[c.doc_a_index],
                    "target": labels[c.doc_b_index],
                    "similarity_percent": round(c.assessment.percentage, 2),
                    "level": c.assessment.level,
                    "description": c.assessment.description,
                }
                for c in report.comparisons
            ],
        }
        print(json.dumps(payload, indent=2, ensure_ascii=False))
        return 0

    print("=" * 60)
    print(f"{'TF-IDF COSINE SIMILARITY PLAGIARISM DETECTOR':^60}")
    print("=" * 60)
    for label, terms in zip(labels, report.top_terms_per_doc, strict=True):
        formatted = ", ".join(f"{k} ({v:.2f})" for k, v in terms.items())
        print(f"Top terms [{label}]: {formatted}")

    print("-" * 60)
    for comp in report.comparisons:
        print(f"{labels[comp.doc_a_index]} vs {labels[comp.doc_b_index]}")
        print(f"  Similarity : {comp.assessment.percentage:.2f}% [{comp.assessment.level}]")
        print(f"  Assessment : {comp.assessment.description}")
        print("-" * 60)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
