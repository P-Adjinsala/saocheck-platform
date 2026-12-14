"""
Images des contenus éditoriaux (image principale, preuves, visuels des guides) et documents
téléchargeables joints aux rapports et aux cours EMI (PDF ou Word).

L'équipe envoie une image depuis l'éditeur ; elle est vérifiée d'après son contenu réel, enregistrée sous
un nom aléatoire et servie publiquement par l'API, car le portail et les données ClaimReview ont besoin
d'une adresse web (https://…) et non d'un fichier intégré à l'article.
"""

import re
from pathlib import Path
from typing import Annotated

from fastapi import APIRouter, HTTPException, Query, Request, UploadFile, status
from fastapi.responses import Response

from app.api.deps import CurrentUser
from app.core.config import settings
from app.services.uploads import DOCX_TYPE, UploadRejected, is_word_document, store_upload, stored_response

router = APIRouter()
public_router = APIRouter()

FOLDER = "media"
IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
CONTENT_TYPES = {".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif"}
FILENAME = re.compile(r"^[0-9a-f]{32}\.(jpg|png|webp|gif)$")

DOCUMENT_FOLDER = "documents"
DOCUMENT_TYPES = {"application/pdf": "pdf", DOCX_TYPE: "docx"}
DOCUMENT_CONTENT_TYPES = {".pdf": "application/pdf", ".docx": DOCX_TYPE}
DOCUMENT_FILENAME = re.compile(r"^[0-9a-f]{32}\.(pdf|docx)$")


def _public_url(request: Request, route: str, filename: str, path: str) -> str:
    if settings.PUBLIC_API_URL.strip():
        # L'API est relayée par le site : le fichier doit être demandé à la même adresse que le reste du site.
        return f"{settings.PUBLIC_API_URL.strip().rstrip('/')}/public/{path}/{filename}"
    return str(request.url_for(route, filename=filename))


@router.post("/images", status_code=status.HTTP_201_CREATED)
async def upload_image(file: UploadFile, request: Request, _: CurrentUser) -> dict[str, str]:
    """Enregistre une image (JPG, PNG, WEBP ou GIF) et renvoie son adresse publique."""
    try:
        stored = await store_upload(
            file,
            FOLDER,
            allowed_types=IMAGE_TYPES,
            max_mb=settings.MAX_UPLOAD_MB,
            formats_label="JPG, PNG, WEBP ou GIF",
        )
    except UploadRejected as error:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(error)) from None
    filename = stored.storage_path.rsplit("/", 1)[-1]
    return {"url": _public_url(request, "get_media_image", filename, "media")}


@router.post("/documents", status_code=status.HTTP_201_CREATED)
async def upload_document(file: UploadFile, request: Request, _: CurrentUser) -> dict[str, str | int]:
    """
    Enregistre un document téléchargeable (PDF ou Word .docx) et renvoie son adresse publique.

    Le format est vérifié d'après le contenu : un .docx doit être un vrai document Word, sans macros.
    Les anciens .doc et les .docm (avec macros) sont refusés.
    """
    limit = settings.MAX_DOCUMENT_MB * 1024 * 1024
    data = await file.read(limit + 1)
    if len(data) > limit:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Le document dépasse {settings.MAX_DOCUMENT_MB} Mo.",
        )
    if data.startswith(b"PK\x03\x04") and not is_word_document(data):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Ce fichier n'est pas un document Word (.docx) accepté. Les documents avec macros sont refusés.",
        )
    await file.seek(0)
    try:
        stored = await store_upload(
            file,
            DOCUMENT_FOLDER,
            allowed_types=set(DOCUMENT_TYPES),
            max_mb=settings.MAX_DOCUMENT_MB,
            formats_label="PDF ou Word .docx",
        )
    except UploadRejected as error:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(error)) from None
    filename = stored.storage_path.rsplit("/", 1)[-1]
    return {
        "url": _public_url(request, "get_document", filename, "documents"),
        "name": Path(stored.original_name).stem[:200] or "Document",
        "size": stored.size,
        "format": DOCUMENT_TYPES[stored.content_type],
    }


def _download_name(name: str | None, extension: str) -> str:
    """Nom proposé au visiteur : sans chemin ni caractère spécial, avec la bonne extension."""
    base = re.sub(r"[\\/:*?\"<>|\x00-\x1f]+", " ", name or "")
    base = re.sub(r"\s+", " ", base).strip(" .")[:150] or "document"
    return base if base.lower().endswith(extension) else f"{base}{extension}"


@public_router.get("/documents/{filename}", name="get_document")
def get_document(filename: str, name: Annotated[str | None, Query(max_length=300)] = None) -> Response:
    """Document joint à une publication, toujours proposé au téléchargement (jamais affiché par le site)."""
    if not DOCUMENT_FILENAME.match(filename):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document introuvable")
    extension = "." + filename.rsplit(".", 1)[-1]
    try:
        return stored_response(
            f"{DOCUMENT_FOLDER}/{filename}",
            DOCUMENT_CONTENT_TYPES[extension],
            filename=_download_name(name, extension),
            attachment=True,
            headers={"Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff"},
        )
    except FileNotFoundError:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document introuvable") from None


@public_router.get("/media/{filename}", name="get_media_image")
def get_media_image(filename: str) -> Response:
    """Image publiée ; le nom aléatoire ne change jamais, elle peut donc être gardée en cache longtemps."""
    if not FILENAME.match(filename):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Image introuvable")
    try:
        return stored_response(
            f"{FOLDER}/{filename}",
            CONTENT_TYPES["." + filename.rsplit(".", 1)[-1]],
            headers={"Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff"},
        )
    except FileNotFoundError:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Image introuvable") from None
