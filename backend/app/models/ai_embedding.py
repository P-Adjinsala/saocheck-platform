"""
Représentation vectorielle d'un texte, calculée une fois par le modèle de phrases puis réutilisée.

Le calcul est coûteux sans carte graphique : on garde le vecteur avec l'empreinte du texte et le nom
du modèle ; il est recalculé si le texte change ou si l'on change de modèle.
"""

import uuid
from datetime import datetime

from sqlalchemy import DateTime, LargeBinary, String, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class AIEmbedding(Base):
    __tablename__ = "ai_embeddings"
    __table_args__ = (UniqueConstraint("item_type", "item_id", "model", name="ai_embeddings_item_model_key"),)

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    # reference | fact_check | claim
    item_type: Mapped[str] = mapped_column(String(20), nullable=False)
    item_id: Mapped[str] = mapped_column(String(36), nullable=False)
    model: Mapped[str] = mapped_column(String(200), nullable=False)
    text_hash: Mapped[str] = mapped_column(String(64), nullable=False)
    # Vecteur float32 normalisé.
    vector: Mapped[bytes] = mapped_column(LargeBinary, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
