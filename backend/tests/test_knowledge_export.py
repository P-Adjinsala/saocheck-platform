"""Documents envoyés à la base de connaissances de la Sandbox CfA : contenu, données retirées, envoi."""

import io
import json
from datetime import date, datetime, timezone

from app.core.database import SessionLocal
from app.models.fact_check import FactCheck
from app.models.reference_claim import ReferenceClaim
from app.services.knowledge_export import build_documents, scrub
from scripts import sandbox_ingest


def test_personal_data_is_removed_but_dates_and_figures_stay():
    text = (
        "Contactez le +235 63 00 31 30 ou 66123456, ou ecrire à arnaque@mail.com. Publié le 21/07/2025 (2025-07-21), "
        "150 000 FCFA, budget de 150 000 000 FCFA (2025-2026), voir https://site.td/?p=35288812."
    )
    cleaned = scrub(text)
    assert "63 00 31 30" not in cleaned and "66123456" not in cleaned and "arnaque@mail.com" not in cleaned
    assert cleaned.count("[numéro retiré]") == 2 and "[adresse retirée]" in cleaned
    assert "21/07/2025" in cleaned and "2025-07-21" in cleaned and "150 000 FCFA" in cleaned
    assert "?p=35288812" in cleaned and "150 000 000 FCFA (2025-2026)" in cleaned


def test_documents_are_built_from_fact_checks_and_reference_claims():
    with SessionLocal() as db:
        db.add(
            FactCheck(
                slug="faux-crypto",
                status="published",
                verdict="faux",
                thematique="economie",
                title="Faux : pas d'investissement en cryptomonnaie",
                excerpt="Le ministère dément.",
                claim_statement="Le ministère proposerait des investissements.",
                context="<p>Écrivez au +235 63 00 31 30.</p><p>Deuxième paragraphe.</p>",
                process=["Recherche sur le site officiel."],
                conclusion="<p>C'est faux.</p>",
                sources=[{"label": "Communiqué", "url": "https://example.org/communique"}],
                published_at=datetime(2025, 8, 7, tzinfo=timezone.utc),
            )
        )
        db.add(FactCheck(slug="brouillon", status="draft", title="Brouillon non publié", process=[], sources=[]))
        for number in range(65):
            db.add(
                ReferenceClaim(
                    external_id=f"TD-{number:03d}",
                    claim_text=f"Affirmation numéro {number}",
                    verdict="faux",
                    verdict_label="Faux",
                    thematique="sante",
                    country="Tchad",
                    reviewed_on=date(2025, 1, 1),
                )
            )
        db.add(ReferenceClaim(external_id="X-1", claim_text="Sans thématique", verdict=None, verdict_label="Difficile"))
        db.commit()
        documents = {doc.name: doc for doc in build_documents(db, "https://saocheck.example")}

    assert set(documents) == {
        "fact-check-faux-crypto.md",
        "reference-sante-1.md",
        "reference-sante-2.md",
        "reference-autres.md",
    }
    article = documents["fact-check-faux-crypto.md"].text
    assert "Verdict : Faux" in article and "Thématique : Économie" in article
    assert "https://saocheck.example/verifications/faux-crypto" in article
    assert "[numéro retiré]" in article and "63 00 31 30" not in article
    assert "1. Recherche sur le site officiel." in article
    assert "Date de publication : 2025-08-07" in article
    assert "- Communiqué : https://example.org/communique" in article

    first = documents["reference-sante-1.md"].text
    assert "(partie 1/2)" in first and first.count("## TD-") == 60
    assert documents["reference-sante-2.md"].text.count("## TD-") == 5
    assert "Verdict : Difficile" in documents["reference-autres.md"].text
    assert "Date : 2025-01-01" in first


def test_ingest_sends_the_file_and_the_knowledge_base(monkeypatch):
    captured = {}

    class Response(io.BytesIO):
        status = 200

        def __enter__(self):
            return self

        def __exit__(self, *args):
            return False

    def fake_urlopen(request, timeout):
        captured["url"] = request.full_url
        captured["headers"] = dict(request.header_items())
        captured["body"] = request.data
        return Response(b"{}")

    monkeypatch.setattr(sandbox_ingest.settings, "CFA_SANDBOX_KEY", "cle-secrete")
    monkeypatch.setattr(sandbox_ingest.settings, "CFA_SANDBOX_KB_ID", "KB123")
    monkeypatch.setattr(sandbox_ingest.urllib.request, "urlopen", fake_urlopen)

    ok, _ = sandbox_ingest.ingest("doc.md", "# Titre".encode(), "text/markdown")
    assert ok
    assert captured["url"] == "https://gateway.sandbox.codeforafrica.org/v1/rag/ingest"
    assert captured["headers"]["Authorization"] == "Bearer cle-secrete"
    body = captured["body"].decode()
    assert 'name="file"; filename="doc.md"' in body and "# Titre" in body
    request_part = body.split('name="request"\r\n\r\n', 1)[1].split("\r\n", 1)[0]
    store = json.loads(request_part)["ingest_options"]["vector_store"]
    assert store == {"custom_llm_provider": "bedrock", "vector_store_id": "KB123", "aws_region_name": "eu-west-2"}
