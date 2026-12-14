"""
Cours d'exemple de l'espace EMI, enregistrés dans la base pour que l'équipe les modifie depuis le tableau de bord.

Les textes viennent du portail (frontend/src/data/courses, exportés par frontend/scripts/export-emi-courses.mjs) :
app/data/emi_courses.json et les photos de app/data/emi_photos. Chaque photo est rangée comme une image envoyée
depuis l'éditeur (dossier « media », disque ou base selon STORAGE_BACKEND) et servie par /public/media/… ;
la marque « {{media:nom}} » du texte est remplacée par son adresse.

Un cours dont l'adresse (slug) existe déjà n'est pas touché : l'import ne remplace jamais le travail de l'équipe.
Le HTML passe par les mêmes contrôles que l'éditeur (PublicationContent, app/core/html.py).
"""

import hashlib
import json
import re
from datetime import UTC, datetime, timedelta
from pathlib import Path

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.publication import Publication
from app.models.stored_blob import StoredBlob
from app.schemas.publication import ImageValue, PublicationContent
from app.services.uploads import upload_root

DATA = Path(__file__).resolve().parent.parent / "data"
MARK = re.compile(r"\{\{media:([\w-]+)\}\}")
AUTHOR = "Rédaction SaoCheck"


def media_base_url() -> str:
    """Adresse publique des images : celle du site (PUBLIC_API_URL) en production, l'API locale sinon."""
    base = settings.PUBLIC_API_URL.strip().rstrip("/")
    return base or f"http://localhost:8000{settings.API_V1_PREFIX}"


def store_photo(db: Session, name: str) -> str:
    """Range une photo dans « media » sous un nom tiré de son contenu ; renvoie son nom de fichier."""
    content = (DATA / "emi_photos" / f"{name}.jpg").read_bytes()
    filename = f"{hashlib.md5(content).hexdigest()}.jpg"  # 32 caractères hexadécimaux, comme un envoi  # noqa: S324
    path = f"media/{filename}"
    if settings.STORAGE_BACKEND == "database":
        if db.get(StoredBlob, path) is None:
            db.add(StoredBlob(path=path, content=content, content_type="image/jpeg", size=len(content)))
    else:
        destination = upload_root() / path
        destination.parent.mkdir(parents=True, exist_ok=True)
        if not destination.exists():
            destination.write_bytes(content)
    return filename


def import_emi_courses(db: Session, base_url: str | None = None) -> list[str]:
    """Enregistre les cours d'exemple absents de la base, publiés ; renvoie les adresses créées."""
    data = json.loads((DATA / "emi_courses.json").read_text(encoding="utf-8"))
    base = (base_url or media_base_url()).rstrip("/")
    files: dict[str, str] = {}

    def url(name: str) -> str:
        if name not in files:
            files[name] = store_photo(db, name)
        return f"{base}/public/media/{files[name]}"

    created = []
    now = datetime.now(UTC)
    for index, course in enumerate(data["courses"]):
        if db.scalar(select(Publication.id).where(Publication.slug == course["slug"])) is not None:
            continue
        content = PublicationContent.model_validate(
            {
                "intro": course["intro"],
                "blocks": [
                    {**block, "paras": MARK.sub(lambda match: url(match.group(1)), block["paras"])}
                    for block in course["blocks"]
                ],
            }
        )
        image = ImageValue(url=url(course["image"]["photo"]), alt=course["image"]["alt"], credit="SaoCheck")
        db.add(
            Publication(
                type="cours",
                status="published",
                lang=data.get("lang", "fr"),
                slug=course["slug"],
                title=course["title"],
                summary=course["summary"],
                thematique="education",
                category=course["category"],
                icon=course["icon"],
                image=image.model_dump(mode="json"),
                content=content.model_dump(mode="json"),
                author_name=AUTHOR,
                # Même ordre que sur le site : le premier cours est le plus récent.
                published_at=now.replace(microsecond=0) - timedelta(minutes=index),
            )
        )
        created.append(course["slug"])
    db.flush()
    return created


def _with_photos(value, url) -> object:
    """Remplace les marques « {{media:nom}} » dans toutes les chaînes d'un contenu (dictionnaires et listes)."""
    if isinstance(value, str):
        return MARK.sub(lambda match: url(match.group(1)), value)
    if isinstance(value, list):
        return [_with_photos(item, url) for item in value]
    if isinstance(value, dict):
        return {key: _with_photos(item, url) for key, item in value.items()}
    return value


def upgrade_emi_parcours(db: Session, base_url: str | None = None) -> list[str]:
    """
    Passe les cours d'exemple au format « parcours de formation » (app/data/emi_parcours.json, construit par
    scripts/build_emi_parcours.py) : fiche pédagogique, objectifs, modules et leçons, quiz, évaluation pratique,
    conclusion et guide du formateur.

    Seuls les cours déjà en base sont mis à jour ; leur image, rubrique, icône, statut et documents joints sont
    conservés. Renvoie les adresses mises à jour.
    """
    data = json.loads((DATA / "emi_parcours.json").read_text(encoding="utf-8"))
    base = (base_url or media_base_url()).rstrip("/")
    files: dict[str, str] = {}

    def url(name: str) -> str:
        if name not in files:
            files[name] = store_photo(db, name)
        return f"{base}/public/media/{files[name]}"

    updated = []
    for course in data["courses"]:
        publication = db.scalar(
            select(Publication).where(Publication.slug == course["slug"], Publication.type == "cours")
        )
        if publication is None:
            continue
        content = PublicationContent.model_validate(
            _with_photos(
                {
                    "intro": course["intro"],
                    "blocks": course["blocks"],
                    "course": course["course"],
                    "attachments": (publication.content or {}).get("attachments", []),
                },
                url,
            )
        )
        publication.title = course["title"]
        publication.summary = course["summary"]
        publication.content = content.model_dump(mode="json")
        updated.append(course["slug"])
    db.flush()
    return updated
