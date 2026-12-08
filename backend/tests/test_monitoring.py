"""Sources, collecte, affirmations, alertes, mots-clés, investigations et chiffres du tableau de bord."""

import json

from app.services import source_check
from tests.conftest import API, auth_headers, create_user

RSS = {
    "name": "Tchad Infos",
    "type": "rss",
    "url": "https://example.org/feed.xml",
    "platform": "rss",
    "frequency": "hourly",
}
TWITTER = {
    "name": "Présidence",
    "type": "social_media",
    "url": "https://x.com/presidence",
    "platform": "twitter",
    "identifier": "@presidence",
    "category": "politicsSecurity",
    "region": "national",
    "frequency": "realtime",
    "credentials": "secret-api-token",
}


def test_source_credentials_are_never_returned(client, admin_headers, analyst_headers):
    created = client.post(f"{API}/sources", json=TWITTER, headers=admin_headers)
    assert created.status_code == 201, created.text
    body = created.json()
    assert body["has_credentials"] is True
    assert "secret-api-token" not in created.text and "credentials" not in body

    listing = client.get(f"{API}/sources", headers=analyst_headers).json()
    assert listing["items"][0]["identifier"] == "@presidence"
    assert "secret-api-token" not in json.dumps(listing)

    # Chaîne vide : le jeton est retiré.
    removed = client.patch(f"{API}/sources/{body['id']}", json={"credentials": ""}, headers=admin_headers).json()
    assert removed["has_credentials"] is False


def test_source_test_and_internal_addresses(client, admin_headers, monkeypatch):
    social = client.post(f"{API}/sources", json=TWITTER, headers=admin_headers).json()
    result = client.post(f"{API}/sources/{social['id']}/test", headers=admin_headers).json()
    assert result["ok"] is True and result["skipped"] is True

    # Une adresse qui mène au réseau interne est refusée, sans requête.
    internal = client.post(
        f"{API}/sources", json={**RSS, "url": "http://127.0.0.1:8000/feed"}, headers=admin_headers
    ).json()
    result = client.post(f"{API}/sources/{internal['id']}/test", headers=admin_headers).json()
    assert result["ok"] is False
    assert client.get(f"{API}/sources/{internal['id']}", headers=admin_headers).json()["last_status"] == "error"

    events = client.get(f"{API}/sources/{internal['id']}/events", headers=admin_headers).json()
    assert events[0]["kind"] == "error"


def test_rss_feed_is_read(client, admin_headers, monkeypatch):
    class FakeResponse:
        status = 200

        def __enter__(self):
            return self

        def __exit__(self, *args):
            return False

        def read(self, size):
            return b'<?xml version="1.0"?><rss version="2.0"><channel></channel></rss>'

    class FakeOpener:
        def open(self, request, timeout):
            return FakeResponse()

    monkeypatch.setattr(source_check, "_public_addresses", lambda host: ["93.184.216.34"])
    monkeypatch.setattr(source_check.urllib.request, "build_opener", lambda *handlers: FakeOpener())
    source = client.post(f"{API}/sources", json=RSS, headers=admin_headers).json()
    result = client.post(f"{API}/sources/{source['id']}/test", headers=admin_headers).json()
    assert result["ok"] is True, result
    assert [step["ok"] for step in result["steps"]] == [True, True, True]


def test_batch_ingestion_logs_synchronisation(client, admin_headers, analyst_headers):
    source = client.post(f"{API}/sources", json=RSS, headers=admin_headers).json()
    items = [
        {"external_id": "a", "text": "Rumeur de pénurie de carburant", "shares": 450, "views": 12000},
        {"external_id": "b", "text": "Annonce officielle"},
        {"external_id": "a", "text": "Doublon"},
    ]
    batch = {"source_id": source["id"], "items": items}
    assert client.post(f"{API}/contents/batch", json=batch, headers=analyst_headers).status_code == 403
    result = client.post(f"{API}/contents/batch", json=batch, headers=admin_headers).json()
    assert result == {"created": 2, "duplicates": 1}

    overview = client.get(f"{API}/sources/overview", headers=analyst_headers).json()
    assert overview["contents_24h"] == 2
    assert overview["events"][0]["kind"] == "sync" and overview["events"][0]["count"] == 2
    listing = client.get(f"{API}/sources", headers=analyst_headers).json()
    assert listing["items"][0]["contents_24h"] == 2
    assert listing["items"][0]["last_status"] == "ok"

    failed = client.post(
        f"{API}/contents/batch",
        json={"source_id": source["id"], "items": [], "error": "Jeton expiré"},
        headers=admin_headers,
    )
    assert failed.status_code == 200
    assert client.get(f"{API}/sources/{source['id']}", headers=admin_headers).json()["last_error"] == "Jeton expiré"

    # Une source avec des contenus ne se supprime pas définitivement.
    assert (
        client.delete(f"{API}/sources/{source['id']}", params={"permanent": True}, headers=admin_headers).status_code
        == 409
    )
    empty = client.post(f"{API}/sources", json=TWITTER, headers=admin_headers).json()
    assert (
        client.delete(f"{API}/sources/{empty['id']}", params={"permanent": True}, headers=admin_headers).status_code
        == 204
    )


