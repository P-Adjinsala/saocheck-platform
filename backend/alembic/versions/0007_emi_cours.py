"""Espace EMI : les guides et ressources deviennent des cours, et les cours d'exemple entrent dans la base.

Revision ID: 0007_emi_cours

- « guide » et « ressource » sont fondus dans « cours » (même contenu : présentation et modules) ;
- les 8 cours d'exemple du portail (app/data/emi_courses.json) sont enregistrés comme publiés, avec leurs photos,
  sauf si une publication porte déjà la même adresse. L'équipe les modifie ensuite depuis le tableau de bord.

Pas de retour arrière : on ne sait plus quel cours était un guide ou une ressource, et les cours importés
ont pu être modifiés par l'équipe.
"""

import sqlalchemy as sa
from sqlalchemy.orm import Session

from alembic import op

revision = "0007_emi_cours"
down_revision = "0006_stored_files"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute(sa.text("UPDATE publications SET type = 'cours' WHERE type IN ('guide', 'ressource')"))

    from app.services.emi_courses import import_emi_courses

    session = Session(bind=op.get_bind())
    import_emi_courses(session)
    session.flush()


def downgrade() -> None:
    pass
