"""Recherche dans la base de connaissances de la Sandbox CfA depuis l'atelier d'investigation."""

import io
import json
import urllib.error

import pytest

from app.core.config import settings
from app.services import cfa_knowledge
from tests.conftest import API

# Passages tels que renvoyés par la passerelle (sans retours à la ligne).
ARTICLE_CHUNK = {
    "score": 0.7382,
    "content": [
        {
            "type": "text",
            "text": "# Faux : le ministère des Finances du Tchad ne propose pas d'investissements en cryptomonnaie  "
            "Type : vérification des faits publiée par SaoCheck (Tchad) Verdict : Faux Thématique : Économie "
            "Langue : fr Date de publication : 2025-08-07 Adresse : https://saocheck-demo.netlify.app/verifications/"
            "faux-crypto  ## En bref La publication Facebook est fausse.",
        }
    ],
    "filename": "bedrock-kb-document-17EVDRSNZX",
}
SECOND_CHUNK_SAME_ARTICLE = {
    "score": 0.70,
    "content": [{"type": "text", "text": ARTICLE_CHUNK["content"][0]["text"] + " Suite du texte."}],
}
MIDDLE_CHUNK = {
    "score": 0.60,
    "content": [
        {"type": "text", "text": "L'absence de signature confirme le caractère non sérieux. ## Conclusion C'est faux."}
    ],
}
REFERENCE_CHUNK = {
    "score": 0.81,
    "content": [
        {
            "type": "text",
            "text": "## CM-SBBC-013 Affirmation : Le paracétamol P/500 contiendrait un virus. Verdict : Faux "
            "Pays : Cameroun Plateforme : StopBlaBlaCam Source : https://www.stopblablacam.com/",
        }
    ],
}


class Response(io.BytesIO):
    status = 200

    def __enter__(self):
        return self

    def __exit__(self, *args):
        return False


@pytest.fixture
def gateway(monkeypatch):
    calls = []
    state = {"data": [ARTICLE_CHUNK, SECOND_CHUNK_SAME_ARTICLE, REFERENCE_CHUNK, MIDDLE_CHUNK]}

    def fake_urlopen(request, timeout):
        calls.append((request.full_url, dict(request.header_items()), json.loads(request.data)))
        if isinstance(state["data"], Exception):
            raise state["data"]
        return Response(json.dumps({"data": state["data"]}).encode())

    monkeypatch.setattr(settings, "CFA_SANDBOX_KEY", "sk-test")
    monkeypatch.setattr(settings, "CFA_SANDBOX_KB_ID", "KB123")
    monkeypatch.setattr(cfa_knowledge.urllib.request, "urlopen", fake_urlopen)
    cfa_knowledge.clear_cache()
    yield calls, state
    cfa_knowledge.clear_cache()


def test_disabled_without_key(client, analyst_headers, monkeypatch):
    monkeypatch.setattr(settings, "CFA_SANDBOX_KEY", "")
    response = client.post(f"{API}/ai/knowledge", json={"text": "cryptomonnaie"}, headers=analyst_headers).json()
    assert response == {"enabled": False, "available": False, "results": []}
    assert client.get(f"{API}/ai/status", headers=analyst_headers).json()["knowledge_base"] is False


def test_results_are_readable_sorted_and_deduplicated(client, analyst_headers, gateway):
    calls, _ = gateway
    response = client.post(
        f"{API}/ai/knowledge", json={"text": "faux communiqué cryptomonnaie", "limit": 3}, headers=analyst_headers
    ).json()
    assert response["enabled"] and response["available"]
    reference, article, middle = response["results"]
    assert middle["kind"] == "fact_check" and middle["title"] == "Extrait d'une vérification SaoCheck"
    assert reference["kind"] == "reference"
    assert reference["title"] == "Le paracétamol P/500 contiendrait un virus."
    assert reference["verdict"] == "Faux" and reference["url"] == "https://www.stopblablacam.com/"
    assert reference["excerpt"] == "Cameroun · StopBlaBlaCam"
    assert article["kind"] == "fact_check"
    assert article["title"].startswith("Faux : le ministère des Finances du Tchad")
    assert article["url"] == "https://saocheck-demo.netlify.app/verifications/faux-crypto"
    assert article["excerpt"].startswith("En bref La publication Facebook est fausse.")

    url, headers, body = calls[0]
    assert url == "https://gateway.sandbox.codeforafrica.org/v1/vector_stores/KB123/search"
    assert headers["Authorization"] == "Bearer sk-test"
    assert body == {"query": "faux communiqué cryptomonnaie", "max_num_results": 3}

    # La même question n'interroge pas la passerelle une seconde fois.
    client.post(
        f"{API}/ai/knowledge", json={"text": "faux communiqué cryptomonnaie", "limit": 3}, headers=analyst_headers
    )
    assert len(calls) == 1
    assert client.get(f"{API}/ai/status", headers=analyst_headers).json()["knowledge_base"] is True


def test_gateway_failure_is_reported_without_error(client, analyst_headers, gateway):
    _, state = gateway
    state["data"] = urllib.error.URLError("timeout")
    response = client.post(f"{API}/ai/knowledge", json={"text": "cryptomonnaie"}, headers=analyst_headers)
    assert response.status_code == 200
    assert response.json() == {"enabled": True, "available": False, "results": []}


def test_requires_an_account(client):
    assert client.post(f"{API}/ai/knowledge", json={"text": "cryptomonnaie"}).status_code == 401
