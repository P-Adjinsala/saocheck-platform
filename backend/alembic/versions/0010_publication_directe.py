"""Publication directe : fin de la chaîne de validation.

Revision ID: 0010_publication_directe

Les vérifications en cours de circuit (« edition », « chief_review ») et les publications en relecture
(« review ») redeviennent des brouillons : leur rédacteur les publie lui-même quand il le souhaite.
Rien n'est publié automatiquement. L'historique des articles garde la trace des anciennes étapes.
"""

from alembic import op

revision = "0010_publication_directe"
down_revision = "0009_source_feed_url"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute("UPDATE fact_checks SET status = 'draft' WHERE status IN ('edition', 'chief_review')")
    op.execute("UPDATE publications SET status = 'draft' WHERE status = 'review'")


def downgrade() -> None:
    # Les étapes d'origine ne sont pas conservées : les brouillons restent des brouillons.
    pass
