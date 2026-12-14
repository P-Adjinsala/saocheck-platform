"""
Enregistrement des fichiers envoyés : pièces jointes des soumissions du public, fichiers analysés par l'équipe.

- Le type est déterminé à partir du contenu réel du fichier (signature), jamais de son nom ni de l'en-tête envoyé.
- Le fichier est écrit sous un nom aléatoire, dans un dossier hors de la portée du serveur web.
- La taille est contrôlée pendant l'écriture : un fichier trop gros n'est jamais conservé.
- Selon STORAGE_BACKEND, le fichier va sur disque (UPLOAD_DIR) ou dans PostgreSQL (table stored_files),
  sous le même chemin relatif : le reste du code ne voit pas la différence.
"""

import io
import uuid
import zipfile
from dataclasses import dataclass
from pathlib import Path
from urllib.parse import quote

from fastapi import UploadFile
from fastapi.responses import FileResponse, Response

from app.core.config import settings
from app.core.database import SessionLocal
from app.models.stored_blob import StoredBlob

CHUNK = 1024 * 1024


class UploadRejected(ValueError):
    """Fichier refusé ; le message peut être montré au visiteur."""


@dataclass
class StoredFile:
    original_name: str
    storage_path: str
    content_type: str
    size: int


def detect_type(head: bytes) -> tuple[str, str] | None:
    """Renvoie (type MIME, extension) d'après les premiers octets, ou None si le format n'est pas accepté."""
    if head.startswith(b"\xff\xd8\xff"):
        return "image/jpeg", ".jpg"
    if head.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png", ".png"
    if head.startswith((b"GIF87a", b"GIF89a")):
        return "image/gif", ".gif"
    if head[:4] == b"RIFF" and head[8:12] == b"WEBP":
        return "image/webp", ".webp"
    if head.startswith(b"%PDF-"):
        return "application/pdf", ".pdf"
    if head.startswith(b"PK\x03\x04"):
        # Archive ZIP : n'est acceptée que comme document Word, après vérification par is_word_document().
        return DOCX_TYPE, ".docx"
    if head[:4] == b"RIFF" and head[8:12] == b"WAVE":
        return "audio/wav", ".wav"
    if head.startswith(b"OggS"):
        return "audio/ogg", ".ogg"
    if head.startswith(b"fLaC"):
        return "audio/flac", ".flac"
    if head.startswith(b"ID3") or head[:2] in (b"\xff\xfb", b"\xff\xf3", b"\xff\xf2"):
        return "audio/mpeg", ".mp3"
    if head.startswith(b"\x1a\x45\xdf\xa3"):
        return "video/webm", ".webm"
    if head[4:8] == b"ftyp":
        brand = head[8:12]
        if brand in (b"heic", b"heix", b"mif1", b"msf1"):
            return "image/heic", ".heic"
        if brand == b"avif":
            return "image/avif", ".avif"
        if brand == b"qt  ":
            return "video/quicktime", ".mov"
        if brand in (b"M4A ", b"M4B "):
            return "audio/mp4", ".m4a"
        return "video/mp4", ".mp4"
    return None


DOCX_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
# Partie principale d'un document Word ordinaire ; les documents avec macros (.docm) en ont une autre.
DOCX_MAIN = "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"


def is_word_document(data: bytes) -> bool:
    """Vrai pour un document Word (.docx) sans macros : archive lisible, partie principale attendue, pas de VBA."""
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as archive:
            names = set(archive.namelist())
            if "[Content_Types].xml" not in names or "word/document.xml" not in names:
                return False
            if any(name.lower().endswith("vbaproject.bin") for name in names):
                return False
            types = archive.read("[Content_Types].xml").decode("utf-8", "replace")
    except (zipfile.BadZipFile, KeyError, ValueError, OSError):
        return False
    return DOCX_MAIN in types and "macroEnabled" not in types


def upload_root() -> Path:
    return Path(settings.UPLOAD_DIR).resolve()


def _safe_display_name(name: str | None) -> str:
    # Nom conservé uniquement pour l'affichage : sans chemin ni caractères de contrôle.
    base = Path(name or "fichier").name
    cleaned = "".join(char for char in base if char.isprintable()).strip()
    return (cleaned or "fichier")[:255]


