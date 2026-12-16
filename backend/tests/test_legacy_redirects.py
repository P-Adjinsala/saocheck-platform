"""Redirection des adresses de l'ancien site WordPress vers les vérifications de la plateforme."""

import json
from pathlib import Path

from sqlalchemy import select

from app.core.database import SessionLocal
from app.core.legacy import legacy_candidates, normalize_legacy_path
from app.models.fact_check import FactCheck
from scripts.import_fact_checks import ImportedFactCheck, import_items
from scripts.legacy_redirects import OldPage, match, read_files
from tests.conftest import API

WXR = """<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:wp="http://wordpress.org/export/1.2/">
  <channel>
    <item>
      <title>Faux : un ancien titre repris tel quel</title>
      <link>https://www.saocheck.org/2024/05/ancien-titre/</link>
      <wp:post_name>ancien-titre</wp:post_name>
      <wp:post_type>post</wp:post_type>
      <wp:status>publish</wp:status>
    </item>
    <item>
      <title>À propos</title>
      <link>https://www.saocheck.org/a-propos/</link>
      <wp:post_name>a-propos</wp:post_name>
      <wp:post_type>page</wp:post_type>
      <wp:status>publish</wp:status>
    </item>
  </channel>
</rss>
"""

SITEMAP = """<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://www.saocheck.org/</loc></url>
  <url><loc>https://www.saocheck.org/2024/06/{slug}/</loc></url>
  <url><loc>https://www.saocheck.org/2024/07/inconnu/</loc></url>
</urlset>
"""


def test_paths_are_compared_in_one_form():
    assert normalize_legacy_path("https://www.saocheck.org/2024/05/Mon-Article/?amp=1#haut") == "/2024/05/mon-article"
    assert normalize_legacy_path("/2024/05/caf%C3%A9//") == "/2024/05/café"
    assert normalize_legacy_path("/") == "/"
    assert legacy_candidates("/2024/05/Ancien/") == ["/2024/05/Ancien/", "/2024/05/ancien", "/2024/05/ancien/"]


def _import_sample(legacy_path: str | None = None) -> list[dict]:
    data = json.loads(Path("scripts/sample_fact_checks.json").read_text(encoding="utf-8"))
    if legacy_path:
        data[0]["legacyPath"] = legacy_path
    import_items([ImportedFactCheck.model_validate(entry) for entry in data])
    return data


def test_old_address_redirects_to_its_fact_check(client):
    data = _import_sample("https://www.saocheck.org/2024/05/Ancien-Article/")
    slug = data[0]["slug"]

    with SessionLocal() as db:
        stored = db.scalar(select(FactCheck.legacy_path).where(FactCheck.slug == slug))
    assert stored == "/2024/05/ancien-article"

    # Le serveur web envoie l'adresse demandée dans un en-tête ; le « / » final et la casse n'y changent rien.
    response = client.get(
        f"{API}/public/legacy-redirect", headers={"X-Legacy-Path": "/2024/05/ANCIEN-ARTICLE/"}, follow_redirects=False
    )
    assert response.status_code == 301
    assert response.headers["location"] == f"/verifications/{slug}"

    by_query = client.get(
        f"{API}/public/legacy-redirect", params={"path": "/2024/05/ancien-article"}, follow_redirects=False
    )
    assert by_query.status_code == 301
    assert client.get(f"{API}/public/redirects", params={"path": "/2024/05/ancien-article/"}).json() == {"slug": slug}

    assert (
        client.get(f"{API}/public/legacy-redirect", headers={"X-Legacy-Path": "/2024/07/inconnu/"}).status_code == 404
    )
    assert client.get(f"{API}/public/legacy-redirect").status_code == 404


def test_unpublished_fact_check_is_not_a_redirect_target(client):
    data = _import_sample("/2024/05/brouillon/")
    with SessionLocal() as db:
        fact_check = db.scalar(select(FactCheck).where(FactCheck.slug == data[0]["slug"]))
        fact_check.status = "unpublished"
        db.commit()
    assert (
        client.get(f"{API}/public/legacy-redirect", headers={"X-Legacy-Path": "/2024/05/brouillon"}).status_code == 404
    )


def test_wordpress_files_are_matched_by_csv_slug_and_title(tmp_path):
    export = tmp_path / "export.xml"
    export.write_text(WXR, encoding="utf-8")
    sitemap = tmp_path / "post-sitemap.xml"
    sitemap.write_text(SITEMAP.format(slug="meme-slug"), encoding="utf-8")
    associations = tmp_path / "associations.csv"
    associations.write_text("ancienne_adresse,slug\n/2024/07/inconnu/,choisi-a-la-main\n", encoding="utf-8")

    pages = read_files([export, sitemap, associations])
    # Les pages WordPress (type « page ») et l'accueil ne sont pas reprises.
    assert sorted(page.path for page in pages) == ["/2024/05/ancien-titre", "/2024/06/meme-slug", "/2024/07/inconnu"]
    assert next(page for page in pages if page.path == "/2024/07/inconnu").from_csv

    fact_checks = [
        FactCheck(slug="faux-un-ancien-titre-repris-tel-quel", title="Faux : un ancien titre repris tel quel"),
        FactCheck(slug="meme-slug", title="Un autre titre"),
        FactCheck(slug="choisi-a-la-main", title="Encore un autre"),
    ]
    matched, unmatched = match(pages, fact_checks)
    assert {path: fact_check.slug for path, fact_check in matched.items()} == {
        "/2024/05/ancien-titre": "faux-un-ancien-titre-repris-tel-quel",
        "/2024/06/meme-slug": "meme-slug",
        "/2024/07/inconnu": "choisi-a-la-main",
    }
    assert unmatched == []

    _, missing = match([OldPage(path="/2024/08/absent")], fact_checks)
    assert [page.path for page in missing] == ["/2024/08/absent"]
