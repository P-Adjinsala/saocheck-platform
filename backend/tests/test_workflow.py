from tests.conftest import API

SOURCE = {"name": "Tchad Infos", "type": "website", "url": "https://example.org", "platform": "website"}


def test_sources_are_managed_by_administrators(client, admin_headers, analyst_headers):
    assert client.post(f"{API}/sources", json=SOURCE, headers=analyst_headers).status_code == 403
    created = client.post(f"{API}/sources", json=SOURCE, headers=admin_headers)
    assert created.status_code == 201
    source_id = created.json()["id"]

    listing = client.get(f"{API}/sources", params={"search": "tchad"}, headers=analyst_headers).json()
    assert listing["total"] == 1

    assert (
        client.patch(f"{API}/sources/{source_id}", json={"region": "N'Djamena"}, headers=admin_headers).json()["region"]
        == "N'Djamena"
    )
    assert client.delete(f"{API}/sources/{source_id}", headers=admin_headers).status_code == 204
    assert client.get(f"{API}/sources", params={"is_active": True}, headers=analyst_headers).json()["total"] == 0


def test_source_url_must_be_valid(client, admin_headers):
    response = client.post(f"{API}/sources", json={**SOURCE, "url": "pas une url"}, headers=admin_headers)
    assert response.status_code == 422


def test_duplicate_content_returns_conflict(client, admin_headers):
    source_id = client.post(f"{API}/sources", json=SOURCE, headers=admin_headers).json()["id"]
    content = {"source_id": source_id, "text": "Une publication", "external_id": "post-1"}
    assert client.post(f"{API}/contents", json=content, headers=admin_headers).status_code == 201
    assert client.post(f"{API}/contents", json=content, headers=admin_headers).status_code == 409


def test_claim_and_investigation_lifecycle(client, analyst_headers):
    claim = client.post(f"{API}/claims", json={"claim_text": "Une affirmation à vérifier"}, headers=analyst_headers)
    assert claim.status_code == 201
    claim_id = claim.json()["id"]

    assert (
        client.patch(f"{API}/claims/{claim_id}", json={"status": "in_review"}, headers=analyst_headers).json()["status"]
        == "in_review"
    )
    assert (
        client.patch(f"{API}/claims/{claim_id}", json={"status": "n'importe quoi"}, headers=analyst_headers).status_code
        == 422
    )

    investigation = client.post(f"{API}/investigations", json={"claim_id": claim_id}, headers=analyst_headers).json()
    closed = client.patch(
        f"{API}/investigations/{investigation['id']}", json={"status": "closed"}, headers=analyst_headers
    ).json()
    assert closed["closed_at"] is not None
    reopened = client.patch(
        f"{API}/investigations/{investigation['id']}", json={"status": "open"}, headers=analyst_headers
    ).json()
    assert reopened["closed_at"] is None

    stats = client.get(f"{API}/dashboard/stats", headers=analyst_headers).json()
    assert stats["open_investigations"] == 1
