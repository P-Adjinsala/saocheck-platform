"""
Envoie les connaissances de SaoCheck dans la base privée de la Sandbox IA de Code for Africa.

Contenu envoyé :
- les fact-checks publiés (un document par article) ;
- la base de référence des claims vérifiés (regroupés par thématique) ;
- les documents d'un dossier (PDF, Word, texte) avec --dossier.
Les numéros de téléphone et adresses e-mail sont retirés des textes générés ; les fichiers d'un dossier
partent tels quels : vérifiez qu'ils ne contiennent pas de données personnelles.

Réglages (fichier .env ou variables d'environnement) : CFA_SANDBOX_KEY (clé d'équipe), CFA_SANDBOX_KB_ID
(base privée), et la base SaoCheck (DATABASE_URL). La clé n'est jamais affichée.

Un document déjà envoyé et inchangé n'est pas renvoyé (journal .sandbox_ingest.json dans le dossier courant).

Usage :
    python -m scripts.sandbox_ingest --apercu apercu_sandbox     # écrit les documents sans rien envoyer
    python -m scripts.sandbox_ingest                             # envoie fact-checks et base de référence
    python -m scripts.sandbox_ingest --dossier C:\\docs\\saocheck  # ajoute les documents de ce dossier
"""

import argparse
import hashlib
import json
import mimetypes
import sys
import time
import urllib.error
import urllib.request
import uuid
from pathlib import Path

from app.core.config import settings
from app.core.database import SessionLocal
from app.services.knowledge_export import build_documents

JOURNAL = Path(".sandbox_ingest.json")
FILE_TYPES = {
    ".pdf": "application/pdf",
    ".docx": None,
    ".doc": "application/msword",
    ".txt": "text/plain",
    ".md": "text/markdown",
}
TIMEOUT = 180
PAUSE = 1.0  # secondes entre deux envois, pour ménager la passerelle


def _multipart(filename: str, content: bytes, content_type: str, request_json: str) -> tuple[bytes, str]:
    boundary = f"----saocheck{uuid.uuid4().hex}"
    parts = [
        f'--{boundary}\r\nContent-Disposition: form-data; name="file"; filename="{filename}"\r\n'
        f"Content-Type: {content_type}\r\n\r\n".encode(),
        content,
        f'\r\n--{boundary}\r\nContent-Disposition: form-data; name="request"\r\n\r\n{request_json}\r\n'
        f"--{boundary}--\r\n".encode(),
    ]
    return b"".join(parts), f"multipart/form-data; boundary={boundary}"


def ingest(filename: str, content: bytes, content_type: str) -> tuple[bool, str]:
    """Envoie un fichier à /v1/rag/ingest ; renvoie (réussi, message court)."""
    options = {
        "ingest_options": {
            "vector_store": {
                "custom_llm_provider": "bedrock",
                "vector_store_id": settings.CFA_SANDBOX_KB_ID.strip(),
                "aws_region_name": settings.CFA_SANDBOX_REGION.strip(),
            }
        }
    }
    body, header = _multipart(filename, content, content_type, json.dumps(options))
    request = urllib.request.Request(
        f"{settings.CFA_SANDBOX_URL.rstrip('/')}/v1/rag/ingest",
        data=body,
        method="POST",
        headers={"Authorization": f"Bearer {settings.CFA_SANDBOX_KEY.strip()}", "Content-Type": header},
    )
    try:
        with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
            return True, f"HTTP {response.status}"
    except urllib.error.HTTPError as error:
        detail = error.read(300).decode("utf-8", "replace").replace(settings.CFA_SANDBOX_KEY, "***")
        return False, f"HTTP {error.code} {detail}".strip()
    except (urllib.error.URLError, OSError) as error:
        return False, f"passerelle injoignable ({getattr(error, 'reason', error)})"


def _load_journal() -> dict[str, str]:
    try:
        return json.loads(JOURNAL.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def _folder_files(folder: Path) -> list[tuple[str, bytes, str]]:
    files = []
    for path in sorted(folder.iterdir()):
        suffix = path.suffix.lower()
        if not path.is_file() or suffix not in FILE_TYPES:
            continue
        content_type = FILE_TYPES[suffix] or mimetypes.guess_type(path.name)[0] or "application/octet-stream"
        files.append((path.name, path.read_bytes(), content_type))
    return files


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--apercu", type=Path, help="Écrire les documents dans ce dossier, sans rien envoyer")
    parser.add_argument("--dossier", type=Path, help="Envoyer aussi les PDF, Word et textes de ce dossier")
    parser.add_argument("--site", default="https://saocheck-demo.netlify.app", help="Adresse du portail (liens)")
    parser.add_argument("--tout", action="store_true", help="Renvoyer même les documents déjà envoyés")
    args = parser.parse_args()

    with SessionLocal() as db:
        documents = build_documents(db, args.site)
    files = [(doc.name, doc.text.encode("utf-8"), "text/markdown") for doc in documents]
    if args.dossier:
        if not args.dossier.is_dir():
            print(f"Dossier introuvable : {args.dossier}", file=sys.stderr)
            return 1
        files += _folder_files(args.dossier)
    print(f"{len(documents)} document(s) préparé(s) depuis la base, {len(files) - len(documents)} depuis le dossier.")

    if args.apercu:
        args.apercu.mkdir(parents=True, exist_ok=True)
        for name, content, _ in files:
            (args.apercu / name).write_bytes(content)
        print(f"Aperçu écrit dans {args.apercu.resolve()} : rien n'a été envoyé.")
        return 0

    if not settings.CFA_SANDBOX_KEY.strip() or not settings.CFA_SANDBOX_KB_ID.strip():
        print("Réglages manquants : CFA_SANDBOX_KEY et CFA_SANDBOX_KB_ID (fichier .env).", file=sys.stderr)
        return 1

    journal = _load_journal()
    sent = skipped = failed = 0
    for name, content, content_type in files:
        digest = hashlib.sha256(content).hexdigest()
        if not args.tout and journal.get(name) == digest:
            skipped += 1
            continue
        ok, message = ingest(name, content, content_type)
        print(f"- {name} : {'OK' if ok else 'ERREUR'} ({message})")
        if ok:
            journal[name] = digest
            sent += 1
            JOURNAL.write_text(json.dumps(journal, indent=1, ensure_ascii=False), encoding="utf-8")
        else:
            failed += 1
            if message.startswith(("HTTP 401", "HTTP 403")):
                print("Accès refusé : vérifiez la clé d'équipe et l'identifiant de la base privée.", file=sys.stderr)
                break
        time.sleep(PAUSE)
    print(f"Envoyés : {sent} — déjà à jour : {skipped} — erreurs : {failed}")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
