"""
Sources suivies par la veille.

Lecture : toute l'équipe. Création, modification, test et suppression : administrateurs.
"""

import hmac
from dataclasses import asdict
from datetime import timedelta
from typing import Annotated

from fastapi import APIRouter, Header, HTTPException, Query, status
from sqlalchemy import Select, func, or_, select

from app.api.deps import AdminUser, CurrentUser, DbSession, PageParams
from app.core.config import settings
from app.core.crypto import encrypt_secret
from app.core.periods import now
from app.models.alert import Alert
from app.models.claim import Claim
from app.models.content import Content
from app.models.source import Source, SourceEvent
from app.schemas.source import (
    CollectedSource,
    CollectionResult,
    SourceCreate,
    SourceEventOut,
    SourceListResponse,
    SourceOut,
    SourceOverview,
    SourcePlatform,
    SourceTestResult,
    SourceUpdate,
    SourceWithStats,
)
from app.services.collection import CollectionSummary, collect_due_sources, collect_source, is_collectable
from app.services.source_check import check_source

router = APIRouter()


def _apply_filters(query: Select, search: str | None, is_active: bool | None, platform: str | None) -> Select:
    """Filtres communs à la liste et au total, pour qu'ils restent toujours cohérents."""
    if search and search.strip():
        pattern = f"%{search.strip()}%"
        query = query.where(
            or_(
                Source.name.ilike(pattern),
                Source.url.ilike(pattern),
                Source.identifier.ilike(pattern),
                Source.platform.ilike(pattern),
                Source.region.ilike(pattern),
                Source.category.ilike(pattern),
            )
        )
    if is_active is not None:
        query = query.where(Source.active.is_(is_active))
    if platform:
        query = query.where(Source.platform == platform)
    return query


def _get_source_or_404(db: DbSession, source_id: str) -> Source:
    source = db.get(Source, source_id)
    if source is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Source introuvable")
    return source


def _counts(db: DbSession, source_ids: list[str]) -> tuple[dict[str, int], dict[str, int]]:
    """Contenus reçus sur 24 h et alertes levées sur 30 jours, par source."""
    if not source_ids:
        return {}, {}
    contents = dict(
        db.execute(
            select(Content.source_id, func.count(Content.id))
            .where(Content.source_id.in_(source_ids), Content.created_at >= now() - timedelta(hours=24))
            .group_by(Content.source_id)
        ).all()
    )
    alerts = dict(
        db.execute(
            select(Content.source_id, func.count(Alert.id))
            .join(Claim, Claim.content_id == Content.id)
            .join(Alert, Alert.claim_id == Claim.id)
            .where(Content.source_id.in_(source_ids), Alert.created_at >= now() - timedelta(days=30))
            .group_by(Content.source_id)
        ).all()
    )
    return contents, alerts


def _event_out(event: SourceEvent) -> SourceEventOut:
    return SourceEventOut(
        id=event.id,
        source_id=event.source_id,
        source_name=event.source.name,
        platform=event.source.platform,
        kind=event.kind,
        count=event.count,
        message=event.message,
        created_at=event.created_at,
    )


@router.post("", response_model=SourceOut, status_code=status.HTTP_201_CREATED)
def create_source(payload: SourceCreate, db: DbSession, _: AdminUser) -> Source:
    """Crée une source (administrateurs). Le jeton d'accès éventuel est chiffré."""
    values = payload.model_dump(mode="json", exclude={"credentials"})
    source = Source(**values)
    if payload.credentials:
        source.credentials_encrypted = encrypt_secret(payload.credentials.strip())
    db.add(source)
    db.commit()
    db.refresh(source)
    return source


@router.get("", response_model=SourceListResponse)
def list_sources(
    db: DbSession,
    _: CurrentUser,
    page: PageParams,
    search: Annotated[
        str | None, Query(max_length=100, description="Nom, adresse, plateforme, région ou catégorie")
    ] = None,
    is_active: Annotated[bool | None, Query(description="Filtrer selon le statut actif/inactif")] = None,
    platform: SourcePlatform | None = None,
) -> SourceListResponse:
    """Liste paginée des sources, avec leur activité récente."""
    sources = db.scalars(
        _apply_filters(select(Source), search, is_active, platform)
        .order_by(Source.active.desc(), Source.name)
        .limit(page.limit)
        .offset(page.offset)
    ).all()
    total = db.scalar(_apply_filters(select(func.count(Source.id)), search, is_active, platform)) or 0
    contents, alerts = _counts(db, [source.id for source in sources])
    items = [
        SourceWithStats(
            **SourceOut.model_validate(source).model_dump(),
            contents_24h=contents.get(source.id, 0),
            alerts_30d=alerts.get(source.id, 0),
        )
        for source in sources
    ]
    return SourceListResponse(items=items, total=total)


