from app.core.config import settings
from tests.conftest import API, auth_headers, create_user

PNG = b"\x89PNG\r\n\x1a\n" + b"\x00" * 100
PDF = b"%PDF-1.7\n" + b"0" * 100

SUBMISSION = {
    "name": "Awa Mahamat",
    "email": "Awa@Example.com",
    "phone": "",
    "url": "https://facebook.com/post/1",
    "platform": "facebook",
    "approximateDate": "",
    "claim": "Une image affirme que le pont est fermé.",
    "reason": "",
    "extra": "",
    "consent": "true",
}


def test_contact_form_matches_the_portal_payload(client):
    payload = {
        "name": "Awa",
        "email": "awa@example.com",
        "category": "partenariat",
        "subject": "Proposition",
        "message": "Bonjour, nous souhaitons collaborer avec SaoCheck.",
    }
    response = client.post(f"{API}/public/contact", json=payload)
    assert response.status_code == 202
    assert response.json() == {"status": "received"}


def test_contact_rejects_unknown_category(client):
    payload = {"name": "Awa", "email": "awa@example.com", "category": "spam", "subject": "Hi", "message": "x" * 20}
    assert client.post(f"{API}/public/contact", json=payload).status_code == 422


def test_error_report_accepts_camel_case_and_empty_optional_fields(client, analyst_headers):
    payload = {
        "articleUrl": "https://saocheck.org/verifications/exemple",
        "problemType": "chiffres-donnees",
        "explanation": "Le chiffre cité ne correspond pas au rapport officiel de 2024.",
        "sourceUrl": "",
        "name": "",
        "email": "",
    }
    assert client.post(f"{API}/public/error-reports", json=payload).status_code == 202

    listing = client.get(f"{API}/inbox/error-reports", headers=analyst_headers).json()
    assert listing["total"] == 1
    report = listing["items"][0]
    assert report["problem_type"] == "chiffres-donnees"
    assert report["email"] is None and report["status"] == "new"


def test_honeypot_is_silently_ignored(client, analyst_headers):
    payload = {"topic": "Robot", "reason": "Texte de robot suffisamment long.", "website": "http://spam.example"}
    assert client.post(f"{API}/public/topic-suggestions", json=payload).status_code == 202
    assert client.get(f"{API}/inbox/topic-suggestions", headers=analyst_headers).json()["total"] == 0


def test_rate_limit_per_ip(client, monkeypatch):
    monkeypatch.setattr(settings, "RATE_LIMIT_PER_MINUTE", 2)
    payload = {"email": "lecteur@example.com"}
    assert client.post(f"{API}/public/newsletter", json=payload).status_code == 202
    assert client.post(f"{API}/public/newsletter", json=payload).status_code == 202
    assert client.post(f"{API}/public/newsletter", json=payload).status_code == 429


def test_newsletter_is_idempotent_and_listed_for_admins(client, admin_headers, analyst_headers):
    for _ in range(2):
        assert client.post(f"{API}/public/newsletter", json={"email": "Lecteur@Example.com"}).status_code == 202
    assert client.get(f"{API}/inbox/newsletter-subscribers", headers=analyst_headers).status_code == 403
    listing = client.get(f"{API}/inbox/newsletter-subscribers", headers=admin_headers).json()
    assert listing["total"] == 1
    assert listing["items"][0]["email"] == "lecteur@example.com"


def test_submission_with_files_and_conversion_to_claim(client, analyst_headers, upload_dir):
    files = [("files", ("capture.png", PNG, "image/png")), ("files", ("document.pdf", PDF, "application/pdf"))]
    response = client.post(f"{API}/public/submissions", data=SUBMISSION, files=files)
    assert response.status_code == 202, response.text

    submission = client.get(f"{API}/inbox/submissions", headers=analyst_headers).json()["items"][0]
    assert submission["email"] == "awa@example.com"
    assert submission["platform"] == "facebook"
    assert submission["approximate_date"] is None
    assert sorted(file["content_type"] for file in submission["files"]) == ["application/pdf", "image/png"]
    assert len(list(upload_dir.rglob("*.*"))) == 2

    first = submission["files"][0]
    download = client.get(f"{API}/inbox/submissions/{submission['id']}/files/{first['id']}", headers=analyst_headers)
    assert download.status_code == 200
    assert download.headers["content-disposition"].startswith("attachment")

    claim = client.post(f"{API}/inbox/submissions/{submission['id']}/claim", headers=analyst_headers)
    assert claim.status_code == 201
    assert claim.json()["claim_text"] == SUBMISSION["claim"]
    again = client.post(f"{API}/inbox/submissions/{submission['id']}/claim", headers=analyst_headers)
    assert again.status_code == 409
    assert (
        client.get(f"{API}/inbox/submissions/{submission['id']}", headers=analyst_headers).json()["status"]
        == "processed"
    )


