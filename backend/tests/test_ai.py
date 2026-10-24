"""Analyse automatique : vérifications similaires, classifieurs, verdict suggéré (désactivé par défaut)."""

import pytest

from app.ai.labels import manipulation_type, thematique, verdict_key
from app.core.database import SessionLocal
from app.models.reference_claim import ReferenceClaim
from scripts.import_reference_claims import to_values
from scripts.train_ai_models import train
from tests.conftest import API, auth_headers, create_user

KNOWN = "Une vidéo montre l'explosion d'un dépôt de carburant à N'Djamena dans la nuit de samedi"


def add_references(*items: dict) -> None:
    with SessionLocal() as db:
        for number, values in enumerate(items):
            db.add(
                ReferenceClaim(
                    external_id=values.get("external_id", f"REF-{number:03d}"),
                    claim_text=values["claim_text"],
                    verdict=values.get("verdict", "faux"),
                    verdict_label=values.get("verdict_label", "Faux"),
                    manipulation_type=values.get("manipulation_type"),
                    thematique=values.get("thematique"),
                    platform=values.get("platform", "SaoCheck"),
                    url=values.get("url"),
                )
            )
        db.commit()


def synthetic_base() -> None:
    """Quatre familles de rumeurs au vocabulaire distinct, assez nombreuses pour entraîner les têtes."""
    places = ["Abéché", "Moundou", "Sarh", "Mongo", "Bol", "Faya", "Ati", "Doba", "Pala", "Kélo", "Am Timan", "Mao"]
    items = []
    for i, place in enumerate(places + ["Bongor", "Massakory"]):
        items += [
            {
                "claim_text": f"Une vidéo filmée à {place} montrerait des soldats en déroute après une attaque",
                "manipulation_type": "video_out_of_context",
                "thematique": "securite",
            },
            {
                "claim_text": f"Recrutement massif à {place} : offre d'emploi, inscription gratuite, salaire {i}00 000",
                "manipulation_type": "scam",
                "thematique": "economie",
            },
            {
                "claim_text": f"Un communiqué officiel du ministère annoncerait la fermeture des écoles de {place}",
                "manipulation_type": "fake_document",
                "thematique": "politique-gouvernance",
            },
            {
                "claim_text": f"Le taux de vaccination contre la rougeole atteint {60 + i} % dans la province {place}",
                "manipulation_type": "statement",
                "thematique": "sante",
                "verdict": "vrai",
                "verdict_label": "Vrai",
            },
        ]
    add_references(*({**item, "external_id": f"SYN-{n:03d}"} for n, item in enumerate(items)))


def analyst(client):
    create_user("analyste@example.com", role="analyst")
    return auth_headers(client, "analyste@example.com")


# ----------------------------------------------------------------------------- référentiels


def test_labels_map_the_consolidated_workbook():
    assert manipulation_type("vidéo ancienne présentée comme récente") == "video_out_of_context"
    assert manipulation_type("image manipulée (deepfake / retouche)") == "manipulated_media"
    assert manipulation_type("canular / fausse offre d'emploi") == "scam"
    assert manipulation_type("faux communiqué officiel") == "fake_document"
    assert manipulation_type("méthodologie de vérification (référence)") is None
    assert verdict_key("Trompeur / Manipulé") == "trompeur"
    assert thematique("Défense / Sécurité") == "securite"


def test_import_keeps_xfact_hard_to_categorise_apart():
    values = to_values(
        {
            "ID": "XF-001",
            "Allégation (claim)": "Le Nigeria est le pays qui compte le plus de filles non scolarisées",
            "Verdict (harmonisé)": "Hors contexte",
            "Base source": "X-Fact (Africa Check FR)",
            "Catégorie devinée (mots-clés)": "Oui (mots-clés, à partir du claim)",
            "Catégorie de sujet": "Éducation",
            "Pays principal": "Non précisé",
        }
    )
    assert values["verdict"] is None and "X-Fact" in values["verdict_label"]
    assert values["manipulation_type"] == "statement"
    assert values["thematique"] is None  # thème deviné par mots-clés : pas d'entraînement dessus
    assert values["country"] is None


# ----------------------------------------------------------------------------- brique 1


def test_similar_finds_an_existing_verification(client):
    headers = analyst(client)
    add_references(
        {"claim_text": KNOWN, "url": "https://saocheck.org/depot", "external_id": "TD-SC-001"},
        {"claim_text": "Le gouvernement annonce la gratuité des soins pour les enfants de moins de cinq ans"},
    )
    response = client.post(f"{API}/ai/similar", json={"text": f"{KNOWN} !!"}, headers=headers)
    assert response.status_code == 200
    matches = response.json()
    assert matches[0]["reference"] == "TD-SC-001"
    assert matches[0]["level"] == "strong"
    assert matches[0]["verdict"] == "faux" and matches[0]["verdict_label"] == "Faux"

    unrelated = client.post(f"{API}/ai/similar", json={"text": "Match de football ce soir au stade"}, headers=headers)
    assert all(item["level"] == "related" for item in unrelated.json())


def test_similar_requires_an_account(client):
    assert client.post(f"{API}/ai/similar", json={"text": KNOWN}).status_code == 401


