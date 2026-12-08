"""Veille : flux RSS associé à une page de réseau social.

Revision ID: 0009_source_feed_url

Une page Facebook (ou un autre compte social) peut recevoir l'adresse d'un flux RSS/Atom qui reprend
ses publications ; la collecte intégrée lit alors ce flux comme celui d'un site de presse.
"""

import sqlalchemy as sa

from alembic import op

revision = "0009_source_feed_url"
down_revision = "0008_pages_facebook"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("sources", sa.Column("feed_url", sa.String(1000), nullable=True))


def downgrade() -> None:
    op.drop_column("sources", "feed_url")
