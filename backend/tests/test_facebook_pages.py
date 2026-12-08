"""Pages Facebook de médias tchadiens ajoutées à la veille (migration 0008)."""

from sqlalchemy import func, select

from app.core.database import SessionLocal
from app.models.source import Source
from app.services.collection import is_collectable
from app.services.facebook_pages import FACEBOOK_PAGES, add_facebook_pages, page_identifier
from tests.conftest import API


def test_identifier_of_a_page():
    assert page_identifier("https://www.facebook.com/profile.php?id=61578671421022") == "61578671421022"
    assert page_identifier("https://www.facebook.com/Tchad.Kalam2") == "Tchad.Kalam2"


def test_pages_are_added_once_and_listed(client, admin_headers):
    with SessionLocal() as db:
        db.query(Source).delete()
        db.commit()
        db.add(Source(name="Déjà suivie", type="social_media", platform="facebook", url=FACEBOOK_PAGES[0][1]))
        db.commit()

        added = add_facebook_pages(db)
        assert len(added) == len(FACEBOOK_PAGES) - 1  # la page déjà présente n'est pas dupliquée
        assert add_facebook_pages(db) == []  # relancer ne change rien
        assert db.scalar(select(func.count(Source.id))) == len(FACEBOOK_PAGES)
        # La collecte intégrée ne lit que les flux RSS : ces pages attendent un collecteur externe.
        assert not any(is_collectable(source) for source in added)

    sources = client.get(f"{API}/sources", params={"limit": 100}, headers=admin_headers).json()["items"]
    manara = next(source for source in sources if source["name"] == "Manara TV")
    assert manara["platform"] == "facebook" and manara["identifier"] == "mrtvtchad" and manara["active"]
