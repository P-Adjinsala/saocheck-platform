from tests.conftest import API, PASSWORD, auth_headers, create_user


def test_register_creates_pending_account_that_cannot_log_in(client):
    response = client.post(
        f"{API}/auth/register", json={"full_name": "Awa", "email": "Awa@Example.com", "password": PASSWORD}
    )
    assert response.status_code == 201
    body = response.json()
    assert body["status"] == "pending"
    assert body["role"] == "analyst"
    assert body["email"] == "awa@example.com"
    assert "access_token" not in body

    login = client.post(f"{API}/auth/login", json={"email": "awa@example.com", "password": PASSWORD})
    assert login.status_code == 403
    assert login.json()["detail"] == "Compte en attente de validation"


def test_register_ignores_requested_role(client):
    response = client.post(
        f"{API}/auth/register",
        json={"full_name": "Eve", "email": "eve@example.com", "password": PASSWORD, "role": "administrator"},
    )
    assert response.json()["role"] == "analyst"


def test_register_rejects_duplicate_email(client):
    create_user("taken@example.com")
    response = client.post(
        f"{API}/auth/register", json={"full_name": "Xavier", "email": "TAKEN@example.com", "password": PASSWORD}
    )
    assert response.status_code == 409


def test_password_longer_than_72_bytes_is_rejected(client):
    response = client.post(
        f"{API}/auth/register", json={"full_name": "Long", "email": "l@example.com", "password": "é" * 40}
    )
    assert response.status_code == 422


def test_login_and_me(client):
    create_user("me@example.com")
    headers = auth_headers(client, "me@example.com")
    response = client.get(f"{API}/auth/me", headers=headers)
    assert response.status_code == 200
    assert response.json()["email"] == "me@example.com"


def test_wrong_password_and_unknown_user_get_the_same_answer(client):
    create_user("known@example.com")
    wrong = client.post(f"{API}/auth/login", json={"email": "known@example.com", "password": "bad-password"})
    unknown = client.post(f"{API}/auth/login", json={"email": "nobody@example.com", "password": "bad-password"})
    assert wrong.status_code == unknown.status_code == 401
    assert wrong.json() == unknown.json()


def test_disabled_user_cannot_log_in_or_use_old_token(client):
    user = create_user("gone@example.com")
    headers = auth_headers(client, "gone@example.com")
    create_user("boss@example.com", role="administrator")
    admin = auth_headers(client, "boss@example.com")

    # Un compte déjà utilisé ne se supprime pas : il se désactive.
    assert client.delete(f"{API}/users/{user.id}", headers=admin).status_code == 409
    assert client.patch(f"{API}/users/{user.id}", json={"status": "disabled"}, headers=admin).status_code == 200
    assert client.get(f"{API}/auth/me", headers=headers).status_code == 401
    assert client.post(f"{API}/auth/login", json={"email": "gone@example.com", "password": PASSWORD}).status_code == 403


def test_invalid_or_missing_token(client):
    assert client.get(f"{API}/auth/me").status_code == 401
    assert client.get(f"{API}/auth/me", headers={"Authorization": "Bearer not-a-token"}).status_code == 401


def test_login_attempts_are_rate_limited(client):
    payload = {"email": "nobody@example.com", "password": "wrong-password"}
    for _ in range(10):  # LOGIN_RATE_LIMIT_PER_MINUTE
        assert client.post(f"{API}/auth/login", json=payload).status_code == 401
    response = client.post(f"{API}/auth/login", json=payload)
    assert response.status_code == 429
    assert "connexion" in response.json()["detail"]


def test_pending_accounts_are_counted_for_administrators_only(client, admin_headers, analyst_headers, monkeypatch):
    from app.api.endpoints import auth

    sent = []
    monkeypatch.setattr(auth, "notify_team", lambda kind, item_id: sent.append(kind))
    client.post(f"{API}/auth/register", json={"full_name": "Denis", "email": "denis@example.com", "password": PASSWORD})

    assert sent == ["account"]
    assert client.get(f"{API}/dashboard/stats", headers=admin_headers).json()["pending_accounts"] == 1
    assert client.get(f"{API}/dashboard/stats", headers=analyst_headers).json()["pending_accounts"] == 0
