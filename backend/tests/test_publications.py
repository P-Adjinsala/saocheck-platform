"""Cours EMI, articles et rapports ; HTML nettoyé des fact-checks."""

from tests.conftest import API, auth_headers, create_user
from tests.test_fact_checks import COMPLETE, publish_new, team

INTRO = "<p>Une image peut être vraie et pourtant trompeuse.</p><script>alert(1)</script>"
GUIDE = {
    "type": "cours",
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

    # Brouillons invisibles ; plus de relecture : le rédacteur publie directement.
    assert client.get(f"{API}/public/publications").json() == []
    assert (
        client.post(f"{API}/publications/{guide['id']}/status", json={"status": "review"}, headers=writer).status_code
        == 422
    )
    published = client.post(
        f"{API}/publications/{guide['id']}/status", json={"status": "published"}, headers=writer
    ).json()
    assert published["status"] == "published"
    assert published["publishedAt"] is not None

    cards = client.get(f"{API}/public/publications", params={"category": "verifier"}).json()
    assert [card["slug"] for card in cards] == [guide["slug"]]
    detail = client.get(f"{API}/public/publications/{guide['slug']}").json()
    assert detail["content"]["blocks"][0]["title"] == "Faire une recherche inversée"
    client.get(f"{API}/public/publications/{guide['slug']}")
    assert client.get(f"{API}/publications/{guide['id']}", headers=editor).json()["views"] == 2

    # En ligne : l'auteur ou un éditeur modifie (pas un autre membre), et l'adresse ne change plus.
    create_user("other@example.com")
    other = auth_headers(client, "other@example.com")
    summary = {"summary": "Nouveau résumé assez long pour les cartes."}
    assert client.patch(f"{API}/publications/{guide['id']}", json=summary, headers=other).status_code == 403
    assert client.patch(f"{API}/publications/{guide['id']}", json=summary, headers=writer).status_code == 200
    assert (
        client.post(f"{API}/publications/{guide['id']}/status", json={"status": "archived"}, headers=other).status_code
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


def test_report_and_course_carry_downloadable_documents(client):
    create_user("writer@example.com")
    writer = auth_headers(client, "writer@example.com")
    pdf = client.post(
        f"{API}/media/documents", headers=writer, files={"file": ("Rapport 2026.pdf", b"%PDF-1.7\n" + b"0" * 64)}
    ).json()
    assert pdf["format"] == "pdf" and pdf["name"] == "Rapport 2026"
    report = client.post(
        f"{API}/publications",
        json={"type": "rapport", "title": "Rapport annuel 2026", "content": {"attachments": [pdf]}},
        headers=writer,
    )
    assert report.status_code == 201, report.text
    assert report.json()["content"]["attachments"][0]["url"] == pdf["url"]

    # Seules les adresses de documents enregistrés par la plateforme sont acceptées.
    outside = {**pdf, "url": "https://example.org/malware.pdf"}
    assert (
        client.post(
            f"{API}/publications",
            json={"type": "cours", "title": "Cours avec un lien externe", "content": {"attachments": [outside]}},
            headers=writer,
        ).status_code
        == 422
    )
