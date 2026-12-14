import json
from pathlib import Path

from scripts.import_fact_checks import ImportedFactCheck, import_items
from tests.conftest import API, auth_headers, create_user

COMPLETE = {
    "title": "Faux : aucune taxe n'a été votée sur la monnaie électronique",
    "verdict": "faux",
    "thematique": "economie",
    "excerpt": "Aucune modification de la taxe n'a été votée.",
    "claim_statement": "Une rumeur affirme qu'une nouvelle taxe a été votée.",
    "context": "La rumeur circule sur WhatsApp depuis une semaine.",
    "process": ["Nous avons consulté les textes votés.", "Nous avons contacté l'Assemblée."],
    "sources": [{"label": "Journal officiel", "url": "https://example.org/jo", "type": "primaire"}],
    "original_post": {"platform": "WhatsApp", "archiveUrl": "https://archive.org/x", "archivedAt": "2026-10-01"},
    "conclusion": "Aucun texte ne modifie cette taxe.",
}


def team(client):
    """Un fact-checker (analyst), un éditeur (mediaEditor) et un rédacteur en chef (seniorFactChecker)."""
    for email, role in [
        ("fc@example.com", "analyst"),
        ("ed@example.com", "mediaEditor"),
        ("chief@example.com", "seniorFactChecker"),
    ]:
        create_user(email, role=role)
    return (
        auth_headers(client, "fc@example.com"),
        auth_headers(client, "ed@example.com"),
        auth_headers(client, "chief@example.com"),
    )


def move(client, fact_check_id, headers, action, note=None):
    return client.post(
        f"{API}/fact-checks/{fact_check_id}/transitions", json={"action": action, "note": note}, headers=headers
    )


def publish_new(client, factchecker, editor, chief, **overrides):
    """Publication directe par la personne qui rédige (plus de chaîne de validation)."""
    created = client.post(f"{API}/fact-checks", json={**COMPLETE, **overrides}, headers=factchecker).json()
    response = move(client, created["id"], factchecker, "publish")
    assert response.status_code == 200, response.text
    return response.json()


def test_direct_publication_workflow(client):
    factchecker, editor, chief = team(client)
    create_user("other@example.com", role="analyst")
    other = auth_headers(client, "other@example.com")

    draft = client.post(f"{API}/fact-checks", json={"title": "Brouillon sur la taxe"}, headers=factchecker)
    assert draft.status_code == 201
    fact_check = draft.json()
    assert fact_check["status"] == "draft"
    assert fact_check["slug"] == "brouillon-sur-la-taxe"
    assert "verdict" in fact_check["missing_for_publication"]

    # L'ancien circuit n'existe plus.
    for action in ("submit", "approve", "return"):
        assert move(client, fact_check["id"], factchecker, action).status_code == 422
    # Incomplet : la publication est refusée, l'article reste un brouillon.
    assert move(client, fact_check["id"], factchecker, "publish").status_code == 422

    # Un autre fact-checker ne touche pas au brouillon ; un éditeur peut le reprendre.
    url = f"{API}/fact-checks/{fact_check['id']}"
    assert client.patch(url, json={"excerpt": "x"}, headers=other).status_code == 403
    assert move(client, fact_check["id"], other, "publish").status_code == 403
    assert client.patch(url, json=COMPLETE, headers=factchecker).status_code == 200

    published = move(client, fact_check["id"], factchecker, "publish").json()
    assert published["status"] == "published"
    assert published["published_at"] is not None

    # Retrait (avec une note) et remise en ligne par l'auteur.
    assert move(client, fact_check["id"], factchecker, "unpublish").status_code == 422
    assert move(client, fact_check["id"], factchecker, "unpublish", "Vérification en cours").json()["status"] == (
        "unpublished"
    )
    assert move(client, fact_check["id"], other, "republish").status_code == 403
    assert move(client, fact_check["id"], factchecker, "republish").json()["status"] == "published"

    events = client.get(f"{API}/fact-checks/{fact_check['id']}/events", headers=chief).json()
    assert [event["action"] for event in events] == ["create", "publish", "unpublish", "republish"]


def test_editor_publishes_a_colleague_draft(client):
    factchecker, editor, _ = team(client)
    created = client.post(f"{API}/fact-checks", json=COMPLETE, headers=factchecker).json()
    assert move(client, created["id"], editor, "publish").json()["status"] == "published"