PUBLIC_TYPES = {
    "image/jpeg", "image/png", "image/gif", "image/webp", "image/heic", "image/avif",
    "application/pdf", "video/webm", "video/mp4", "video/quicktime",
}  # fmt: skip
AUDIO_TYPES = {"audio/wav", "audio/ogg", "audio/flac", "audio/mpeg", "audio/mp4", "video/webm", "video/mp4"}
DOCUMENT_TYPES = {"image/jpeg", "image/png", "image/webp", "application/pdf"}


async def store_upload(
    upload: UploadFile,
    folder: str,
    allowed_types: set[str] = PUBLIC_TYPES,
    max_mb: int | None = None,
    formats_label: str = "images, PDF ou vidéos",
) -> StoredFile:
    """Valide et écrit un fichier ; lève UploadRejected s'il est refusé."""
    limit_mb = max_mb or settings.MAX_UPLOAD_MB
    max_bytes = limit_mb * 1024 * 1024
    display_name = _safe_display_name(upload.filename)

    head = await upload.read(16)
    detected = detect_type(head)
    if detected is None or detected[0] not in allowed_types:
        raise UploadRejected(f"Le format du fichier « {display_name} » n'est pas accepté ({formats_label}).")
    content_type, extension = detected

    relative = Path(folder) / f"{uuid.uuid4().hex}{extension}"

    if settings.STORAGE_BACKEND == "database":
        parts = [head]
        size = len(head)
        while chunk := await upload.read(CHUNK):
            size += len(chunk)
            if size > max_bytes:
                raise UploadRejected(f"Le fichier « {display_name} » dépasse {limit_mb} Mo.")
            parts.append(chunk)
        with SessionLocal() as db:
            db.add(StoredBlob(path=relative.as_posix(), content=b"".join(parts), content_type=content_type, size=size))
            db.commit()
        return StoredFile(
            original_name=display_name, storage_path=relative.as_posix(), content_type=content_type, size=size
        )

    destination = upload_root() / relative
    destination.parent.mkdir(parents=True, exist_ok=True)

    size = len(head)
    try:
        with destination.open("xb") as output:
            output.write(head)
            while chunk := await upload.read(CHUNK):
                size += len(chunk)
                if size > max_bytes:
                    raise UploadRejected(f"Le fichier « {display_name} » dépasse {limit_mb} Mo.")
                output.write(chunk)
    except BaseException:
        destination.unlink(missing_ok=True)
        raise

    return StoredFile(
        original_name=display_name, storage_path=relative.as_posix(), content_type=content_type, size=size
    )


def delete_stored(paths: list[str]) -> None:
    """Supprime des fichiers déjà écrits (par exemple si l'enregistrement en base échoue)."""
    if settings.STORAGE_BACKEND == "database":
        if paths:
            with SessionLocal() as db:
                db.query(StoredBlob).filter(StoredBlob.path.in_(paths)).delete(synchronize_session=False)
                db.commit()
        return
    for path in paths:
        (upload_root() / path).unlink(missing_ok=True)


def resolve_stored(path: str) -> Path:
    """Chemin absolu d'un fichier enregistré, en refusant toute sortie du dossier d'envoi."""
    root = upload_root()
    full = (root / path).resolve()
    if root not in full.parents:
        raise FileNotFoundError(path)
    return full


def stored_response(
    path: str,
    media_type: str,
    *,
    filename: str | None = None,
    attachment: bool = False,
    headers: dict[str, str] | None = None,
) -> Response:
    """Réponse HTTP qui renvoie un fichier enregistré, où qu'il soit rangé ; FileNotFoundError s'il n'existe pas."""
    headers = dict(headers or {})
    if settings.STORAGE_BACKEND == "database":
        with SessionLocal() as db:
            blob = db.get(StoredBlob, path)
            if blob is None:
                raise FileNotFoundError(path)
            content = blob.content
        if filename:
            disposition = "attachment" if attachment else "inline"
            # Même forme que FileResponse : nom encodé (RFC 5987), pour les accents et les espaces.
            headers["Content-Disposition"] = f"{disposition}; filename*=utf-8''{quote(filename)}"
        return Response(content=content, media_type=media_type, headers=headers)

    full = resolve_stored(path)
    if not full.is_file():
        raise FileNotFoundError(path)
    return FileResponse(
        full,
        media_type=media_type,
        filename=filename,
        content_disposition_type="attachment" if attachment else "inline",
        headers=headers,
    )
