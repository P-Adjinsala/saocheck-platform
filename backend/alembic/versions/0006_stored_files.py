"""Fichiers envoyés rangés dans la base (STORAGE_BACKEND=database).

Revision ID: 0006_stored_files

Pour les hébergeurs dont le disque est effacé à chaque redémarrage : le fichier est gardé dans
PostgreSQL, sous le même chemin relatif que sur disque.
"""

import sqlalchemy as sa

from alembic import op

revision = "0006_stored_files"
down_revision = "0005_ai"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "stored_files",
        sa.Column("path", sa.String(300), primary_key=True),
        sa.Column("content", sa.LargeBinary(), nullable=False),
        sa.Column("content_type", sa.String(100), nullable=False),
        sa.Column("size", sa.Integer(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )


def downgrade() -> None:
    op.drop_table("stored_files")
