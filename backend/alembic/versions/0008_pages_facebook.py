"""Veille : pages Facebook de médias tchadiens à suivre.

Revision ID: 0008_pages_facebook

Les 16 pages de app/services/facebook_pages.py sont enregistrées comme sources Facebook,
sauf celles déjà présentes (même adresse). Pas de retour arrière : l'équipe a pu modifier ces sources.

La table est décrite ici avec les seules colonnes utiles à cette étape (et non avec le modèle Source,
qui reçoit des colonnes dans les migrations suivantes).
"""

import uuid

import sqlalchemy as sa

from alembic import op

revision = "0008_pages_facebook"
down_revision = "0007_emi_cours"
branch_labels = None
depends_on = None

sources = sa.table(
    "sources",
    sa.column("id", sa.String),
    sa.column("name", sa.String),
    sa.column("type", sa.String),
    sa.column("url", sa.String),
    sa.column("platform", sa.String),
    sa.column("identifier", sa.String),
    sa.column("region", sa.String),
    sa.column("frequency", sa.String),
    sa.column("active", sa.Boolean),
)


def upgrade() -> None:
    from app.services.facebook_pages import FACEBOOK_PAGES, page_identifier

    bind = op.get_bind()
    known = set(bind.scalars(sa.select(sources.c.url).where(sources.c.platform == "facebook")))
    rows = [
        {
            "id": str(uuid.uuid4()),
            "name": name,
            "type": "social_media",
            "url": url,
            "platform": "facebook",
            "identifier": page_identifier(url),
            "region": "national",
            "frequency": "hourly",
            "active": True,
        }
        for name, url in FACEBOOK_PAGES
        if url not in known
    ]
    if rows:
        op.bulk_insert(sources, rows)


def downgrade() -> None:
    pass
