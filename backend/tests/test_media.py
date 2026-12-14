import io
import zipfile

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


def _zip(files: dict[str, str]) -> bytes:
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w") as archive:
        for name, content in files.items():
            archive.writestr(name, content)
    return buffer.getvalue()


DOCX_MAIN = "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"
DOCX = _zip(
    {"[Content_Types].xml": f'<Types><Override ContentType="{DOCX_MAIN}"/></Types>', "word/document.xml": "<w/>"}
)
PDF = b"%PDF-1.7\n" + b"0" * 64


def test_documents_are_uploaded_and_downloaded_as_attachments(client, analyst_headers):
    for name, data, fmt in [("Guide EMI.docx", DOCX, "docx"), ("Rapport.pdf", PDF, "pdf")]:
        response = client.post(f"{API}/media/documents", headers=analyst_headers, files={"file": (name, data)})
        assert response.status_code == 201, response.text
        document = response.json()
        assert document["format"] == fmt and document["size"] == len(data)
        assert "/public/documents/" in document["url"]

        download = client.get(document["url"], params={"name": "Rapport annuel / 2026"})
        assert download.status_code == 200
        assert download.content == data
        assert download.headers["content-disposition"].startswith("attachment;")
        assert "Rapport%20annuel%202026." + fmt in download.headers["content-disposition"]
        assert download.headers["x-content-type-options"] == "nosniff"


def test_only_pdf_and_plain_word_documents_are_accepted(client, analyst_headers):
    macro = _zip(
        {
            "[Content_Types].xml": "<Types>application/vnd.ms-word.document.macroEnabled.main+xml</Types>",
            "word/document.xml": "<w/>",
            "word/vbaProject.bin": "x",
        }
    )
    refused = [
        ("macro.docm", macro),
        ("archive.docx", _zip({"a.txt": "x"})),
        ("ancien.doc", b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1" + b"0" * 64),
        ("image.png", PNG),
    ]
    for name, data in refused:
        response = client.post(f"{API}/media/documents", headers=analyst_headers, files={"file": (name, data)})
        assert response.status_code == 422, name
    assert client.post(f"{API}/media/documents", files={"file": ("a.pdf", PDF)}).status_code == 401
    assert client.get(f"{API}/public/documents/{'0' * 32}.exe").status_code == 404
    assert client.get(f"{API}/public/documents/{'0' * 32}.pdf").status_code == 404
