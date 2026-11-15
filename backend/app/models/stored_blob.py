"""
Fichiers envoyés, rangés dans PostgreSQL quand STORAGE_BACKEND=database.

Sert aux hébergeurs dont le disque est effacé à chaque redémarrage (offre gratuite de Render) :
images des articles, pièces jointes du public, fichiers analysés par l'équipe.
La clé est le même chemin relatif que sur disque (« media/3f…e1.jpg »), ce qui laisse le reste du code inchangé.
"""

from datetime import datetime

from sqlalchemy import DateTime, Integer, LargeBinary, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class StoredBlob(Base):
    __tablename__ = "stored_files"

    path: Mapped[str] = mapped_column(String(300), primary_key=True)
    content: Mapped[bytes] = mapped_column(LargeBinary, nullable=False)
    content_type: Mapped[str] = mapped_column(String(100), nullable=False)
    size: Mapped[int] = mapped_column(Integer, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
