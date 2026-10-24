"""Profil, mot de passe, invitations et gestion des membres (pages Paramètres et Administration)."""

from urllib.parse import parse_qs, urlparse

import pytest

from app.api.endpoints import auth as auth_endpoints
from tests.conftest import API, PASSWORD, auth_headers, create_user

AVATAR = "data:image/png;base64,iVBORw0KGgo="


def token_from(link: str) -> str:
    return parse_qs(urlparse(link).query)["token"][0]


@pytest.fixture
def sent_links(monkeypatch):
    """Capture les liens envoyés par e-mail (l'envoi est désactivé pendant les tests)."""
    links: list[tuple[str, str]] = []
    monkeypatch.setattr(
        auth_endpoints, "send_password_link", lambda email, name, link, purpose: links.append((email, link))
    )
    return links


def test_profile_update_and_preferences(client, analyst_headers):
    response = client.patch(
        f"{API}/auth/me",
        json={
            "full_name": "  Amina Hassan ",
            "phone": "+235 66 00 00 00",
            "organization": "SaoCheck",
            "bio": "Fact-checkeuse",
            "avatar": AVATAR,
            "preferences": {"language": "ar", "notifications": {"realtime": False, "critical": True, "weekly": True}},
        },
        headers=analyst_headers,
    )
    assert response.status_code == 200, response.text
    me = client.get(f"{API}/auth/me", headers=analyst_headers).json()
    assert me["full_name"] == "Amina Hassan"
    assert me["avatar"] == AVATAR
    assert me["preferences"]["language"] == "ar"
    assert me["preferences"]["notifications"]["weekly"] is True
    assert me["last_login_at"] is not None

    # Photo retirée ; une image d'un autre format ou un script est refusé.
    assert client.patch(f"{API}/auth/me", json={"avatar": ""}, headers=analyst_headers).json()["avatar"] is None
    bad = client.patch(f"{API}/auth/me", json={"avatar": "data:text/html;base64,PHNjcmlwdD4="}, headers=analyst_headers)
    assert bad.status_code == 422
    # Le rôle ne se modifie pas depuis son profil.
    client.patch(f"{API}/auth/me", json={"role": "administrator"}, headers=analyst_headers)
    assert client.get(f"{API}/auth/me", headers=analyst_headers).json()["role"] == "analyst"


def test_password_change_closes_other_sessions(client):
    create_user("me@example.com")
    old_session = auth_headers(client, "me@example.com")

    wrong = client.post(
        f"{API}/auth/me/password",
        json={"current_password": "nope-nope", "new_password": "new-password-1"},
        headers=old_session,
    )
    assert wrong.status_code == 400

    import time

    time.sleep(1.1)  # les jetons sont datés à la seconde
    changed = client.post(
        f"{API}/auth/me/password",
        json={"current_password": PASSWORD, "new_password": "new-password-1"},
        headers=old_session,
    )
    assert changed.status_code == 204
    assert client.get(f"{API}/auth/me", headers=old_session).status_code == 401
    login = client.post(f"{API}/auth/login", json={"email": "me@example.com", "password": "new-password-1"})
    assert login.status_code == 200
    token = login.json()["access_token"]
    assert client.get(f"{API}/auth/me", headers={"Authorization": f"Bearer {token}"}).status_code == 200


def test_forgot_and_reset_password(client, sent_links):
    create_user("forgot@example.com")
    # Même réponse pour une adresse inconnue : rien n'est révélé.
    assert client.post(f"{API}/auth/password/forgot", json={"email": "unknown@example.com"}).status_code == 202
    assert sent_links == []
    assert client.post(f"{API}/auth/password/forgot", json={"email": "forgot@example.com"}).status_code == 202
    assert len(sent_links) == 1
    token = token_from(sent_links[0][1])

    assert client.post(f"{API}/auth/password/reset", json={"token": token, "password": "short"}).status_code == 422
    assert (
        client.post(f"{API}/auth/password/reset", json={"token": token, "password": "brand-new-pass"}).status_code
        == 204
    )
    # Le lien ne sert qu'une fois.
    assert (
        client.post(f"{API}/auth/password/reset", json={"token": token, "password": "another-pass-1"}).status_code
        == 400
    )
    assert (
        client.post(f"{API}/auth/login", json={"email": "forgot@example.com", "password": "brand-new-pass"}).status_code
        == 200
    )


def test_invitation_flow(client, admin_headers):
    created = client.post(
        f"{API}/users",
        json={
            "full_name": "Nour Ibrahim",
            "email": "nour@example.com",
            "role": "mediaEditor",
            "access": "invite",
            "job_title": "Éditrice",
        },
        headers=admin_headers,
    )
    assert created.status_code == 201, created.text
    body = created.json()
    assert body["status"] == "pending" and body["has_password"] is False
    # Sans serveur d'e-mail, le lien est rendu à l'administrateur pour qu'il le transmette.
    assert body["invitation"]["sent"] is False
    link = body["invitation"]["link"]
    assert "invitation=1" in link

    # Pas de connexion possible avant d'avoir choisi un mot de passe, ni d'activation sans mot de passe.
    assert (
        client.patch(f"{API}/users/{body['id']}", json={"status": "active"}, headers=admin_headers).status_code == 409
    )

    # Un nouveau lien annule le précédent.
    resent = client.post(f"{API}/users/{body['id']}/invitation", headers=admin_headers).json()
    assert (
        client.post(
            f"{API}/auth/password/reset", json={"token": token_from(link), "password": "my-own-pass"}
        ).status_code
        == 400
    )
    assert (
        client.post(
            f"{API}/auth/password/reset", json={"token": token_from(resent["link"]), "password": "my-own-pass"}
        ).status_code
        == 204
    )
    login = client.post(f"{API}/auth/login", json={"email": "nour@example.com", "password": "my-own-pass"})
    assert login.status_code == 200
    assert login.json()["user"]["role"] == "mediaEditor"
    assert client.post(f"{API}/users/{body['id']}/invitation", headers=admin_headers).status_code == 409


def test_create_with_password_requires_one(client, admin_headers):
    response = client.post(
        f"{API}/users", json={"full_name": "Sans Mot", "email": "x@example.com"}, headers=admin_headers
    )
    assert response.status_code == 422


def test_admin_list_filters_and_deletion_rules(client, admin_headers):
    never_used = create_user("never@example.com", status="pending")
    create_user("editor@example.com", role="mediaEditor")
    auth_headers(client, "editor@example.com")  # a déjà ouvert une session

    listing = client.get(f"{API}/users", params={"role": "mediaEditor"}, headers=admin_headers).json()
    assert [user["email"] for user in listing["items"]] == ["editor@example.com"]
    assert client.get(f"{API}/users", params={"search": "never"}, headers=admin_headers).json()["total"] == 1
    assert client.get(f"{API}/users", params={"status": "pending"}, headers=admin_headers).json()["total"] == 1

    assert client.delete(f"{API}/users/{never_used.id}", headers=admin_headers).status_code == 204
    editor_id = listing["items"][0]["id"]
    assert client.delete(f"{API}/users/{editor_id}", headers=admin_headers).status_code == 409

    # L'administrateur peut fixer un nouveau mot de passe provisoire.
    assert (
        client.patch(f"{API}/users/{editor_id}", json={"password": "temporary-1"}, headers=admin_headers).status_code
        == 200
    )
    assert (
        client.post(f"{API}/auth/login", json={"email": "editor@example.com", "password": "temporary-1"}).status_code
        == 200
    )
