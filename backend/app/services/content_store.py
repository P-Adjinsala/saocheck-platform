"""
Enregistrement des contenus collectés pour une source (dépôt d'un collecteur externe ou collecte intégrée).

Les doublons (même identifiant externe pour la source, ou même empreinte de texte) sont ignorés ;
chaque synchronisation est inscrite dans le journal de la source et son état est mis à jour.
"""

import uuid
from typing import Any

from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.core.periods import now
from app.models.content import Content
from app.models.source import Source, SourceEvent


def store_contents(
    db: Session, source: Source, items: list[dict[str, Any]], error: str | None = None
) -> tuple[list[str], int]:
    """Enregistre les contenus et le résultat de la synchronisation. Renvoie (identifiants créés, doublons)."""
    created_ids: list[str] = []
    if items:
        rows = [{**item, "id": str(uuid.uuid4()), "source_id": source.id} for item in items]
        statement = insert(Content).values(rows).on_conflict_do_nothing().returning(Content.id)
        created_ids = [row[0] for row in db.execute(statement).all()]
    duplicates = len(items) - len(created_ids)

    source.last_checked_at = now()
    if error:
        source.last_status, source.last_error = "error", error
        db.add(SourceEvent(source_id=source.id, kind="error", count=len(created_ids), message=error))
    else:
        source.last_status, source.last_error = "ok", None
        db.add(SourceEvent(source_id=source.id, kind="sync", count=len(created_ids)))
    db.commit()
    return created_ids, duplicates
