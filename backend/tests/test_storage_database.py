"""Fichiers rangés dans PostgreSQL (STORAGE_BACKEND=database), pour les hébergeurs sans disque durable."""

import pytest
from sqlalchemy import func, select

from app.core.config import settings
from app.core.database import SessionLocal
from app.models import StoredBlob
from tests.conftest import API
from tests.test_public_forms import PDF, PNG, SUBMISSION


@pytest.fixture(autouse=True)
def database_storage(monkeypatch):
    monkeypatch.setattr(settings, "STORAGE_BACKEND", "database")


def stored_count() -> int:
    with SessionLocal() as db:
        return db.scalar(select(func.count()).select_from(StoredBlob)) or 0


def test_image_is_kept_in_the_database_and_served(client, analyst_headers, upload_dir):
    response = client.post(
        f"{API}/media/images", headers=analyst_headers, files={"file": ("photo.png", PNG, "image/png")}
    )
    assert response.status_code == 201, response.text
    image = client.get(response.json()["url"])
    assert image.status_code == 200
    assert image.content == PNG
    assert image.headers["content-type"] == "image/png"
    assert "immutable" in image.headers["cache-control"]
    assert stored_count() == 1
    assert not upload_dir.exists() or not list(upload_dir.rglob("*.*"))


def test_attachments_are_downloaded_from_the_database(client, analyst_headers):
    files = [("files", ("capture d'écran.png", PNG, "image/png")), ("files", ("document.pdf", PDF, "application/pdf"))]
    assert client.post(f"{API}/public/submissions", data=SUBMISSION, files=files).status_code == 202
    assert stored_count() == 2

    submission = client.get(f"{API}/inbox/submissions", headers=analyst_headers).json()["items"][0]
    for item in submission["files"]:
        download = client.get(f"{API}/inbox/submissions/{submission['id']}/files/{item['id']}", headers=analyst_headers)
        assert download.status_code == 200
        assert download.headers["content-disposition"].startswith("attachment")
        assert download.content in (PNG, PDF)


def test_rejected_or_oversized_files_leave_nothing(client, monkeypatch):
    disguised = [("files", ("photo.png", PNG, "image/png")), ("files", ("photo.jpg", b"MZ\x90\x00 exe", "image/jpeg"))]
    assert client.post(f"{API}/public/submissions", data=SUBMISSION, files=disguised).status_code == 422
    assert stored_count() == 0

    monkeypatch.setattr(settings, "MAX_UPLOAD_MB", 1)
    big = PNG + b"\x00" * (1024 * 1024 + 10)
    response = client.post(
        f"{API}/public/submissions", data=SUBMISSION, files=[("files", ("big.png", big, "image/png"))]
    )
    assert response.status_code == 422
    assert stored_count() == 0


def test_unknown_file_is_not_found(client):
    assert client.get(f"{API}/public/media/{'0' * 32}.png").status_code == 404
