"""Initial SaoCheck AI business schema.

Revision ID: 0001_initial
"""
import sqlalchemy as sa

from alembic import op

revision = "0001_initial"
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "users",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("full_name", sa.String(150), nullable=False),
        sa.Column("email", sa.String(255), nullable=False),
        sa.Column("password_hash", sa.String(255), nullable=False),
        sa.Column("role", sa.String(30), nullable=False, server_default="analyst"),
        sa.Column("status", sa.String(30), nullable=False, server_default="active"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )
    op.create_index("ix_users_email", "users", ["email"], unique=True)
    op.create_index("ix_users_role", "users", ["role"])
    op.create_index("ix_users_status", "users", ["status"])

    op.create_table(
        "sources",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("name", sa.String(150), nullable=False),
        sa.Column("type", sa.String(30), nullable=False),
        sa.Column("url", sa.String(1000), nullable=False),
        sa.Column("platform", sa.String(50)),
        sa.Column("region", sa.String(100)),
        sa.Column("active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("reliability_score", sa.Float(), nullable=False, server_default="0.5"),
        sa.Column("last_checked_at", sa.DateTime(timezone=True)),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )
    op.create_index("ix_sources_name", "sources", ["name"])
    op.create_index("ix_sources_type", "sources", ["type"])
    op.create_index("ix_sources_platform", "sources", ["platform"])
    op.create_index("ix_sources_region", "sources", ["region"])
    op.create_index("ix_sources_active", "sources", ["active"])

    op.create_table(
        "contents",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("source_id", sa.String(36), sa.ForeignKey("sources.id", ondelete="CASCADE"), nullable=False),
        sa.Column("external_id", sa.String(255)),
        sa.Column("text", sa.Text(), nullable=False),
        sa.Column("url", sa.String(1000)),
        sa.Column("author", sa.String(255)),
        sa.Column("published_at", sa.DateTime(timezone=True)),
        sa.Column("language", sa.String(20)),
        sa.Column("content_hash", sa.String(128)),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.UniqueConstraint("source_id", "external_id", name="uq_contents_source_external_id"),
        sa.UniqueConstraint("content_hash", name="uq_contents_content_hash"),
    )
    op.create_index("ix_contents_source_id", "contents", ["source_id"])
    op.create_index("ix_contents_published_at", "contents", ["published_at"])
    op.create_index("ix_contents_language", "contents", ["language"])
    op.create_index("ix_contents_content_hash", "contents", ["content_hash"])

    op.create_table(
        "claims",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("content_id", sa.String(36), sa.ForeignKey("contents.id", ondelete="SET NULL")),
        sa.Column("claim_text", sa.Text(), nullable=False),
        sa.Column("claim_type", sa.String(50), nullable=False, server_default="general"),
        sa.Column("platform", sa.String(50)),
        sa.Column("submitter_email", sa.String(255)),
        sa.Column("status", sa.String(30), nullable=False, server_default="pending"),
        sa.Column("risk_level", sa.String(30), nullable=False, server_default="medium"),
        sa.Column("created_by", sa.String(36), sa.ForeignKey("users.id", ondelete="SET NULL")),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )
    for name, cols in [
        ("ix_claims_content_id", ["content_id"]), ("ix_claims_claim_type", ["claim_type"]),
        ("ix_claims_status", ["status"]), ("ix_claims_risk_level", ["risk_level"]),
        ("ix_claims_created_by", ["created_by"]),
    ]:
        op.create_index(name, "claims", cols)

    op.create_table(
        "investigations",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("claim_id", sa.String(36), sa.ForeignKey("claims.id", ondelete="CASCADE"), nullable=False),
        sa.Column("assigned_to", sa.String(36), sa.ForeignKey("users.id", ondelete="SET NULL")),
        sa.Column("status", sa.String(30), nullable=False, server_default="open"),
        sa.Column("priority", sa.String(30), nullable=False, server_default="normal"),
        sa.Column("decision", sa.Text()),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("closed_at", sa.DateTime(timezone=True)),
    )
    for name, cols in [
        ("ix_investigations_claim_id", ["claim_id"]), ("ix_investigations_assigned_to", ["assigned_to"]),
        ("ix_investigations_status", ["status"]), ("ix_investigations_priority", ["priority"]),
    ]:
        op.create_index(name, "investigations", cols)

    op.create_table(
        "evidence",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("investigation_id", sa.String(36), sa.ForeignKey("investigations.id", ondelete="CASCADE"), nullable=False),
        sa.Column("source_url", sa.String(1000), nullable=False),
        sa.Column("source_title", sa.String(500)),
        sa.Column("excerpt", sa.Text()),
        sa.Column("relevance_score", sa.Float()),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )
    op.create_index("ix_evidence_investigation_id", "evidence", ["investigation_id"])

    op.create_table(
        "ai_analyses",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("claim_id", sa.String(36), sa.ForeignKey("claims.id", ondelete="CASCADE"), nullable=False),
        sa.Column("model", sa.String(150), nullable=False),
        sa.Column("prediction", sa.String(100), nullable=False),
        sa.Column("confidence", sa.Float()),
        sa.Column("reasoning", sa.Text()),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )
    op.create_index("ix_ai_analyses_claim_id", "ai_analyses", ["claim_id"])

    op.create_table(
        "alerts",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("claim_id", sa.String(36), sa.ForeignKey("claims.id", ondelete="CASCADE"), nullable=False),
        sa.Column("risk_level", sa.String(30), nullable=False),
        sa.Column("title", sa.String(255), nullable=False),
        sa.Column("message", sa.Text(), nullable=False),
        sa.Column("acknowledged", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )
    for name, cols in [
        ("ix_alerts_claim_id", ["claim_id"]), ("ix_alerts_risk_level", ["risk_level"]),
        ("ix_alerts_acknowledged", ["acknowledged"]),
    ]:
        op.create_index(name, "alerts", cols)

    op.create_table(
        "fact_checks",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("claim_id", sa.String(36), sa.ForeignKey("claims.id", ondelete="CASCADE"), nullable=False),
        sa.Column("verdict", sa.String(50), nullable=False),
        sa.Column("explanation", sa.Text()),
        sa.Column("evidence_summary", sa.Text()),
        sa.Column("validated_by", sa.String(36), sa.ForeignKey("users.id", ondelete="SET NULL")),
        sa.Column("published_at", sa.DateTime(timezone=True)),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.UniqueConstraint("claim_id", name="uq_fact_checks_claim_id"),
    )
    for name, cols in [
        ("ix_fact_checks_claim_id", ["claim_id"]), ("ix_fact_checks_verdict", ["verdict"]),
        ("ix_fact_checks_validated_by", ["validated_by"]), ("ix_fact_checks_published_at", ["published_at"]),
    ]:
        op.create_index(name, "fact_checks", cols)


def downgrade():
    op.drop_table("fact_checks")
    op.drop_table("alerts")
    op.drop_table("ai_analyses")
    op.drop_table("evidence")
    op.drop_table("investigations")
    op.drop_table("claims")
    op.drop_table("contents")
    op.drop_table("sources")
    op.drop_index("ix_users_status", table_name="users")
    op.drop_index("ix_users_role", table_name="users")
    op.drop_index("ix_users_email", table_name="users")
    op.drop_table("users")