def test_investigation_returns_the_analysis(client):
    headers = analyst(client)
    add_references({"claim_text": KNOWN, "external_id": "TD-SC-001"})
    response = client.post(f"{API}/investigations/analyses", data={"mode": "text", "text": KNOWN}, headers=headers)
    assert response.status_code == 201, response.text
    analysis = response.json()["analysis"]
    assert analysis["matches"][0]["reference"] == "TD-SC-001"
    # Le signal créé par l'analyse ne se retrouve pas lui-même.
    assert all(item["type"] != "claim" for item in analysis["matches"])
    assert analysis["verdict_status"] == "untrained" and analysis["verdict"] is None

    again = client.get(f"{API}/investigations/{response.json()['id']}", headers=headers)
    assert again.json()["analysis"]["id"] == analysis["id"]


def test_automatic_analysis_can_be_switched_off(client, admin_headers):
    client.patch(f"{API}/settings", json={"ai_enabled": False}, headers=admin_headers)
    data = {"mode": "text", "text": KNOWN}
    response = client.post(f"{API}/investigations/analyses", data=data, headers=admin_headers)
    assert response.json()["analysis"] is None
    # L'analyse reste possible à la demande.
    claim_id = response.json()["claim_id"]
    assert client.post(f"{API}/ai/claims/{claim_id}/analysis", headers=admin_headers).status_code == 201


def test_monitoring_feed_flags_already_verified_rumours(client):
    headers = analyst(client)
    add_references({"claim_text": KNOWN, "external_id": "TD-SC-001"})
    created = client.post(f"{API}/claims", json={"claim_text": KNOWN}, headers=headers)
    assert created.status_code == 201
    signals = client.get(f"{API}/claims", headers=headers).json()["items"]
    signal = next(item for item in signals if item["id"] == created.json()["id"])
    assert signal["match"]["reference"] == "TD-SC-001"
    assert signal["match"]["verdict"] == "faux"


# ----------------------------------------------------------------------------- briques 2 et 3


@pytest.fixture
def trained(ai_models_dir):
    synthetic_base()
    artifact = train(ai_models_dir, min_samples=50)
    assert artifact is not None
    return artifact


def test_training_writes_models_and_report(trained, ai_models_dir):
    assert set(trained["heads"]) == {"manipulation", "thematique", "verdict"}
    assert (ai_models_dir / "classifiers.joblib").is_file()
    assert "F1 macro" in (ai_models_dir / "rapport.md").read_text(encoding="utf-8")
    assert trained["heads"]["manipulation"]["metrics"]["samples"] == 56


def test_analysis_predicts_type_and_theme(client, trained):
    headers = analyst(client)
    claim = client.post(
        f"{API}/claims",
        json={"claim_text": "Offre d'emploi : recrutement massif à Bongor, inscription gratuite en ligne"},
        headers=headers,
    ).json()
    analysis = client.post(f"{API}/ai/claims/{claim['id']}/analysis", headers=headers).json()
    assert analysis["manipulation"]["key"] == "scam"
    assert analysis["manipulation"]["label"] == "Arnaque ou canular"
    assert analysis["thematique"]["key"] == "economie"


def test_verdict_needs_reliability_and_admin_approval(client, admin_headers, trained):
    claim = client.post(
        f"{API}/claims", json={"claim_text": "Le taux de vaccination atteint 75 % à Mao"}, headers=admin_headers
    ).json()
    url = f"{API}/ai/claims/{claim['id']}/analysis"
    if not trained["heads"]["verdict"]["reliable"]:
        assert client.post(url, headers=admin_headers).json()["verdict_status"] == "unreliable"
        return
    first = client.post(url, headers=admin_headers).json()
    assert first["verdict_status"] == "disabled" and first["verdict"] is None

    client.patch(f"{API}/settings", json={"ai_verdict_enabled": True}, headers=admin_headers)
    enabled = client.post(url, headers=admin_headers).json()
    assert enabled["verdict_status"] == "enabled"
    assert enabled["verdict"]["key"] in {"vrai", "faux_trompeur"}


# ----------------------------------------------------------------------------- administration


def test_status_and_batch_analysis(client, admin_headers):
    add_references({"claim_text": KNOWN})
    client.post(f"{API}/claims", json={"claim_text": "Première rumeur à analyser"}, headers=admin_headers)

    status = client.get(f"{API}/ai/status", headers=admin_headers).json()
    assert status["encoder"] == "hashing" and status["degraded"] is False
    assert status["indexed"]["reference"] == 1
    assert status["classifiers"] is None and status["ai_verdict_enabled"] is False

    batch = client.post(f"{API}/ai/analyze-pending", headers=admin_headers).json()
    assert batch["remaining"] == 0
    assert client.get(f"{API}/ai/status", headers=admin_headers).json()["pending_claims"] == 0


def test_admin_actions_are_restricted(client):
    headers = analyst(client)
    assert client.post(f"{API}/ai/reindex", headers=headers).status_code == 403
    assert client.post(f"{API}/ai/analyze-pending", headers=headers).status_code == 403
    assert client.get(f"{API}/ai/status", headers=headers).status_code == 200
