"""Guides, cours, ressources, articles et rapports ; HTML nettoyé des fact-checks."""

from tests.conftest import API, auth_headers, create_user
from tests.test_fact_checks import COMPLETE, publish_new, team

INTRO = "<p>Une image peut être vraie et pourtant trompeuse.</p><script>alert(1)</script>"
GUIDE = {
    "type": "guide",
    "title": "Comment repérer une image sortie de son contexte",
    "summary": "Méthode simple en quatre étapes pour retrouver l'origine d'une photo virale.",
    "thematique": "education",
    "category": "verifier",
    "icon": "image_search",
    "content": {
        "intro": INTRO,
        "blocks": [
            {
                "title": "Faire une recherche inversée",
                "paras": "<p>Utilisez un moteur d'images.</p>",
                "listItems": ["Google Lens"],
            }
        ],
    },
}


def test_guide_workflow_and_public_reading(client):
    create_user("writer@example.com")
    create_user("editor@example.com", role="mediaEditor")
    writer = auth_headers(client, "writer@example.com")
    editor = auth_headers(client, "editor@example.com")

    created = client.post(f"{API}/publications", json=GUIDE, headers=writer)
    assert created.status_code == 201, created.text
    guide = created.json()
    assert guide["slug"] == "comment-reperer-une-image-sortie-de-son-contexte"
    assert "<script>" not in guide["content"]["intro"]
    assert guide["content"]["blocks"][0]["listItems"] == ["Google Lens"]
    assert guide["authorName"] == "Test User"
    assert guide["missingForPublication"] == []

    # Brouillons invisibles ; le rédacteur envoie en relecture mais ne publie pas.
    assert client.get(f"{API}/public/publications").json() == []
    assert (
        client.post(
            f"{API}/publications/{guide['id']}/status", json={"status": "published"}, headers=writer
        ).status_code
        == 409
    )
    assert (
        client.post(f"{API}/publications/{guide['id']}/status", json={"status": "review"}, headers=writer).status_code
        == 200
    )
    assert (
        client.post(
            f"{API}/publications/{guide['id']}/status", json={"status": "published"}, headers=writer
        ).status_code
        == 403
    )
    published = client.post(
        f"{API}/publications/{guide['id']}/status", json={"status": "published"}, headers=editor
    ).json()
    assert published["publishedAt"] is not None

    cards = client.get(f"{API}/public/publications", params={"category": "verifier"}).json()
    assert [card["slug"] for card in cards] == [guide["slug"]]
    detail = client.get(f"{API}/public/publications/{guide['slug']}").json()
    assert detail["content"]["blocks"][0]["title"] == "Faire une recherche inversée"
    client.get(f"{API}/public/publications/{guide['slug']}")
    assert client.get(f"{API}/publications/{guide['id']}", headers=editor).json()["views"] == 2

    # En ligne : seul un éditeur modifie, et l'adresse ne change plus.
    assert (
        client.patch(
            f"{API}/publications/{guide['id']}",
            json={"summary": "Nouveau résumé assez long pour les cartes."},
            headers=writer,
        ).status_code
        == 403
    )
    assert (
        client.patch(f"{API}/publications/{guide['id']}", json={"slug": "autre-adresse"}, headers=editor).status_code
        == 409
    )
    assert client.delete(f"{API}/publications/{guide['id']}", headers=editor).status_code == 409
    assert (
        client.post(f"{API}/publications/{guide['id']}/status", json={"status": "archived"}, headers=editor).status_code
        == 200
    )
    assert client.get(f"{API}/public/publications/{guide['slug']}").status_code == 404


def test_incomplete_article_cannot_be_published(client):
    create_user("chief@example.com", role="seniorFactChecker")
    chief = auth_headers(client, "chief@example.com")
    article = client.post(
        f"{API}/publications",
        json={"type": "article", "title": "Élections : décrypter un faux procès-verbal"},
        headers=chief,
    ).json()
    assert set(article["missingForPublication"]) == {"summary", "body"}
    client.post(f"{API}/publications/{article['id']}/status", json={"status": "review"}, headers=chief)
    refused = client.post(f"{API}/publications/{article['id']}/status", json={"status": "published"}, headers=chief)
    assert refused.status_code == 422
    assert set(refused.json()["detail"]["missing"]) == {"summary", "body"}
    # Brouillon jamais publié : supprimable.
    other = client.post(
        f"{API}/publications", json={"type": "rapport", "title": "Rapport trimestriel"}, headers=chief
    ).json()
    assert client.delete(f"{API}/publications/{other['id']}", headers=chief).status_code == 204


def test_fact_check_html_is_cleaned_and_public(client):
    factchecker, editor, chief = team(client)
    published = publish_new(
        client,
        factchecker,
        editor,
        chief,
        context=(
            '<p>La rumeur <strong>circule</strong>.</p><img src=x onerror="alert(1)">'
            '<a href="javascript:alert(1)">lien</a>'
        ),
    )
    assert "<img" not in published["context"] and "javascript:" not in published["context"]
    assert "<strong>circule</strong>" in published["context"]
    detail = client.get(f"{API}/public/fact-checks/{published['slug']}").json()
    assert detail["context"] == published["context"]
    team_list = client.get(f"{API}/fact-checks", headers=chief).json()
    assert team_list["items"][0]["views"] == 1
    assert team_list["items"][0]["conclusion"] == COMPLETE["conclusion"]


def test_author_name_sent_by_the_form_is_accepted(client):
    """Le formulaire envoie toujours authorName (rempli ou vide) : la création ne doit pas échouer."""
    create_user("writer@example.com")
    writer = auth_headers(client, "writer@example.com")

    named = client.post(f"{API}/publications", json={**GUIDE, "authorName": "Rédaction SaoCheck"}, headers=writer)
    assert named.status_code == 201, named.text
    assert named.json()["authorName"] == "Rédaction SaoCheck"

    other_guide = {**GUIDE, "title": "Un autre guide de vérification", "authorName": None}
    empty = client.post(f"{API}/publications", json=other_guide, headers=writer)
    assert empty.status_code == 201, empty.text
    assert empty.json()["authorName"] == "Test User"