def test_signals_alerts_and_dashboard(client, admin_headers, analyst_headers):
    source = client.post(f"{API}/sources", json=RSS, headers=admin_headers).json()
    client.post(
        f"{API}/contents/batch",
        json={
            "source_id": source["id"],
            "items": [{"external_id": "1", "text": "Le pont de Kousseri est fermé", "shares": 850, "views": 28000}],
        },
        headers=admin_headers,
    )
    content = client.get(f"{API}/contents", headers=analyst_headers).json()[0]

    claim = client.post(
        f"{API}/claims",
        json={
            "claim_text": "Le pont de Kousseri serait fermé jusqu'à nouvel ordre.",
            "content_id": content["id"],
            "thematique": "securite",
            "risk_level": "high",
            "origin": "monitoring",
        },
        headers=analyst_headers,
    ).json()
    assert claim["reference"].startswith("SIG-")
    assert claim["platform"] == "rss"
    client.post(
        f"{API}/claims",
        json={"claim_text": "Une autre affirmation à vérifier", "thematique": "sante"},
        headers=analyst_headers,
    )

    signals = client.get(f"{API}/claims", params={"risk": "high"}, headers=analyst_headers).json()
    assert signals["total"] == 1
    # Les compteurs des filtres ignorent le filtre de risque : ils décrivent toute la liste.
    assert signals["risk_counts"] == {"critical": 0, "high": 1, "medium": 1, "low": 0}
    signal = signals["items"][0]
    assert signal["shares"] == 850 and signal["source_name"] == "Tchad Infos"
    assert client.get(f"{API}/claims", params={"q": claim["reference"]}, headers=analyst_headers).json()["total"] == 1
    assert client.get(f"{API}/claims", params={"thematique": "sante"}, headers=analyst_headers).json()["total"] == 1

    alert = client.post(
        f"{API}/alerts",
        json={"claim_id": claim["id"], "risk_level": "critical", "message": "Diffusion rapide sur WhatsApp"},
        headers=analyst_headers,
    )
    assert alert.status_code == 201, alert.text
    alert = alert.json()
    assert alert["reference"].startswith("AL-") and alert["title"].startswith("Le pont")
    assert client.get(f"{API}/claims/{claim['id']}", headers=analyst_headers).json()["risk_level"] == "critical"

    overview = client.get(f"{API}/dashboard/overview", params={"period": "24h"}, headers=analyst_headers).json()
    assert overview["contents"]["value"] == 1
    assert overview["claims"]["value"] == 2
    assert overview["alerts"] == {"active": 1, "high": 1}
    assert overview["priority_alert"]["id"] == alert["id"]
    assert overview["weekly"][-1]["count"] == 2
    assert overview["confidence"]["average"] is None
    assert overview["sources"][0]["name"] == "Tchad Infos"

    monitoring = client.get(f"{API}/dashboard/monitoring", params={"period": "7d"}, headers=analyst_headers).json()
    assert monitoring["risk_totals"]["critical"] == 1
    assert sum(bucket["total"] for bucket in monitoring["trend"]) == 2
    assert {item["thematique"] for item in monitoring["by_thematique"]} == {"securite", "sante"}
    assert monitoring["processing"]["detected"] == 1

    acknowledged = client.patch(
        f"{API}/alerts/{alert['id']}", json={"acknowledged": True}, headers=analyst_headers
    ).json()
    assert acknowledged["acknowledged"] is True
    assert client.get(f"{API}/alerts", params={"acknowledged": False}, headers=analyst_headers).json()["total"] == 0


