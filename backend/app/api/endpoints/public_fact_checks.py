"""
Lecture publique des fact-checks (portail). Seuls les articles publiés sont visibles.

Les réponses ont la forme du type `FactCheck` du portail (camelCase).
"""

from datetime import date, datetime, time, timedelta, timezone
from typing import Annotated
from urllib.parse import quote

from fastapi import APIRouter, Header, HTTPException, Query, status
from fastapi.responses import RedirectResponse
from sqlalchemy import extract, func, or_, select, update

from app.api.deps import DbSession, PageParams
from app.core.editorial import ArticleLanguage, Thematique, Verdict
from app.core.legacy import legacy_candidates
from app.models.fact_check import FactCheck, FactCheckCorrection
from app.schemas.fact_check import (
    PublicCorrectionEntry,
    PublicFactCheck,
    PublicFactCheckCard,
    PublicFactCheckPage,
)
from app.services import fact_checks as rules

router = APIRouter()

PUBLISHED = FactCheck.status == "published"


def _start_of(day: date) -> datetime:
    return datetime.combine(day, time.min, tzinfo=timezone.utc)


@router.get("/fact-checks", response_model=PublicFactCheckPage)
def list_published(
    db: DbSession,
    page: PageParams,
    q: Annotated[
        str | None, Query(max_length=100, description="Recherche dans le titre, l'affirmation et le texte")
    ] = None,
    verdict: Verdict | None = None,
    thematique: Thematique | None = None,
    lang: ArticleLanguage | None = None,
    year: Annotated[int | None, Query(ge=2000, le=2100)] = None,
    month: Annotated[int | None, Query(ge=1, le=12)] = None,
    date_from: Annotated[date | None, Query(alias="from")] = None,
    date_to: Annotated[date | None, Query(alias="to")] = None,
) -> PublicFactCheckPage:
    """Liste paginée, du plus récent au plus ancien, avec les filtres du portail et les archives par année et mois."""
    conditions = [PUBLISHED]
    if q and q.strip():
        pattern = f"%{q.strip()}%"
        conditions.append(
            or_(
                FactCheck.title.ilike(pattern),
                FactCheck.excerpt.ilike(pattern),
                FactCheck.claim_statement.ilike(pattern),
                FactCheck.context.ilike(pattern),
                FactCheck.conclusion.ilike(pattern),
            )
        )
    if verdict:
        conditions.append(FactCheck.verdict == verdict)
    if thematique:
        conditions.append(
            or_(FactCheck.thematique == thematique, FactCheck.secondary_thematiques.contains([thematique]))
        )
    if lang:
        conditions.append(FactCheck.lang == lang)
    if year:
        conditions.append(extract("year", FactCheck.published_at) == year)
    if month:
        conditions.append(extract("month", FactCheck.published_at) == month)
    if date_from:
        conditions.append(FactCheck.published_at >= _start_of(date_from))
    if date_to:
        conditions.append(FactCheck.published_at < _start_of(date_to) + timedelta(days=1))  # date de fin incluse

    items = (
        db.scalars(
            select(FactCheck)
            .where(*conditions)
            .order_by(FactCheck.published_at.desc())
            .limit(page.limit)
            .offset(page.offset)
        )
        .unique()
        .all()
    )
    total = db.scalar(select(func.count(FactCheck.id)).where(*conditions)) or 0
    return PublicFactCheckPage(items=[PublicFactCheckCard(**rules.to_public_card(item)) for item in items], total=total)


@router.get("/fact-checks/verdict-counts", response_model=dict[str, int])
def verdict_counts(db: DbSession, lang: ArticleLanguage | None = None) -> dict[str, int]:
    """Nombre d'articles publiés par verdict (rubrique « Nos verdicts » de l'accueil)."""
    query = select(FactCheck.verdict, func.count(FactCheck.id)).where(PUBLISHED).group_by(FactCheck.verdict)
    if lang:
        query = query.where(FactCheck.lang == lang)
    return {verdict: count for verdict, count in db.execute(query).all()}


@router.get("/fact-checks/{slug}", response_model=PublicFactCheck)
def get_published(slug: str, db: DbSession) -> PublicFactCheck:
    fact_check = db.scalar(select(FactCheck).where(FactCheck.slug == slug, PUBLISHED))
    if fact_check is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vérification introuvable")
    # Compteur de lectures, incrémenté en base sans conflit entre lectures simultanées.
    db.execute(update(FactCheck).where(FactCheck.id == fact_check.id).values(views=FactCheck.views + 1))
    db.commit()
    return PublicFactCheck(**rules.to_public(db, fact_check))


@router.get("/corrections", response_model=list[PublicCorrectionEntry])
def list_corrections(db: DbSession, page: PageParams) -> list[PublicCorrectionEntry]:
    """Page « Corrections et mises à jour » : toutes les notes publiées, de la plus récente à la plus ancienne."""
    rows = db.execute(
        select(FactCheckCorrection, FactCheck)
        .join(FactCheck, FactCheckCorrection.fact_check_id == FactCheck.id)
        .where(PUBLISHED)
        .order_by(FactCheckCorrection.created_at.desc())
        .limit(page.limit)
        .offset(page.offset)
    ).all()
    return [
        PublicCorrectionEntry(
            date=correction.created_at,
            kind=correction.kind,
            text=correction.text,
            slug=fact_check.slug,
            title=fact_check.title,
            lang=fact_check.lang,
        )
        for correction, fact_check in rows
    ]


def _legacy_slug(db: DbSession, path: str) -> str:
    slug = db.scalar(select(FactCheck.slug).where(FactCheck.legacy_path.in_(legacy_candidates(path)), PUBLISHED))
    if slug is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Aucune redirection pour cette adresse")
    return slug


@router.get("/redirects", response_model=dict[str, str])
def resolve_legacy_path(db: DbSession, path: Annotated[str, Query(min_length=1, max_length=500)]) -> dict[str, str]:
    """Nouvelle adresse d'un ancien article WordPress, pour une redirection 301 (cahier, section 40)."""
    return {"slug": _legacy_slug(db, path)}


@router.get("/legacy-redirect", include_in_schema=False)
def legacy_redirect(
    db: DbSession,
    path: Annotated[str | None, Query(max_length=500)] = None,
    x_legacy_path: Annotated[str | None, Header(max_length=500)] = None,
) -> RedirectResponse:
    """
    Redirection 301 d'une ancienne adresse WordPress vers sa vérification.

    Appelée par le serveur web (deployment/production/nginx.conf) pour toute adresse inconnue du site,
    avec l'adresse demandée dans l'en-tête X-Legacy-Path ; une réponse 404 lui fait afficher la page « introuvable ».
    """
    requested = x_legacy_path or path
    if not requested:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Aucune redirection pour cette adresse")
    slug = _legacy_slug(db, requested)
    return RedirectResponse(f"/verifications/{quote(slug)}", status_code=status.HTTP_301_MOVED_PERMANENTLY)
