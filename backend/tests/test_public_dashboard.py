"""Tableau de bord public : mêmes chiffres que celui de l'équipe, sans texte de rumeur ni donnée interne."""

import pytest

from app.api.endpoints import public_dashboard
from tests.conftest import API
from tests.test_monitoring import RSS


@pytest.fixture(autouse=True)
def fresh_cache():
    public_dashboard.clear_cache()
    yield
    public_dashboard.clear_cache()


def _setup(client, admin_headers, analyst_headers):
    source = client.post(f"{API}/sources", json=RSS, headers=admin_headers).json()
    client.post(
        f"{API}/contents/batch",
        json={"source_id": source["id"], "items": [{"external_id": "1", "text": "Le pont de Kousseri est fermé"}]},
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
            "source_url": "https://example.org/rumeur",
        },
        headers=analyst_headers,
    ).json()
    client.post(
        f"{API}/alerts",
        json={"claim_id": claim["id"], "risk_level": "critical", "message": "Diffusion rapide sur WhatsApp"},
        headers=analyst_headers,
    )
    client.post(f"{API}/keywords", json={"term": "Kousseri"}, headers=analyst_headers)
    return claim


def test_public_dashboard_matches_team_figures(client, admin_headers, analyst_headers):
    _setup(client, admin_headers, analyst_headers)
    team = client.get(f"{API}/dashboard/overview", headers=analyst_headers).json()
    public = client.get(f"{API}/public/dashboard/overview").json()
    for key in ("contents", "claims", "alerts", "confidence", "weekly", "sources"):
        assert public[key] == team[key], key
    assert public["priority_alert"]["reference"] == team["priority_alert"]["reference"]
    assert public["priority_alert"]["risk_level"] == "critical"
    assert public["latest_alerts"][0]["platform"] == "rss"
    assert public["reports"] == []  # aucune vérification publiée

    team_monitoring = client.get(f"{API}/dashboard/monitoring", params={"period": "7d"}, headers=analyst_headers).json()
    public_monitoring = client.get(f"{API}/public/dashboard/monitoring", params={"period": "7d"}).json()
    # Les tranches de la courbe partent de « maintenant » : on compare les volumes, pas les horodatages.
    volumes = [(bucket["total"], bucket["priority"]) for bucket in team_monitoring["trend"]]
    assert [(bucket["total"], bucket["priority"]) for bucket in public_monitoring["trend"]] == volumes
    for key in ("risk_totals", "platforms", "weekly_by_platform", "by_thematique", "processing", "keywords"):
        assert public_monitoring[key] == team_monitoring[key], key

    stats = client.get(f"{API}/public/dashboard/stats").json()
    assert stats["active_sources"] == 1 and stats["active_alerts"] == 1 and stats["new_submissions"] == 0
    keywords = client.get(f"{API}/public/dashboard/keywords").json()
    assert keywords[0]["term"] == "Kousseri" and keywords[0]["hits"] == 1

    signals = client.get(f"{API}/public/dashboard/signals", params={"risk": "critical"}).json()
    assert signals["total"] == 1
    assert signals["items"][0]["source_name"] == "Tchad Infos"


def test_public_dashboard_never_returns_rumour_text(client, admin_headers, analyst_headers):
    _setup(client, admin_headers, analyst_headers)
    bodies = [
        client.get(f"{API}/public/dashboard/overview").text,
        client.get(f"{API}/public/dashboard/monitoring").text,
        client.get(f"{API}/public/dashboard/signals").text,
    ]
    for body in bodies:
        assert "pont de Kousseri" not in body
        assert "Diffusion rapide" not in body
        assert "example.org/rumeur" not in body
    # Pas de recherche dans le texte des signaux, et pas plus de 30 par page.
    assert client.get(f"{API}/public/dashboard/signals", params={"limit": 100}).status_code == 422