def test_keywords_count_matching_contents(client, admin_headers, analyst_headers):
    source = client.post(f"{API}/sources", json=RSS, headers=admin_headers).json()
    client.post(
        f"{API}/contents/batch",
        json={
            "source_id": source["id"],
            "items": [
                {"text": "Fraude électorale à N'Djamena"},
                {"text": "La FRAUDE électorale dénoncée"},
                {"text": "Rien à voir"},
            ],
        },
        headers=admin_headers,
    )
    created = client.post(f"{API}/keywords", json={"term": "fraude électorale"}, headers=analyst_headers)
    assert created.status_code == 201
    assert created.json()["hits"] == 2
    assert (
        client.post(f"{API}/keywords", json={"term": "Fraude  Électorale"}, headers=analyst_headers).status_code == 409
    )
    # « 100% » : les jokers SQL sont pris littéralement.
    percent = client.post(f"{API}/keywords", json={"term": "100%"}, headers=analyst_headers).json()
    assert percent["hits"] == 0

    keyword_id = created.json()["id"]
    assert (
        client.patch(f"{API}/keywords/{keyword_id}", json={"active": False}, headers=analyst_headers).status_code == 403
    )
    assert (
        client.patch(f"{API}/keywords/{keyword_id}", json={"active": False}, headers=admin_headers).json()["active"]
        is False
    )

    create_user("other@example.com")
    other = auth_headers(client, "other@example.com")
    assert client.delete(f"{API}/keywords/{keyword_id}", headers=other).status_code == 403
    assert client.delete(f"{API}/keywords/{keyword_id}", headers=analyst_headers).status_code == 204


def test_platform_settings_are_admin_only(client, admin_headers, analyst_headers):
    assert client.get(f"{API}/settings", headers=analyst_headers).json() == {
        "alert_threshold": 85,
        "ai_enabled": True,
        "ai_verdict_enabled": False,
    }
    assert client.patch(f"{API}/settings", json={"alert_threshold": 90}, headers=analyst_headers).status_code == 403
    assert client.patch(f"{API}/settings", json={"alert_threshold": 40}, headers=admin_headers).status_code == 422
    assert (
        client.patch(f"{API}/settings", json={"alert_threshold": 90}, headers=admin_headers).json()["alert_threshold"]
        == 90
    )
    assert client.get(f"{API}/settings", headers=analyst_headers).json()["alert_threshold"] == 90


def test_analysis_tool_creates_claim_and_investigation(client, analyst_headers):
    text = client.post(
        f"{API}/investigations/analyses",
        data={
            "mode": "text",
            "text": "https://facebook.com/post/123",
            "parameters": json.dumps({"depth": "deep", "geography": "chad"}),
        },
        headers=analyst_headers,
    )
    assert text.status_code == 201, text.text
    body = text.json()
    assert body["reference"].startswith("INV-") and body["mode"] == "text"
    assert body["parameters"]["depth"] == "deep"
    assert body["assignee"]["full_name"] == "Test User"
    assert (
        client.get(f"{API}/claims/{body['claim_id']}", headers=analyst_headers).json()["source_url"]
        == "https://facebook.com/post/123"
    )

    audio = client.post(
        f"{API}/investigations/analyses",
        data={"mode": "audio"},
        files={"file": ("message.mp3", b"ID3\x03\x00\x00\x00" + b"\x00" * 64, "audio/mpeg")},
        headers=analyst_headers,
    )
    assert audio.status_code == 201, audio.text
    audio_body = audio.json()
    assert audio_body["files"][0]["content_type"] == "audio/mpeg"
    download = client.get(
        f"{API}/investigations/{audio_body['id']}/files/{audio_body['files'][0]['id']}", headers=analyst_headers
    )
    assert download.status_code == 200 and download.content.startswith(b"ID3")

    # Un document au lieu d'un audio, ou un outil sans contenu, est refusé.
    wrong = client.post(
        f"{API}/investigations/analyses",
        data={"mode": "audio"},
        files={"file": ("x.pdf", b"%PDF-1.4 test", "application/pdf")},
        headers=analyst_headers,
    )
    assert wrong.status_code == 422
    assert (
        client.post(f"{API}/investigations/analyses", data={"mode": "network"}, headers=analyst_headers).status_code
        == 422
    )
    network = client.post(
        f"{API}/investigations/analyses",
        data={"mode": "network", "parameters": json.dumps({"seeds": [{"platform": "x", "value": "@compte"}]})},
        headers=analyst_headers,
    )
    assert network.status_code == 201

    listing = client.get(f"{API}/investigations", params={"mine": True}, headers=analyst_headers).json()
    assert listing["total"] == 3
    closed = client.patch(
        f"{API}/investigations/{body['id']}", json={"status": "closed", "verdict": "faux"}, headers=analyst_headers
    ).json()
    assert closed["verdict"] == "faux"
    assert client.get(f"{API}/claims/{body['claim_id']}", headers=analyst_headers).json()["status"] == "verified"
    signal = client.get(f"{API}/claims/{body['claim_id']}/signal", headers=analyst_headers).json()
    assert signal["verdict"] == "faux" and signal["investigation_id"] == body["id"]
