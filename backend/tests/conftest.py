"""
Les tests tournent sur une vraie base PostgreSQL dédiée (par défaut « saocheck_test »),
jamais sur la base de travail. Le schéma est créé par les migrations Alembic,
ce qui vérifie aussi qu'elles fonctionnent.
"""

import os

os.environ.setdefault("APP_ENV", "test")
os.environ.setdefault("POSTGRES_DB", "saocheck_test")
os.environ.setdefault("SECRET_KEY", "test-secret-key-for-the-automated-test-suite")
os.environ.setdefault("NOTIFY_EMAILS", "")
os.environ.setdefault("SMTP_HOST", "")
# Comparaison lexicale : les tests ne téléchargent pas de modèle de phrases.
os.environ.setdefault("AI_EMBEDDING_MODEL", "hashing")

import pytest  # noqa: E402
from alembic.config import Config  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import text  # noqa: E402

from alembic import command  # noqa: E402
from app.core.config import settings  # noqa: E402
from app.core.database import Base, SessionLocal, engine  # noqa: E402
from app.core.rate_limit import limiter  # noqa: E402
from app.core.security import hash_password  # noqa: E402
from app.main import app  # noqa: E402
from app.models.user import User  # noqa: E402

assert settings.POSTGRES_DB.endswith("_test"), "Les tests doivent utiliser une base dont le nom finit par _test."

API = settings.API_V1_PREFIX
PASSWORD = "password123"


@pytest.fixture(scope="session", autouse=True)
def database():
    with engine.begin() as connection:
        connection.execute(text("DROP SCHEMA public CASCADE; CREATE SCHEMA public;"))
    command.upgrade(Config("alembic.ini"), "head")
    yield


@pytest.fixture(autouse=True)
def ai_models_dir(tmp_path, monkeypatch):
    """Chaque test part sans classifieurs entraînés (jamais ceux du dossier de travail)."""
    from app.ai.classifiers import reset_classifiers

    monkeypatch.setattr(settings, "AI_MODELS_DIR", str(tmp_path / "ai_models"))
    reset_classifiers()
    yield tmp_path / "ai_models"
    reset_classifiers()


@pytest.fixture(autouse=True)
def upload_dir(tmp_path, monkeypatch):
    monkeypatch.setattr(settings, "UPLOAD_DIR", str(tmp_path / "uploads"))
    return tmp_path / "uploads"


@pytest.fixture(autouse=True)
def clean_tables():
    limiter.reset()
    yield
    tables = ", ".join(table.name for table in reversed(Base.metadata.sorted_tables))
    with engine.begin() as connection:
        connection.execute(text(f"TRUNCATE {tables} CASCADE"))


@pytest.fixture
def client() -> TestClient:
    return TestClient(app)


def create_user(email: str, role: str = "analyst", status: str = "active") -> User:
    with SessionLocal() as db:
        user = User(full_name="Test User", email=email, password_hash=hash_password(PASSWORD), role=role, status=status)
        db.add(user)
        db.commit()
        db.refresh(user)
        return user


def auth_headers(client: TestClient, email: str) -> dict[str, str]:
    response = client.post(f"{API}/auth/login", json={"email": email, "password": PASSWORD})
    assert response.status_code == 200, response.text
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


@pytest.fixture
def admin_headers(client: TestClient) -> dict[str, str]:
    create_user("admin@example.com", role="administrator")
    return auth_headers(client, "admin@example.com")


@pytest.fixture
def analyst_headers(client: TestClient) -> dict[str, str]:
    create_user("analyst@example.com")
    return auth_headers(client, "analyst@example.com")
