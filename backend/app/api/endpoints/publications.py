"""
Publications de l'équipe autres que les fact-checks : cours d'éducation aux médias (EMI),
articles et rapports.

Circuit : brouillon → publié → archivé (→ brouillon), sans relecture obligatoire. Toute l'équipe rédige,
enregistre un brouillon ou publie directement ; une publication en ligne se modifie, s'archive ou se remet
en ligne par son auteur, un éditeur, le rédacteur en chef ou un administrateur.
"""

from typing import Annotated, Any

from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import Select, func, or_, select, update

from app.api.deps import CurrentUser, DbSession, PageParams
from app.core.editorial import ArticleLanguage
from app.core.html import html_to_text
from app.core.periods import now
from app.models.publication import Publication
from app.schemas.publication import (
    MediaCategory,
    PublicationCreate,
    PublicationFields,
    PublicationOut,
    PublicationPage,
    PublicationStatus,
    PublicationStatusChange,
    PublicationType,
    PublicPublication,
    PublicPublicationCard,
)
from app.services import fact_checks as rules

router = APIRouter()
public_router = APIRouter()

PUBLISHERS = {"mediaEditor", "seniorFactChecker", "administrator"}
# Passages autorisés. Pas de relecture obligatoire : la personne qui rédige enregistre un brouillon ou
# publie directement. « team » : toute l'équipe ; « owner » : l'auteur ou un éditeur.
STATUS_CHANGES: dict[tuple[str, str], str] = {
    ("draft", "published"): "team",
    ("published", "archived"): "owner",
    ("archived", "draft"): "owner",
    ("archived", "published"): "owner",
}


def _is_owner(user: Any, publication: Publication) -> bool:
    return publication.author_id == user.id or user.role in PUBLISHERS


def missing_for_publication(publication: Publication) -> list[str]:
    content = publication.content or {}
    missing = []
    if len(publication.title.strip()) < 10:
        missing.append("title")
    if len((publication.summary or "").strip()) < 20:
        missing.append("summary")
    if publication.type == "cours":
        if not html_to_text(content.get("intro")):
            missing.append("intro")
        blocks = content.get("blocks") or []
        if not any(
            block.get("title") and (html_to_text(block.get("paras")) or block.get("listItems")) for block in blocks
        ):
            missing.append("blocks")
    elif len(html_to_text(content.get("body")).split()) < 50:
        missing.append("body")
    image = publication.image or {}
    if image.get("url") and not image.get("alt"):
        missing.append("image_alt")
    return missing


def course_stats(content: dict) -> tuple[int, int]:
    """Nombre de modules et de mots d'un cours (présentation, leçons, idées à retenir, listes, sous-parties)."""

    def walk(blocks: list[dict]) -> tuple[int, list[str]]:
        count, texts = 0, []
        for block in blocks:
            title = (block.get("title") or "").strip()
            body = html_to_text(block.get("paras"))
            if title or body:
                count += 1
            texts += [title, body, block.get("highlight") or "", block.get("listIntro") or ""]
            texts.append(html_to_text(block.get("after")))
            texts += [item or "" for item in block.get("listItems") or []]
            texts += walk(block.get("subs") or [])[1]
        return count, texts

    modules, texts = walk(content.get("blocks") or [])
    words = len(" ".join([html_to_text(content.get("intro")), *texts]).split())
    return modules, words


def _out(publication: Publication) -> PublicationOut:
    result = PublicationOut.model_validate(publication)
    result.missing_for_publication = missing_for_publication(publication)
    return result


def _get_or_404(db: DbSession, publication_id: str) -> Publication:
    publication = db.get(Publication, publication_id)
    if publication is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Publication introuvable")
    return publication


def _unique_slug(db: DbSession, base: str, exclude_id: str | None = None) -> str:
    candidate, index = base, 2
    while True:
        query = select(Publication.id).where(Publication.slug == candidate)
        if exclude_id:
            query = query.where(Publication.id != exclude_id)
        if db.scalar(query) is None:
            return candidate
        candidate, index = f"{base}-{index}", index + 1


def _values(payload: PublicationFields) -> dict[str, Any]:
    values = payload.model_dump(mode="json", by_alias=False, exclude_unset=True, exclude={"type"})
    for field in ("image", "content"):
        if field in values and values[field] is not None:
            values[field] = getattr(payload, field).model_dump(mode="json")  # JSON stocké en camelCase
    if values.get("secondary_thematiques") is None:
        values.pop("secondary_thematiques", None)
    for field in ("title", "lang", "content"):
        if field in values and values[field] is None:
            del values[field]
    return values


def _filters(query: Select, type_: str | None, status_filter: str | None, q: str | None) -> Select:
    if type_:
        query = query.where(Publication.type == type_)
    if status_filter:
        query = query.where(Publication.status == status_filter)
    if q and q.strip():
        pattern = f"%{q.strip()}%"
        query = query.where(or_(Publication.title.ilike(pattern), Publication.summary.ilike(pattern)))
    return query


@router.get("", response_model=PublicationPage)
def list_publications(
    db: DbSession,
    _: CurrentUser,
    page: PageParams,
    type_: Annotated[PublicationType | None, Query(alias="type")] = None,
    status_filter: Annotated[PublicationStatus | None, Query(alias="status")] = None,
    q: Annotated[str | None, Query(max_length=100)] = None,
) -> PublicationPage:
    items = (
        db.scalars(
            _filters(select(Publication), type_, status_filter, q)
            .order_by(Publication.updated_at.desc())
            .limit(page.limit)
            .offset(page.offset)
        )
        .unique()
        .all()
    )
    total = db.scalar(_filters(select(func.count(Publication.id)), type_, status_filter, q)) or 0
    return PublicationPage(items=[_out(item) for item in items], total=total)


