"""Fact-checks éditoriaux : contenu complet, langue et traduction, circuit éditorial, corrections, historique.

Revision ID: 0003_editorial_fact_checks

Les fact-checks existants sont conservés : l'ancienne explication devient la conclusion, le résumé des
preuves devient le contexte, le validateur devient le rédacteur en chef, et chaque article reçoit une
adresse provisoire. Comme les nouveaux champs obligatoires (thématique, résumé, sources…) sont vides, aucun
ancien article n'est publié automatiquement : un article déjà publié passe en « rédaction en chef » (à
compléter puis republier, sa date de publication est conservée), les autres deviennent des brouillons.
"""

import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

from alembic import op

revision = "0003_editorial_fact_checks"
down_revision = "0002_public_inputs"
branch_labels = None
depends_on = None

JSON_LIST = sa.text("'[]'::jsonb")


def upgrade() -> None:
    # 1. Lien avec l'affirmation interne : facultatif, plusieurs articles possibles (FR et EN),
    #    et un article publié n'est plus supprimé avec l'affirmation.
    op.drop_constraint("uq_fact_checks_claim_id", "fact_checks", type_="unique")
    op.drop_constraint("fact_checks_claim_id_fkey", "fact_checks", type_="foreignkey")
    op.alter_column("fact_checks", "claim_id", existing_type=sa.String(36), nullable=True)
    op.create_foreign_key(
        "fact_checks_claim_id_fkey", "fact_checks", "claims", ["claim_id"], ["id"], ondelete="SET NULL"
    )
    op.alter_column("fact_checks", "verdict", existing_type=sa.String(50), nullable=True)

    # 2. Le validateur devient le rédacteur en chef qui approuve la publication.
    op.drop_index("ix_fact_checks_validated_by", table_name="fact_checks")
    op.alter_column("fact_checks", "validated_by", new_column_name="approver_id")

    # 3. Nouvelles colonnes.
    columns = [
        sa.Column("slug", sa.String(200), nullable=True),
        sa.Column("lang", sa.String(2), nullable=False, server_default="fr"),
        sa.Column("translation_of_id", sa.String(36), nullable=True),
        sa.Column("legacy_path", sa.String(500), nullable=True),
        sa.Column("status", sa.String(20), nullable=False, server_default="draft"),
        sa.Column("thematique", sa.String(40), nullable=True),
        sa.Column("secondary_thematiques", postgresql.JSONB(), nullable=False, server_default=JSON_LIST),
        sa.Column("keywords", postgresql.JSONB(), nullable=False, server_default=JSON_LIST),
        sa.Column("title", sa.String(300), nullable=True),
        sa.Column("seo_title", sa.String(300), nullable=True),
        sa.Column("meta_description", sa.String(320), nullable=True),
        sa.Column("excerpt", sa.Text(), nullable=True),
        sa.Column("claim_statement", sa.Text(), nullable=True),
        sa.Column("context", sa.Text(), nullable=True),
        sa.Column("process", postgresql.JSONB(), nullable=False, server_default=JSON_LIST),
        sa.Column("evidence", postgresql.JSONB(), nullable=False, server_default=JSON_LIST),
        sa.Column("sources", postgresql.JSONB(), nullable=False, server_default=JSON_LIST),
        sa.Column("original_post", postgresql.JSONB(), nullable=True),
        sa.Column("contact", postgresql.JSONB(), nullable=True),
        sa.Column("conclusion", sa.Text(), nullable=True),
        sa.Column("image_url", sa.String(1000), nullable=True),
        sa.Column("image_alt", sa.String(500), nullable=True),
        sa.Column("image_caption", sa.String(500), nullable=True),
        sa.Column("image_credit", sa.String(300), nullable=True),
        sa.Column("author_id", sa.String(36), nullable=True),
        sa.Column("editor_id", sa.String(36), nullable=True),
        sa.Column("credits", postgresql.JSONB(), nullable=True),
        sa.Column("content_updated_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
    ]
    for column in columns:
        op.add_column("fact_checks", column)

    # 4. Reprise des fact-checks existants.
    op.execute(
        """
        UPDATE fact_checks AS fc SET
            slug = 'fact-check-' || substr(replace(fc.id, '-', ''), 1, 12),
            title = COALESCE(left(c.claim_text, 300), 'Fact-check'),
            claim_statement = c.claim_text,
            conclusion = fc.explanation,
            context = fc.evidence_summary,
            status = CASE WHEN fc.published_at IS NOT NULL THEN 'chief_review' ELSE 'draft' END
        FROM fact_checks AS f
        LEFT JOIN claims AS c ON c.id = f.claim_id
        WHERE f.id = fc.id
        """
    )
    op.drop_column("fact_checks", "explanation")
    op.drop_column("fact_checks", "evidence_summary")
    op.alter_column("fact_checks", "slug", existing_type=sa.String(200), nullable=False)
    op.alter_column("fact_checks", "title", existing_type=sa.String(300), nullable=False)

    # 5. Index et clés.
    op.create_index("ix_fact_checks_slug", "fact_checks", ["slug"], unique=True)
    op.create_index("ix_fact_checks_lang", "fact_checks", ["lang"])
    op.create_index("ix_fact_checks_status", "fact_checks", ["status"])
    op.create_index("ix_fact_checks_thematique", "fact_checks", ["thematique"])
    op.create_index("ix_fact_checks_translation_of_id", "fact_checks", ["translation_of_id"])
    op.create_index("ix_fact_checks_author_id", "fact_checks", ["author_id"])
    op.create_unique_constraint("fact_checks_legacy_path_key", "fact_checks", ["legacy_path"])
    op.create_foreign_key(
        "fact_checks_translation_of_id_fkey", "fact_checks", "fact_checks", ["translation_of_id"], ["id"], ondelete="SET NULL"
    )
    op.create_foreign_key("fact_checks_author_id_fkey", "fact_checks", "users", ["author_id"], ["id"], ondelete="SET NULL")
    op.create_foreign_key("fact_checks_editor_id_fkey", "fact_checks", "users", ["editor_id"], ["id"], ondelete="SET NULL")

    # 6. Corrections et historique du circuit éditorial.
    op.create_table(
        "fact_check_corrections",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("fact_check_id", sa.String(36), sa.ForeignKey("fact_checks.id", ondelete="CASCADE"), nullable=False),
        sa.Column("kind", sa.String(20), nullable=False),
        sa.Column("reason", sa.Text(), nullable=False),
        sa.Column("text", sa.Text(), nullable=False),
        sa.Column("previous_values", postgresql.JSONB(), nullable=False),
        sa.Column("new_values", postgresql.JSONB(), nullable=False),
        sa.Column("created_by", sa.String(36), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )
    op.create_index("ix_fact_check_corrections_fact_check_id", "fact_check_corrections", ["fact_check_id"])
    op.create_index("ix_fact_check_corrections_created_at", "fact_check_corrections", ["created_at"])

    op.create_table(
        "fact_check_events",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("fact_check_id", sa.String(36), sa.ForeignKey("fact_checks.id", ondelete="CASCADE"), nullable=False),
        sa.Column("actor_id", sa.String(36), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("action", sa.String(30), nullable=False),
        sa.Column("from_status", sa.String(20), nullable=True),
        sa.Column("to_status", sa.String(20), nullable=False),
        sa.Column("note", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )
    op.create_index("ix_fact_check_events_fact_check_id", "fact_check_events", ["fact_check_id"])


def downgrade() -> None:
    op.drop_table("fact_check_events")
    op.drop_table("fact_check_corrections")
    op.drop_constraint("fact_checks_editor_id_fkey", "fact_checks", type_="foreignkey")
    op.drop_constraint("fact_checks_author_id_fkey", "fact_checks", type_="foreignkey")
    op.drop_constraint("fact_checks_translation_of_id_fkey", "fact_checks", type_="foreignkey")
    op.drop_constraint("fact_checks_legacy_path_key", "fact_checks", type_="unique")
    for name in ("author_id", "translation_of_id", "thematique", "status", "lang", "slug"):
        op.drop_index(f"ix_fact_checks_{name}", table_name="fact_checks")

    op.add_column("fact_checks", sa.Column("explanation", sa.Text(), nullable=True))
    op.add_column("fact_checks", sa.Column("evidence_summary", sa.Text(), nullable=True))
    op.execute("UPDATE fact_checks SET explanation = conclusion, evidence_summary = context")
    for name in (
        "slug", "lang", "translation_of_id", "legacy_path", "status", "thematique", "secondary_thematiques", "keywords",
        "title", "seo_title", "meta_description", "excerpt", "claim_statement", "context", "process", "evidence",
        "sources", "original_post", "contact", "conclusion", "image_url", "image_alt", "image_caption", "image_credit",
        "author_id", "editor_id", "credits", "content_updated_at", "updated_at",
    ):
        op.drop_column("fact_checks", name)

    op.alter_column("fact_checks", "approver_id", new_column_name="validated_by")
    op.create_index("ix_fact_checks_validated_by", "fact_checks", ["validated_by"])
    # Les articles sans affirmation interne ou sans verdict ne rentrent pas dans l'ancien modèle.
    op.execute("DELETE FROM fact_checks WHERE claim_id IS NULL OR verdict IS NULL")
    op.alter_column("fact_checks", "verdict", existing_type=sa.String(50), nullable=False)
    op.drop_constraint("fact_checks_claim_id_fkey", "fact_checks", type_="foreignkey")
    op.alter_column("fact_checks", "claim_id", existing_type=sa.String(36), nullable=False)
    op.create_foreign_key("fact_checks_claim_id_fkey", "fact_checks", "claims", ["claim_id"], ["id"], ondelete="CASCADE")
    op.create_unique_constraint("uq_fact_checks_claim_id", "fact_checks", ["claim_id"])
