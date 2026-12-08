import json
import math

from plagiarism_detector.cli import DEMO_DOCUMENTS, main
from plagiarism_detector.preprocessing import normalize_text, tokenize
from plagiarism_detector.vectorizer import analyze_documents, build_tfidf_vectors


def test_normalize_and_tokenize_strips_accents_and_stopwords():
    assert normalize_text("Coração & Ação!") == "coracao & acao!"
    tokens_pt = tokenize("O coração é um órgão vital para a saúde.", language="portuguese")
    assert "coracao" in tokens_pt
    assert "orgao" in tokens_pt
    assert "para" not in tokens_pt

    tokens_en = tokenize("The quick brown fox jumps over the lazy dog.", language="english")
    assert "the" not in tokens_en
    assert "quick" in tokens_en


def test_identical_documents_yield_unit_cosine_similarity():
    text = "Vector space models represent text documents as numerical TF-IDF vectors."
    report = analyze_documents([text, text], language="english")
    assert len(report.comparisons) == 1
    assert math.isclose(report.comparisons[0].similarity, 1.0, rel_tol=1e-9)
    assert report.comparisons[0].assessment.level == "HIGH"


def test_orthogonal_documents_yield_zero_similarity():
    doc_a = "quantum mechanics photons electrons wavefunctions"
    doc_b = "medieval architecture cathedrals stonework masonry"
    report = analyze_documents([doc_a, doc_b], language="english")
    assert report.comparisons[0].similarity == 0.0
    assert report.comparisons[0].assessment.level == "NONE"


def test_demo_corpus_ranks_paraphrase_far_above_unrelated():
    report = analyze_documents(DEMO_DOCUMENTS, language="portuguese")
    paraphrase_sim = report.comparisons[0].similarity
    unrelated_sim = report.comparisons[1].similarity
    assert paraphrase_sim > 0.50
    assert unrelated_sim < 0.15


def test_empty_and_stopword_only_documents_handle_gracefully():
    vocab, _, vectors = build_tfidf_vectors(["a e o de da", ""], language="portuguese")
    assert vocab == []
    assert vectors == [[], []]


def test_cli_demo_json_output(capsys):
    exit_code = main(["--demo", "--json"])
    assert exit_code == 0
    payload = json.loads(capsys.readouterr().out)
    assert payload["language"] == "portuguese"
    assert len(payload["comparisons"]) == 2
    assert payload["comparisons"][0]["similarity_percent"] > payload["comparisons"][1]["similarity_percent"]