def test_publication_requires_a_complete_article(client):
    factchecker, _, chief = team(client)
    created = client.post(f"{API}/fact-checks", json={"title": "Article incomplet"}, headers=factchecker).json()
    response = move(client, created["id"], chief, "publish")
    assert response.status_code == 422
    assert "context" in response.json()["detail"]["missing"]


def test_free_text_article_can_be_published(client):
    """Modèle libre : un seul texte, sans affirmation, démarche ni conclusion séparées."""
    factchecker, _, _ = team(client)
    free = {key: value for key, value in COMPLETE.items() if key not in {"claim_statement", "process", "conclusion"}}
    free["context"] = "<h2>Ce qui circule</h2><p>Une rumeur.</p><h2>Conclusion</h2><p>C'est faux.</p>"
    created = client.post(f"{API}/fact-checks", json=free, headers=factchecker).json()
    published = move(client, created["id"], factchecker, "publish")
    assert published.status_code == 200, published.json()

    plan_only = client.post(
        f"{API}/fact-checks",
        json={**free, "title": "Plan type seul", "context": "<h2>Ce qui circule</h2><p></p><h2>Conclusion</h2>"},
        headers=factchecker,
    ).json()
    refused = move(client, plan_only["id"], factchecker, "publish")
    assert refused.status_code == 422
    assert "context" in refused.json()["detail"]["missing"]

    detail = client.get(f"{API}/public/fact-checks/{published.json()['slug']}").json()
    assert detail["claim"] == ""
    assert detail["process"] == []
    assert detail["conclusion"] == ""
    assert "Ce qui circule" in detail["context"]


def test_published_article_is_public_in_portal_format(client):
    factchecker, editor, chief = team(client)
    published = publish_new(client, factchecker, editor, chief)

    page = client.get(f"{API}/public/fact-checks").json()
    assert page["total"] == 1
    card = page["items"][0]
    assert card["slug"] == published["slug"]
    assert {"imageAlt", "publishedAt", "verdict"} <= card.keys()

    detail = client.get(f"{API}/public/fact-checks/{published['slug']}").json()
    assert detail["claim"] == COMPLETE["claim_statement"]
    assert detail["originalPost"]["archiveUrl"] == "https://archive.org/x"
    assert detail["sources"][0]["label"] == "Journal officiel"
    assert detail["verifiedBy"] == detail["approvedBy"] == "Test User"
    assert detail["corrections"] == []

    assert client.get(f"{API}/public/fact-checks/verdict-counts").json() == {"faux": 1}
    assert client.get(f"{API}/public/fact-checks", params={"verdict": "vrai"}).json()["total"] == 0
    assert client.get(f"{API}/public/fact-checks", params={"q": "whatsapp"}).json()["total"] == 1


def test_drafts_are_never_public(client):
    factchecker, _, _ = team(client)
    draft = client.post(f"{API}/fact-checks", json=COMPLETE, headers=factchecker).json()
    assert client.get(f"{API}/public/fact-checks/{draft['slug']}").status_code == 404
    assert client.get(f"{API}/public/fact-checks").json()["total"] == 0


def test_published_changes_become_public_corrections(client):
    factchecker, editor, chief = team(client)
    published = publish_new(client, factchecker, editor, chief)
    url = f"{API}/fact-checks/{published['id']}"

    # Sans note : refusé. Changement de verdict en simple mise à jour : refusé.
    assert client.patch(url, json={"conclusion": "Nouvelle conclusion."}, headers=chief).status_code == 422
    change = {"kind": "mise-a-jour", "reason": "Nouveau vote", "text": "Le verdict a été revu."}
    assert client.patch(url, json={"verdict": "trompeur", "change": change}, headers=chief).status_code == 422
    # Un fact-checker qui n'en est pas l'auteur ne peut pas modifier un article publié.
    create_user("other@example.com", role="analyst")
    other = auth_headers(client, "other@example.com")
    correction = {
        "kind": "correction",
        "reason": "Erreur de date",
        "text": "Une date était erronée ; elle a été corrigée.",
    }
    assert (
        client.patch(url, json={"context": "Contexte corrigé.", "change": correction}, headers=other).status_code == 403
    )

    updated = client.patch(url, json={"context": "Contexte corrigé.", "change": correction}, headers=chief).json()
    assert updated["corrections"][0]["previous_values"] == {"context": COMPLETE["context"]}
    assert updated["corrections"][0]["new_values"] == {"context": "Contexte corrigé."}
    assert updated["content_updated_at"] is not None

    detail = client.get(f"{API}/public/fact-checks/{published['slug']}").json()
    assert detail["corrections"][0]["text"] == correction["text"]
    assert detail["updatedAt"] is not None
    feed = client.get(f"{API}/public/corrections").json()
    assert feed[0]["slug"] == published["slug"] and feed[0]["kind"] == "correction"

    # L'adresse d'un article publié ne change plus.
    assert client.patch(url, json={"slug": "nouvelle-adresse", "change": correction}, headers=chief).status_code == 409