@router.post("", response_model=PublicationOut, status_code=status.HTTP_201_CREATED)
def create_publication(payload: PublicationCreate, db: DbSession, user: CurrentUser) -> PublicationOut:
    values = _values(payload)
    if values.get("slug") and db.scalar(select(Publication.id).where(Publication.slug == values["slug"])):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Cette adresse (slug) est déjà utilisée")
    values["slug"] = values.get("slug") or _unique_slug(db, rules.slugify(payload.title))
    # Nom d'auteur affiché : celui saisi, sinon le nom du compte (une seule fois dans values).
    values["author_name"] = values.get("author_name") or user.full_name
    publication = Publication(
        **values,
        type=payload.type,
        status="draft",
        author_id=user.id,
    )
    db.add(publication)
    db.commit()
    db.refresh(publication)
    return _out(publication)


@router.get("/{publication_id}", response_model=PublicationOut)
def get_publication(publication_id: str, db: DbSession, _: CurrentUser) -> PublicationOut:
    return _out(_get_or_404(db, publication_id))


@router.patch("/{publication_id}", response_model=PublicationOut)
def update_publication(
    publication_id: str, payload: PublicationFields, db: DbSession, user: CurrentUser
) -> PublicationOut:
    publication = _get_or_404(db, publication_id)
    if publication.status in ("published", "archived") and not _is_owner(user, publication):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Seul l'auteur ou un éditeur peut modifier une publication en ligne",
        )
    values = _values(payload)
    if "slug" in values:
        if values["slug"] is None:
            del values["slug"]
        elif values["slug"] != publication.slug:
            if publication.published_at is not None:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="L'adresse d'une publication déjà en ligne ne change pas",
                )
            if db.scalar(
                select(Publication.id).where(Publication.slug == values["slug"], Publication.id != publication.id)
            ):
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT, detail="Cette adresse (slug) est déjà utilisée"
                )
    for field, value in values.items():
        setattr(publication, field, value)
    if publication.status == "published" and missing_for_publication(publication):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail={
                "message": "La publication en ligne doit rester complète",
                "missing": missing_for_publication(publication),
            },
        )
    db.commit()
    db.refresh(publication)
    return _out(publication)


@router.post("/{publication_id}/status", response_model=PublicationOut)
def change_status(
    publication_id: str, payload: PublicationStatusChange, db: DbSession, user: CurrentUser
) -> PublicationOut:
    publication = _get_or_404(db, publication_id)
    key = (publication.status, payload.status)
    if key not in STATUS_CHANGES:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Passage impossible de « {publication.status} » à « {payload.status} »",
        )
    if STATUS_CHANGES[key] == "owner" and not _is_owner(user, publication):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Action réservée à l'auteur ou aux éditeurs")
    if payload.status == "published":
        missing = missing_for_publication(publication)
        if missing:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail={"message": "La publication n'est pas complète", "missing": missing},
            )
        publication.published_at = publication.published_at or now()
    publication.status = payload.status
    db.commit()
    db.refresh(publication)
    return _out(publication)


@router.delete("/{publication_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_publication(publication_id: str, db: DbSession, user: CurrentUser) -> None:
    """Supprime un brouillon jamais publié (son auteur ou un éditeur)."""
    publication = _get_or_404(db, publication_id)
    if publication.published_at is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Une publication déjà mise en ligne s'archive")
    if publication.author_id != user.id and user.role not in PUBLISHERS:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Seul l'auteur ou un éditeur peut supprimer ce brouillon"
        )
    db.delete(publication)
    db.commit()


# ---------------------------------------------------------------------------
# Portail public
# ---------------------------------------------------------------------------


@public_router.get("/publications", response_model=list[PublicPublicationCard])
def list_public_publications(
    db: DbSession,
    page: PageParams,
    type_: Annotated[PublicationType | None, Query(alias="type")] = None,
    lang: ArticleLanguage | None = None,
    category: MediaCategory | None = None,
) -> list[PublicPublicationCard]:
    query = select(Publication).where(Publication.status == "published")
    if type_:
        query = query.where(Publication.type == type_)
    if lang:
        query = query.where(Publication.lang == lang)
    if category:
        query = query.where(Publication.category == category)
    items = (
        db.scalars(query.order_by(Publication.published_at.desc()).limit(page.limit).offset(page.offset)).unique().all()
    )
    cards = []
    for item in items:
        card = PublicPublicationCard.model_validate(item, from_attributes=True)
        if item.type == "cours":
            card.module_count, card.words = course_stats(item.content or {})
            card.duration = ((item.content or {}).get("course") or {}).get("sheet", {}).get("duration", "")
        cards.append(card)
    return cards


@public_router.get("/publications/{slug}", response_model=PublicPublication)
def get_public_publication(slug: str, db: DbSession) -> PublicPublication:
    publication = db.scalar(select(Publication).where(Publication.slug == slug, Publication.status == "published"))
    if publication is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Publication introuvable")
    # Compteur de lectures, incrémenté en base sans conflit entre lectures simultanées.
    db.execute(update(Publication).where(Publication.id == publication.id).values(views=Publication.views + 1))
    db.commit()
    db.refresh(publication)
    return PublicPublication.model_validate(publication, from_attributes=True)
