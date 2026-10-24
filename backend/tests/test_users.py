from tests.conftest import API, PASSWORD, create_user


def test_only_administrators_manage_users(client, analyst_headers):
    assert client.get(f"{API}/users", headers=analyst_headers).status_code == 403
    assert client.get(f"{API}/users").status_code == 401


def test_admin_activates_a_pending_account(client, admin_headers):
    pending = create_user("new@example.com", status="pending")
    response = client.patch(f"{API}/users/{pending.id}", json={"status": "active"}, headers=admin_headers)
    assert response.status_code == 200
    assert client.post(f"{API}/auth/login", json={"email": "new@example.com", "password": PASSWORD}).status_code == 200


def test_admin_cannot_demote_or_disable_themselves(client, admin_headers):
    me = client.get(f"{API}/auth/me", headers=admin_headers).json()
    assert client.patch(f"{API}/users/{me['id']}", json={"role": "analyst"}, headers=admin_headers).status_code == 400
    assert (
        client.patch(f"{API}/users/{me['id']}", json={"status": "disabled"}, headers=admin_headers).status_code == 400
    )
    assert client.delete(f"{API}/users/{me['id']}", headers=admin_headers).status_code == 400


def test_list_users_is_paginated(client, admin_headers):
    for index in range(3):
        create_user(f"user{index}@example.com")
    response = client.get(f"{API}/users", params={"limit": 2}, headers=admin_headers)
    body = response.json()
    assert len(body["items"]) == 2
    assert body["total"] == 4
    assert client.get(f"{API}/users", params={"limit": 1000}, headers=admin_headers).status_code == 422


def test_create_user_rejects_duplicate_email(client, admin_headers):
    payload = {"full_name": "Dup", "email": "dup@example.com", "password": PASSWORD}
    assert client.post(f"{API}/users", json=payload, headers=admin_headers).status_code == 201
    assert client.post(f"{API}/users", json=payload, headers=admin_headers).status_code == 409
