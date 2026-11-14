"""Analyse automatique : base de référence, vecteurs des textes, détail des analyses.

Revision ID: 0005_ai

- reference_claims : claims déjà vérifiés (classeur consolidé Tchad & Sahel, X-Fact…), pour retrouver
  une vérification existante et entraîner les classifieurs.
- ai_embeddings : vecteurs calculés par le modèle de phrases, réutilisés d'une analyse à l'autre.
- ai_analyses.details : résultat complet de l'analyse (similaires, type, thématique, verdict suggéré).
"""

import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

from alembic import op

revision = "0005_ai"
down_revision = "0004_dashboard"
branch_labels = None
depends_on = None

NOW = sa.text("now()")


def upgrade() -> None:
    op.create_table(
        "reference_claims",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("external_id", sa.String(50), nullable=False, unique=True),
        sa.Column("claim_text", sa.Text(), nullable=False),
        sa.Column("verdict", sa.String(50), nullable=True),
        sa.Column("verdict_label", sa.String(100), nullable=False),
        sa.Column("manipulation_type", sa.String(40), nullable=True),
        sa.Column("thematique", sa.String(40), nullable=True),
        sa.Column("platform", sa.String(100), nullable=True),
        sa.Column("dataset", sa.String(100), nullable=True),
        sa.Column("country", sa.String(100), nullable=True),
        sa.Column("chad_related", sa.Boolean(), server_default="false", nullable=False),
        sa.Column("url", sa.String(1000), nullable=True),
        sa.Column("reviewed_on", sa.Date(), nullable=True),
        sa.Column("quality", sa.String(30), server_default="validé", nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=NOW, nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=NOW, nullable=False),
    )
    op.create_index("ix_reference_claims_verdict", "reference_claims", ["verdict"])
    op.create_index("ix_reference_claims_manipulation_type", "reference_claims", ["manipulation_type"])
    op.create_index("ix_reference_claims_thematique", "reference_claims", ["thematique"])
    op.create_index("ix_reference_claims_dataset", "reference_claims", ["dataset"])

    op.create_table(
        "ai_embeddings",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("item_type", sa.String(20), nullable=False),
        sa.Column("item_id", sa.String(36), nullable=False),
        sa.Column("model", sa.String(200), nullable=False),
        sa.Column("text_hash", sa.String(64), nullable=False),
        sa.Column("vector", sa.LargeBinary(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=NOW, nullable=False),
        sa.UniqueConstraint("item_type", "item_id", "model", name="ai_embeddings_item_model_key"),
    )

    op.add_column(
        "ai_analyses",
        sa.Column("details", postgresql.JSONB(), server_default="{}", nullable=False),
    )


def downgrade() -> None:
    op.drop_column("ai_analyses", "details")
    op.drop_table("ai_embeddings")
    op.drop_table("reference_claims")
