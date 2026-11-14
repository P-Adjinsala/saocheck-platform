"""Tableau de bord : veille, sources, investigations, alertes, membres de l'équipe, publications.

Revision ID: 0004_dashboard

- Numéros de référence attribués par la base (SIG-0001, INV-0001, AL-0001), y compris aux lignes existantes.
- Sources : identifiant, catégorie, fréquence, jeton chiffré, état de la dernière synchronisation, journal.
- Affirmations : titre, thématique, lien, origine ; contenus : audience relevée par le collecteur.
- Investigations : mode d'analyse, paramètres, verdict proposé, fichiers analysés.
- Membres : profil, préférences, dernière connexion ; liens d'invitation et de mot de passe oublié.
- Mots-clés surveillés, réglages de la plateforme, publications (guides, cours, articles…).
- Le contexte et la conclusion des fact-checks passent au HTML (éditeur riche) : le texte existant
  est converti en paragraphes.
"""

import html

import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

from alembic import op

revision = "0004_dashboard"
down_revision = "0003_editorial_fact_checks"
branch_labels = None
depends_on = None

NOW = sa.text("now()")


def _uuid_pk() -> sa.Column:
    return sa.Column("id", sa.String(36), primary_key=True)


def _number(table: str) -> None:
    op.add_column(table, sa.Column("number", sa.Integer(), sa.Identity(always=False), nullable=False))
    op.create_unique_constraint(f"{table}_number_key", table, ["number"])


def _text_to_html(value: str | None) -> str | None:
    """Texte brut → paragraphes HTML (le texte est échappé)."""
    if not value or value.lstrip().startswith("<"):
        return value
    paragraphs = [part.strip() for part in value.replace("\r\n", "\n").split("\n\n") if part.strip()]
    return "".join(f"<p>{html.escape(part).replace(chr(10), '<br>')}</p>" for part in paragraphs)


def _html_to_text(value: str | None) -> str | None:
    if not value or not value.lstrip().startswith("<"):
        return value
    import re

    text = re.sub(r"</p>\s*", "\n\n", value)
    text = re.sub(r"<br\s*/?>", "\n", text)
    text = re.sub(r"<[^>]+>", "", text)
    return html.unescape(text).strip()


def _convert_fact_checks(convert) -> None:
    connection = op.get_bind()
    rows = connection.execute(sa.text("SELECT id, context, conclusion FROM fact_checks")).all()
    for row in rows:
        connection.execute(
            sa.text("UPDATE fact_checks SET context = :context, conclusion = :conclusion WHERE id = :id"),
            {"id": row.id, "context": convert(row.context), "conclusion": convert(row.conclusion)},
        )