@router.get("/overview", response_model=SourceOverview)
def sources_overview(db: DbSession, _: CurrentUser) -> SourceOverview:
    """Chiffres de la page Sources et journal des derniers événements."""
    total = db.scalar(select(func.count(Source.id))) or 0
    active = db.scalar(select(func.count(Source.id)).where(Source.active.is_(True))) or 0
    reliability = db.scalar(select(func.avg(Source.reliability_score)))
    contents_24h = (
        db.scalar(select(func.count(Content.id)).where(Content.created_at >= now() - timedelta(hours=24))) or 0
    )
    alerts_30d = (
        db.scalar(
            select(func.count(Alert.id))
            .join(Claim, Alert.claim_id == Claim.id)
            .join(Content, Claim.content_id == Content.id)
            .where(Alert.created_at >= now() - timedelta(days=30))
        )
        or 0
    )
    events = db.scalars(select(SourceEvent).order_by(SourceEvent.created_at.desc()).limit(10)).all()
    return SourceOverview(
        total=total,
        active=active,
        average_reliability=round(float(reliability), 4) if reliability is not None else None,
        alerts_30d=alerts_30d,
        contents_24h=contents_24h,
        events=[_event_out(event) for event in events],
    )


def _collection_out(summary: CollectionSummary) -> CollectionResult:
    return CollectionResult(
        created=summary.created,
        signals=summary.signals,
        skipped=summary.skipped,
        sources=[CollectedSource(**asdict(item)) for item in summary.sources],
    )


@router.post("/collect/scheduled", response_model=CollectionResult)
def collect_scheduled(
    db: DbSession,
    x_collect_token: Annotated[str | None, Header(description="Jeton COLLECT_TOKEN du serveur")] = None,
) -> CollectionResult:
    """
    Collecte planifiée (GitHub Actions, toutes les heures) : lit les flux RSS des sources actives
    dont l'heure est venue. Protégée par le jeton COLLECT_TOKEN ; désactivée s'il n'est pas défini.
    """
    expected = settings.COLLECT_TOKEN.strip()
    if not expected or not x_collect_token or not hmac.compare_digest(x_collect_token.strip(), expected):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Jeton de collecte invalide")
    return _collection_out(collect_due_sources(db))


@router.post("/collect", response_model=CollectionResult)
def collect_now(db: DbSession, _: AdminUser) -> CollectionResult:
    """Collecte immédiate de toutes les sources RSS actives (administrateurs)."""
    return _collection_out(collect_due_sources(db, force=True))


@router.get("/{source_id}", response_model=SourceOut)
def get_source(source_id: str, db: DbSession, _: CurrentUser) -> Source:
    return _get_source_or_404(db, source_id)


@router.get("/{source_id}/events", response_model=list[SourceEventOut])
def list_source_events(source_id: str, db: DbSession, _: CurrentUser, page: PageParams) -> list[SourceEventOut]:
    _get_source_or_404(db, source_id)
    events = db.scalars(
        select(SourceEvent)
        .where(SourceEvent.source_id == source_id)
        .order_by(SourceEvent.created_at.desc())
        .limit(page.limit)
        .offset(page.offset)
    ).all()
    return [_event_out(event) for event in events]


@router.patch("/{source_id}", response_model=SourceOut)
def update_source(source_id: str, payload: SourceUpdate, db: DbSession, _: AdminUser) -> Source:
    """Met à jour partiellement une source (administrateurs)."""
    source = _get_source_or_404(db, source_id)
    values = payload.model_dump(mode="json", exclude_unset=True, exclude={"credentials"})
    for field, value in values.items():
        if value is None and field in ("name", "type", "url", "frequency", "active", "reliability_score"):
            continue  # champs obligatoires : null est ignoré
        setattr(source, field, value)
    if payload.credentials is not None:
        token = payload.credentials.strip()
        source.credentials_encrypted = encrypt_secret(token) if token else None
    db.commit()
    db.refresh(source)
    return source


@router.post("/{source_id}/test", response_model=SourceTestResult)
def test_source(source_id: str, db: DbSession, _: AdminUser) -> SourceTestResult:
    """Teste la connexion à la source et inscrit le résultat dans son journal."""
    source = _get_source_or_404(db, source_id)
    result = check_source(source)
    if not result.skipped:
        source.last_checked_at = now()
        source.last_status = "ok" if result.ok else "error"
        source.last_error = None if result.ok else result.message
    db.add(SourceEvent(source_id=source.id, kind="test" if result.ok else "error", message=result.message))
    db.commit()
    return result


@router.post("/{source_id}/collect", response_model=CollectedSource)
def collect_one(source_id: str, db: DbSession, _: AdminUser) -> CollectedSource:
    """Lit tout de suite le flux d'une source RSS et enregistre les nouveaux articles (administrateurs)."""
    source = _get_source_or_404(db, source_id)
    if not is_collectable(source):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="La collecte intégrée lit seulement les flux RSS ou Atom.",
        )
    return CollectedSource(**asdict(collect_source(db, source)))


@router.delete("/{source_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_source(
    source_id: str,
    db: DbSession,
    _: AdminUser,
    permanent: Annotated[bool, Query(description="Supprimer définitivement (seulement sans contenu collecté)")] = False,
) -> None:
    """
    Par défaut, désactive la source : l'historique des contenus et analyses associés est conservé.
    Avec `permanent=true`, supprime une source qui n'a encore rien collecté (erreur de saisie).
    """
    source = _get_source_or_404(db, source_id)
    if not permanent:
        source.active = False
        db.commit()
        return
    if db.scalar(select(func.count(Content.id)).where(Content.source_id == source.id)):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cette source a déjà des contenus collectés : désactivez-la pour conserver l'historique",
        )
    db.delete(source)
    db.commit()