def test_submission_rejects_disguised_files_and_keeps_nothing(client, analyst_headers, upload_dir):
    files = [
        ("files", ("photo.png", PNG, "image/png")),
        ("files", ("photo.jpg", b"MZ\x90\x00 executable", "image/jpeg")),
    ]
    response = client.post(f"{API}/public/submissions", data=SUBMISSION, files=files)
    assert response.status_code == 422
    assert "format" in response.json()["detail"]
    assert client.get(f"{API}/inbox/submissions", headers=analyst_headers).json()["total"] == 0
    assert not list(upload_dir.rglob("*.*"))


def test_submission_requires_consent_and_some_content(client):
    assert client.post(f"{API}/public/submissions", data={**SUBMISSION, "consent": "false"}).status_code == 422
    empty = {**SUBMISSION, "url": "", "claim": ""}
    assert client.post(f"{API}/public/submissions", data=empty).status_code == 422


def test_file_too_large_is_rejected(client, monkeypatch, upload_dir):
    monkeypatch.setattr(settings, "MAX_UPLOAD_MB", 1)
    big = PNG + b"\x00" * (1024 * 1024 + 10)
    response = client.post(
        f"{API}/public/submissions", data=SUBMISSION, files=[("files", ("big.png", big, "image/png"))]
    )
    assert response.status_code == 422
    assert not list(upload_dir.rglob("*.*"))


def test_oversized_json_body_is_refused(client):
    payload = {
        "name": "Awa",
        "email": "a@example.com",
        "category": "editorial",
        "subject": "x" * 10,
        "message": "x" * (2 * 1024 * 1024),
    }
    assert client.post(f"{API}/public/contact", json=payload).status_code == 413


def test_contact_messages_are_restricted(client, analyst_headers):
    assert client.get(f"{API}/inbox/contact-messages", headers=analyst_headers).status_code == 403
    create_user("editor@example.com", role="mediaEditor")
    editor = auth_headers(client, "editor@example.com")
    assert client.get(f"{API}/inbox/contact-messages", headers=editor).status_code == 200


def test_status_update_records_who_handled_it(client, analyst_headers):
    client.post(
        f"{API}/public/topic-suggestions", json={"topic": "Santé", "reason": "Une rumeur revient sur les vaccins."}
    )
    item = client.get(f"{API}/inbox/topic-suggestions", headers=analyst_headers).json()["items"][0]
    updated = client.patch(
        f"{API}/inbox/topic-suggestions/{item['id']}", json={"status": "in_progress"}, headers=analyst_headers
    ).json()
    assert updated["status"] == "in_progress"
    assert updated["handled_by"] is not None
    filtered = client.get(f"{API}/inbox/topic-suggestions", params={"status": "new"}, headers=analyst_headers).json()
    assert filtered["total"] == 0


def test_team_is_notified_without_personal_data(client, monkeypatch):
    sent = []

    class FakeSMTP:
        def __init__(self, host, port, timeout):
            pass

        def __enter__(self):
            return self

        def __exit__(self, *args):
            return False

        def starttls(self):
            pass

        def login(self, user, password):
            pass

        def send_message(self, message):
            sent.append(message)

    monkeypatch.setattr("app.services.notifications.smtplib.SMTP", FakeSMTP)
    monkeypatch.setattr(settings, "SMTP_HOST", "smtp.example.com")
    monkeypatch.setattr(settings, "NOTIFY_EMAILS", ["equipe@example.com"])

    payload = {
        "name": "Awa",
        "email": "awa.secret@example.com",
        "category": "editorial",
        "subject": "Question",
        "message": "Un message assez long.",
    }
    assert client.post(f"{API}/public/contact", json=payload).status_code == 202
    assert len(sent) == 1
    body = sent[0].get_content()
    assert "awa.secret@example.com" not in body and "Un message" not in body
    assert sent[0]["To"] == "equipe@example.com"
