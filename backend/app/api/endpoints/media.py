"""
Images des contenus éditoriaux (image principale, preuves, visuels des guides).

L'équipe envoie une image depuis l'éditeur ; elle est vérifiée d'après son contenu réel, enregistrée sous
un nom aléatoire et servie publiquement par l'API, car le portail et les données ClaimReview ont besoin
d'une adresse web (https://…) et non d'un fichier intégré à l'article.
"""

import re

from fastapi import APIRouter, HTTPException, Request, UploadFile, status
from fastapi.responses import FileResponse

from app.api.deps import CurrentUser
from app.core.config import settings
from app.services.uploads import UploadRejected, resolve_stored, store_upload

router = APIRouter()
public_router = APIRouter()

FOLDER = "media"
IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
CONTENT_TYPES = {".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif"}
FILENAME = re.compile(r"^[0-9a-f]{32}\.(jpg|png|webp|gif)$")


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
    return {"url": str(request.url_for("get_media_image", filename=filename))}


@public_router.get("/media/{filename}", name="get_media_image")
def get_media_image(filename: str) -> FileResponse:
    """Image publiée ; le nom aléatoire ne change jamais, elle peut donc être gardée en cache longtemps."""
    if not FILENAME.match(filename):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Image introuvable")
    try:
        path = resolve_stored(f"{FOLDER}/{filename}")
    except FileNotFoundError:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Image introuvable") from None
    if not path.is_file():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Image introuvable")
    return FileResponse(
        path,
        media_type=CONTENT_TYPES[path.suffix],
        headers={"Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff"},
    )
