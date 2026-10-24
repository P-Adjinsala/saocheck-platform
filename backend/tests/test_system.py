import pytest
from alembic.config import Config
from pydantic import ValidationError

from alembic import command
from app.core.config import Settings
from app.main import app
from tests.conftest import API


def test_health(client):
    assert client.get(f"{API}/health").json()["status"] == "ok"
    response = client.get(f"{API}/health/database")
    assert response.status_code == 200
    assert response.json()["database"] == "connected"


def test_routes_have_a_single_prefix():
    paths = app.openapi()["paths"]
    for resource in ["claims", "contents", "investigations", "dashboard"]:
        assert not any(f"/{resource}/{resource}" in path for path in paths), resource
    assert f"{API}/claims" in paths
    assert f"{API}/dashboard/stats" in paths


def test_migrations_match_models():
    # Échoue si un modèle a changé sans migration correspondante.
    command.check(Config("alembic.ini"))


def test_production_refuses_unsafe_settings():
    with pytest.raises(ValidationError):
        Settings(APP_ENV="production", SECRET_KEY="change-me", _env_file=None)
    with pytest.raises(ValidationError):
        Settings(APP_ENV="production", SECRET_KEY="x" * 40, DEBUG=True, _env_file=None)
    assert Settings(APP_ENV="production", SECRET_KEY="x" * 40, _env_file=None).is_production


def test_cors_origins_from_comma_separated_string(monkeypatch):
    monkeypatch.setenv("CORS_ORIGINS", "https://saocheck.org, https://www.saocheck.org")
    assert Settings(_env_file=None).CORS_ORIGINS == ["https://saocheck.org", "https://www.saocheck.org"]


def test_database_url_escapes_special_characters():
    url = Settings(POSTGRES_PASSWORD="p@ss:w/rd%", _env_file=None).DATABASE_URL
    assert url.password == "p@ss:w/rd%"
