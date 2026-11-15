from tests.conftest import API

PNG = b"\x89PNG\r\n\x1a\n" + b"\x00" * 64


def test_editor_uploads_an_image_served_publicly(client, analyst_headers):
    response = client.post(
        f"{API}/media/images", headers=analyst_headers, files={"file": ("photo.png", PNG, "image/png")}
    )
    assert response.status_code == 201, response.text
    url = response.json()["url"]
    assert url.startswith("http") and "/public/media/" in url

    image = client.get(url)
    assert image.status_code == 200
    assert image.headers["content-type"] == "image/png"
    assert image.headers["x-content-type-options"] == "nosniff"
    assert image.content == PNG


def test_upload_requires_an_account_and_a_real_image(client, analyst_headers):
    assert client.post(f"{API}/media/images", files={"file": ("a.png", PNG, "image/png")}).status_code == 401
    fake = client.post(
        f"{API}/media/images", headers=analyst_headers, files={"file": ("a.png", b"<svg onload=alert(1)>", "image/png")}
    )
    assert fake.status_code == 422


def test_media_names_cannot_escape_the_folder(client):
    assert client.get(f"{API}/public/media/..%2F..%2Fetc%2Fpasswd").status_code == 404
    assert client.get(f"{API}/public/media/{'0' * 32}.png").status_code == 404


def test_image_address_uses_the_public_api_url_when_relayed(client, analyst_headers, monkeypatch):
    from app.core.config import settings

    monkeypatch.setattr(settings, "PUBLIC_API_URL", "https://saocheck-demo.netlify.app/api/v1/")
    response = client.post(
        f"{API}/media/images", headers=analyst_headers, files={"file": ("photo.png", PNG, "image/png")}
    )
    assert response.status_code == 201, response.text
    url = response.json()["url"]
    assert url.startswith("https://saocheck-demo.netlify.app/api/v1/public/media/")
    assert client.get(url.replace("https://saocheck-demo.netlify.app", "")).content == PNG
