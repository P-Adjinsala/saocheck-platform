"""Veille : pages Facebook de médias tchadiens à suivre.

Revision ID: 0008_pages_facebook

Les 16 pages de app/services/facebook_pages.py sont enregistrées comme sources Facebook,
sauf celles déjà présentes (même adresse). Pas de retour arrière : l'équipe a pu modifier ces sources.
"""

from sqlalchemy.orm import Session

from alembic import op

revision = "0008_pages_facebook"
down_revision = "0007_emi_cours"
branch_labels = None
depends_on = None


def upgrade() -> None:
    from app.services.facebook_pages import add_facebook_pages

    session = Session(bind=op.get_bind())
    add_facebook_pages(session)


def downgrade() -> None:
    pass
