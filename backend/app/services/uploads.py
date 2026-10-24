"""
Enregistrement des fichiers envoyés : pièces jointes des soumissions du public, fichiers analysés par l'équipe.

- Le type est déterminé à partir du contenu réel du fichier (signature), jamais de son nom ni de l'en-tête envoyé.
- Le fichier est écrit sous un nom aléatoire, dans un dossier hors de la portée du serveur web.
- La taille est contrôlée pendant l'écriture : un fichier trop gros n'est jamais conservé.
"""

import uuid
from dataclasses import dataclass
from pathlib import Path

from fastapi import UploadFile

from app.core.config import settings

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
    for path in paths:
        (upload_root() / path).unlink(missing_ok=True)


def resolve_stored(path: str) -> Path:
    """Chemin absolu d'un fichier enregistré, en refusant toute sortie du dossier d'envoi."""
    root = upload_root()
    full = (root / path).resolve()
    if root not in full.parents:
        raise FileNotFoundError(path)
    return full
