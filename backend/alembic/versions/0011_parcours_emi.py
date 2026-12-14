"""Cours EMI au format « parcours de formation ».

Revision ID: 0011_parcours_emi

Les 8 cours d'exemple deviennent de véritables parcours : fiche pédagogique, objectifs, modules avec durée
et leçons, études de cas, quiz noté avec attestation, évaluation pratique, conclusion et guide du formateur
(app/data/emi_parcours.json). Leur image, rubrique, icône, statut et documents joints sont conservés.

Avant la mise à jour, la version précédente de chaque cours est copiée dans la table publication_backups :
le travail éventuel de l'équipe sur ces cours n'est pas perdu.
"""

import json
from pathlib import Path

import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Session

from alembic import op

revision = "0011_parcours_emi"
down_revision = "0010_publication_directe"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "publication_backups",
        sa.Column("id", sa.Integer, primary_key=True, autoincrement=True),
        sa.Column("publication_id", sa.String(36), nullable=False, index=True),
        sa.Column("slug", sa.String(200), nullable=False),
        sa.Column("title", sa.String(300), nullable=False),
        sa.Column("summary", sa.Text, nullable=True),
        sa.Column("content", JSONB, nullable=False),
        sa.Column("reason", sa.String(200), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )

    from app.services.emi_courses import DATA, upgrade_emi_parcours

    slugs = [course["slug"] for course in json.loads(Path(DATA / "emi_parcours.json").read_text("utf-8"))["courses"]]
    op.get_bind().execute(
        sa.text(
            "INSERT INTO publication_backups (publication_id, slug, title, summary, content, reason) "
            "SELECT id, slug, title, summary, content, 'avant le passage au format parcours (0011)' "
            "FROM publications WHERE type = 'cours' AND slug = ANY(:slugs)"
        ),
        {"slugs": slugs},
    )

    session = Session(bind=op.get_bind())
    upgrade_emi_parcours(session)
    session.flush()


def downgrade() -> None:
    # Les cours restent au nouveau format ; leurs versions précédentes sont dans publication_backups.
    op.drop_table("publication_backups")
