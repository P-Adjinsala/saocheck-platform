"""Cours d'exemple de l'espace EMI importés dans la base (migration 0007)."""

from app.core.database import SessionLocal
from app.models.publication import Publication
from app.services.emi_courses import import_emi_courses
from tests.conftest import API, auth_headers, create_user

BASE = "https://site.example/api/v1"


def test_import_creates_published_courses_with_photos_once(client):
    with SessionLocal() as db:
        db.query(Publication).delete()  # la migration 0007 les a déjà importés en créant la base de test
        db.commit()
        created = import_emi_courses(db, BASE)
        db.commit()
    assert len(created) == 8 and created[0] == "comprendre-la-desinformation"

    cards = client.get(f"{API}/public/publications", params={"type": "cours"}).json()
    assert [card["slug"] for card in cards] == created  # même ordre que sur le site
    first = cards[0]
    assert first["moduleCount"] == 4 and first["words"] > 300
    assert first["image"]["url"].startswith(f"{BASE}/public/media/") and first["image"]["alt"]

    course = client.get(f"{API}/public/publications/reconnaitre-une-manipulation").json()
    html = "".join(block["paras"] for block in course["content"]["blocks"])
    assert 'class="is-chart chart-column"' in html and "{{media:" not in html

    # La photo est servie comme une image envoyée depuis l'éditeur.
    filename = first["image"]["url"].rsplit("/", 1)[-1]
    photo = client.get(f"{API}/public/media/{filename}")
    assert photo.status_code == 200 and photo.headers["content-type"] == "image/jpeg"

    # Visible et modifiable dans le tableau de bord ; un nouvel import ne remplace rien.
    create_user("editor@example.org", role="mediaEditor")
    headers = auth_headers(client, "editor@example.org")
    team = client.get(f"{API}/publications", params={"type": "cours"}, headers=headers)
    assert team.json()["total"] == 8
    assert all(item["missingForPublication"] == [] for item in team.json()["items"])
    with SessionLocal() as db:
        assert import_emi_courses(db, BASE) == []


def test_guide_and_resource_types_are_refused(client):
    create_user("writer@example.org", role="mediaEditor")
    response = client.post(
        f"{API}/publications",
        json={"type": "guide", "title": "Un ancien guide"},
        headers=auth_headers(client, "writer@example.org"),
    )
    assert response.status_code == 422


def test_parcours_upgrade_keeps_the_team_choices(client):
    """Migration 0011 : les cours d'exemple deviennent des parcours ; image, rubrique et documents joints restent."""
    from app.services.emi_courses import upgrade_emi_parcours

    with SessionLocal() as db:
        db.query(Publication).delete()
        db.commit()
        import_emi_courses(db, BASE)
        course = db.query(Publication).filter_by(slug="verifier-une-image").one()
        image = course.image
        document = {
            "url": f"{BASE}/public/documents/{'a' * 32}.pdf",
            "name": "Fiche pratique",
            "size": 1200,
            "format": "pdf",
        }
        course.content = {**course.content, "attachments": [document]}
        course.category = "comprendre"
        db.commit()
        updated = upgrade_emi_parcours(db, BASE)
        db.commit()
    assert len(updated) == 8

    detail = client.get(f"{API}/public/publications/verifier-une-image").json()
    content = detail["content"]
    assert content["attachments"] == [document]
    assert detail["image"] == image and detail["category"] == "comprendre"
    assert content["course"]["sheet"]["duration"] and len(content["course"]["objectives"]) >= 6
    quiz = content["course"]["quiz"]
    assert len(quiz) == 10 and all(0 <= q["answer"] < len(q["options"]) for q in quiz)
    assert content["course"]["trainerGuide"] and content["course"]["practical"]
    assert all(block["duration"] and block["subs"] for block in content["blocks"])
    html = str(content)
    assert "{{media:" not in html and 'class="is-case"' in html and f"{BASE}/public/media/" in html

    cards = client.get(f"{API}/public/publications", params={"type": "cours"}).json()
    first = next(card for card in cards if card["slug"] == "comprendre-la-desinformation")
    assert first["duration"] == "4 à 6 heures" and first["moduleCount"] == 4


def test_quiz_answer_must_be_one_of_the_options(client):
    create_user("editor@example.org", role="mediaEditor")
    headers = auth_headers(client, "editor@example.org")
    bad = {
        "type": "cours",
        "title": "Cours avec un quiz incohérent",
        "content": {"course": {"quiz": [{"question": "Q ?", "options": ["a", "b"], "answer": 3}]}},
    }
    assert client.post(f"{API}/publications", json=bad, headers=headers).status_code == 422