def test_translation_is_linked_both_ways(client):
    factchecker, editor, chief = team(client)
    original = publish_new(client, factchecker, editor, chief)
    english = publish_new(
        client,
        factchecker,
        editor,
        chief,
        title="False: no tax was voted on mobile money",
        translation_of_id=original["id"],
        lang="en",
    )
    assert client.get(f"{API}/public/fact-checks/{original['slug']}").json()["translationSlug"] == english["slug"]
    assert client.get(f"{API}/public/fact-checks/{english['slug']}").json()["translationSlug"] == original["slug"]
    assert client.get(f"{API}/public/fact-checks", params={"lang": "en"}).json()["total"] == 1

    same_language = {**COMPLETE, "title": "Autre version française", "translation_of_id": original["id"]}
    assert client.post(f"{API}/fact-checks", json=same_language, headers=factchecker).status_code == 422


def test_unpublish_requires_a_reason_and_hides_the_article(client):
    factchecker, editor, chief = team(client)
    published = publish_new(client, factchecker, editor, chief)
    assert move(client, published["id"], chief, "unpublish").status_code == 422
    assert move(client, published["id"], chief, "unpublish", "Doublon").json()["status"] == "unpublished"
    assert client.get(f"{API}/public/fact-checks/{published['slug']}").status_code == 404
    assert move(client, published["id"], chief, "republish").json()["published_at"] == published["published_at"]


def test_only_never_published_drafts_can_be_deleted(client):
    factchecker, editor, chief = team(client)
    draft = client.post(f"{API}/fact-checks", json={"title": "À supprimer"}, headers=factchecker).json()
    assert client.delete(f"{API}/fact-checks/{draft['id']}", headers=editor).status_code == 403
    assert client.delete(f"{API}/fact-checks/{draft['id']}", headers=factchecker).status_code == 204
    published = publish_new(client, factchecker, editor, chief)
    assert client.delete(f"{API}/fact-checks/{published['id']}", headers=chief).status_code == 409


def test_slugs_stay_unique_and_valid(client):
    factchecker, _, _ = team(client)
    first = client.post(f"{API}/fact-checks", json={"title": "Même titre exact"}, headers=factchecker).json()
    second = client.post(f"{API}/fact-checks", json={"title": "Même titre exact"}, headers=factchecker).json()
    assert first["slug"] == "meme-titre-exact" and second["slug"] == "meme-titre-exact-2"
    assert (
        client.post(
            f"{API}/fact-checks", json={"title": "Adresse invalide", "slug": "Pas Valide!"}, headers=factchecker
        ).status_code
        == 422
    )
    assert (
        client.post(
            f"{API}/fact-checks", json={"title": "Verdict inconnu", "verdict": "plutot-faux"}, headers=factchecker
        ).status_code
        == 422
    )


def test_import_portal_sample_and_legacy_redirect(client):
    data = json.loads(Path("scripts/sample_fact_checks.json").read_text(encoding="utf-8"))
    data[0]["legacyPath"] = "/2024/05/ancien-article/"
    data[0]["verifiedBy"] = "Ancien Auteur"
    items = [ImportedFactCheck.model_validate(entry) for entry in data]
    assert import_items(items) == (6, 0)
    assert import_items(items) == (0, 6)

    assert client.get(f"{API}/public/fact-checks").json()["total"] == 6
    detail = client.get(f"{API}/public/fact-checks/{data[0]['slug']}").json()
    assert detail["verifiedBy"] == "Ancien Auteur"
    assert detail["editedBy"] == "Équipe SaoCheck"
    redirect = client.get(f"{API}/public/redirects", params={"path": "/2024/05/ancien-article/"}).json()
    assert redirect == {"slug": data[0]["slug"]}
    assert client.get(f"{API}/public/fact-checks", params={"year": 2026, "month": 8}).json()["total"] == 2