def upgrade() -> None:
    # --- Références ---------------------------------------------------------
    for table in ("claims", "investigations", "alerts"):
        _number(table)

    # --- Affirmations et contenus ---------------------------------------------
    op.add_column("claims", sa.Column("title", sa.String(300), nullable=True))
    op.add_column("claims", sa.Column("thematique", sa.String(40), nullable=True))
    op.add_column("claims", sa.Column("source_url", sa.String(1000), nullable=True))
    op.add_column("claims", sa.Column("origin", sa.String(20), server_default="team", nullable=False))
    op.create_index("ix_claims_thematique", "claims", ["thematique"])
    op.create_index("ix_claims_origin", "claims", ["origin"])
    op.create_index("ix_claims_platform", "claims", ["platform"])
    op.create_index("ix_claims_created_at", "claims", ["created_at"])
    # Les affirmations créées depuis une soumission du public gardent leur origine.
    op.execute(
        "UPDATE claims SET origin = 'public' WHERE id IN (SELECT claim_id FROM public_submissions WHERE claim_id IS NOT NULL)"
    )

    op.add_column("contents", sa.Column("shares", sa.Integer(), nullable=True))
    op.add_column("contents", sa.Column("views", sa.Integer(), nullable=True))
    op.create_index("ix_contents_created_at", "contents", ["created_at"])

    # --- Investigations -------------------------------------------------------
    op.add_column("investigations", sa.Column("created_by", sa.String(36), nullable=True))
    op.create_foreign_key(
        "investigations_created_by_fkey", "investigations", "users", ["created_by"], ["id"], ondelete="SET NULL"
    )
    op.add_column("investigations", sa.Column("mode", sa.String(20), server_default="text", nullable=False))
    op.add_column(
        "investigations",
        sa.Column("parameters", postgresql.JSONB(), server_default=sa.text("'{}'::jsonb"), nullable=False),
    )
    op.add_column("investigations", sa.Column("verdict", sa.String(50), nullable=True))
    op.create_index("ix_investigations_created_at", "investigations", ["created_at"])

    op.create_table(
        "investigation_files",
        _uuid_pk(),
        sa.Column(
            "investigation_id", sa.String(36), sa.ForeignKey("investigations.id", ondelete="CASCADE"), nullable=False
        ),
        sa.Column("original_name", sa.String(255), nullable=False),
        sa.Column("storage_path", sa.String(500), nullable=False, unique=True),
        sa.Column("content_type", sa.String(100), nullable=False),
        sa.Column("size", sa.Integer(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=NOW, nullable=False),
    )
    op.create_index("ix_investigation_files_investigation_id", "investigation_files", ["investigation_id"])

    # --- Alertes --------------------------------------------------------------
    op.add_column("alerts", sa.Column("acknowledged_by", sa.String(36), nullable=True))
    op.add_column("alerts", sa.Column("acknowledged_at", sa.DateTime(timezone=True), nullable=True))
    op.add_column("alerts", sa.Column("created_by", sa.String(36), nullable=True))
    op.create_foreign_key(
        "alerts_acknowledged_by_fkey", "alerts", "users", ["acknowledged_by"], ["id"], ondelete="SET NULL"
    )
    op.create_foreign_key("alerts_created_by_fkey", "alerts", "users", ["created_by"], ["id"], ondelete="SET NULL")
    op.create_index("ix_alerts_created_at", "alerts", ["created_at"])

    # --- Sources --------------------------------------------------------------
    op.add_column("sources", sa.Column("identifier", sa.String(255), nullable=True))
    op.add_column("sources", sa.Column("category", sa.String(40), nullable=True))
    op.add_column("sources", sa.Column("frequency", sa.String(20), server_default="hourly", nullable=False))
    op.add_column("sources", sa.Column("credentials_encrypted", sa.Text(), nullable=True))
    op.add_column("sources", sa.Column("last_status", sa.String(20), server_default="never", nullable=False))
    op.add_column("sources", sa.Column("last_error", sa.Text(), nullable=True))
    op.execute("UPDATE sources SET last_status = 'ok' WHERE last_checked_at IS NOT NULL")

    op.create_table(
        "source_events",
        _uuid_pk(),
        sa.Column("source_id", sa.String(36), sa.ForeignKey("sources.id", ondelete="CASCADE"), nullable=False),
        sa.Column("kind", sa.String(20), nullable=False),
        sa.Column("count", sa.Integer(), server_default="0", nullable=False),
        sa.Column("message", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=NOW, nullable=False),
    )
    op.create_index("ix_source_events_source_id", "source_events", ["source_id"])
    op.create_index("ix_source_events_created_at", "source_events", ["created_at"])

    # --- Membres --------------------------------------------------------------
    op.add_column("users", sa.Column("phone", sa.String(40), nullable=True))
    op.add_column("users", sa.Column("organization", sa.String(150), nullable=True))
    op.add_column("users", sa.Column("job_title", sa.String(150), nullable=True))
    op.add_column("users", sa.Column("bio", sa.Text(), nullable=True))
    op.add_column("users", sa.Column("avatar", sa.Text(), nullable=True))
    op.add_column(
        "users", sa.Column("preferences", postgresql.JSONB(), server_default=sa.text("'{}'::jsonb"), nullable=False)
    )
    op.add_column("users", sa.Column("last_login_at", sa.DateTime(timezone=True), nullable=True))
    op.add_column("users", sa.Column("password_changed_at", sa.DateTime(timezone=True), nullable=True))

    op.create_table(
        "password_tokens",
        _uuid_pk(),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("token_hash", sa.String(64), nullable=False, unique=True),
        sa.Column("purpose", sa.String(20), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("used_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=NOW, nullable=False),
    )
    op.create_index("ix_password_tokens_user_id", "password_tokens", ["user_id"])

    # --- Veille et réglages ---------------------------------------------------
    op.create_table(
        "watch_keywords",
        _uuid_pk(),
        sa.Column("term", sa.String(100), nullable=False, unique=True),
        sa.Column("active", sa.Boolean(), server_default="true", nullable=False),
        sa.Column("created_by", sa.String(36), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=NOW, nullable=False),
    )
    op.create_table(
        "app_settings",
        sa.Column("key", sa.String(60), primary_key=True),
        sa.Column("value", postgresql.JSONB(), nullable=False),
        sa.Column("updated_by", sa.String(36), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=NOW, nullable=False),
    )

    # --- Publications ---------------------------------------------------------
    op.create_table(
        "publications",
        _uuid_pk(),
        sa.Column("type", sa.String(20), nullable=False),
        sa.Column("status", sa.String(20), server_default="draft", nullable=False),
        sa.Column("lang", sa.String(2), server_default="fr", nullable=False),
        sa.Column("slug", sa.String(200), nullable=False, unique=True),
        sa.Column("title", sa.String(300), nullable=False),
        sa.Column("summary", sa.Text(), nullable=True),
        sa.Column("thematique", sa.String(40), nullable=True),
        sa.Column("secondary_thematiques", postgresql.JSONB(), server_default=sa.text("'[]'::jsonb"), nullable=False),
        sa.Column("category", sa.String(20), nullable=True),
        sa.Column("icon", sa.String(40), nullable=True),
        sa.Column("image", postgresql.JSONB(), nullable=True),
        sa.Column("content", postgresql.JSONB(), server_default=sa.text("'{}'::jsonb"), nullable=False),
        sa.Column("author_id", sa.String(36), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("author_name", sa.String(150), nullable=True),
        sa.Column("views", sa.Integer(), server_default="0", nullable=False),
        sa.Column("published_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=NOW, nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=NOW, nullable=False),
    )
    op.create_index("ix_publications_type", "publications", ["type"])
    op.create_index("ix_publications_status", "publications", ["status"])
    op.create_index("ix_publications_lang", "publications", ["lang"])
    op.create_index("ix_publications_published_at", "publications", ["published_at"])

    # --- Fact-checks : lectures, contexte et conclusion en HTML ---------------
    op.add_column("fact_checks", sa.Column("views", sa.Integer(), server_default="0", nullable=False))
    _convert_fact_checks(_text_to_html)


def downgrade() -> None:
    _convert_fact_checks(_html_to_text)
    op.drop_column("fact_checks", "views")

    op.drop_table("publications")
    op.drop_table("app_settings")
    op.drop_table("watch_keywords")
    op.drop_table("password_tokens")
    for column in (
        "password_changed_at",
        "last_login_at",
        "preferences",
        "avatar",
        "bio",
        "job_title",
        "organization",
        "phone",
    ):
        op.drop_column("users", column)

    op.drop_table("source_events")
    for column in ("last_error", "last_status", "credentials_encrypted", "frequency", "category", "identifier"):
        op.drop_column("sources", column)

    op.drop_index("ix_alerts_created_at", table_name="alerts")
    op.drop_constraint("alerts_created_by_fkey", "alerts", type_="foreignkey")
    op.drop_constraint("alerts_acknowledged_by_fkey", "alerts", type_="foreignkey")
    for column in ("created_by", "acknowledged_at", "acknowledged_by"):
        op.drop_column("alerts", column)

    op.drop_table("investigation_files")
    op.drop_index("ix_investigations_created_at", table_name="investigations")
    op.drop_constraint("investigations_created_by_fkey", "investigations", type_="foreignkey")
    for column in ("verdict", "parameters", "mode", "created_by"):
        op.drop_column("investigations", column)

    op.drop_index("ix_contents_created_at", table_name="contents")
    op.drop_column("contents", "views")
    op.drop_column("contents", "shares")

    for index in ("ix_claims_created_at", "ix_claims_platform", "ix_claims_origin", "ix_claims_thematique"):
        op.drop_index(index, table_name="claims")
    for column in ("origin", "source_url", "thematique", "title"):
        op.drop_column("claims", column)

    for table in ("alerts", "investigations", "claims"):
        op.drop_constraint(f"{table}_number_key", table, type_="unique")
        op.drop_column(table, "number")
