from functools import lru_cache
from typing import Annotated, Literal

from pydantic import Field, field_validator, model_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict
from sqlalchemy.engine import URL, make_url

# Valeurs d'exemple refusées en production.
_PLACEHOLDER_SECRETS = {"change-me", "replace-with-a-long-random-secret", ""}


class Settings(BaseSettings):
    """Configuration lue dans les variables d'environnement (et le fichier .env en local)."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    APP_NAME: str = "SaoCheck"
    APP_ENV: Literal["development", "test", "production"] = "development"
    DEBUG: bool = False
    API_V1_PREFIX: str = "/api/v1"

    # Origines autorisées à appeler l'API depuis un navigateur, séparées par des virgules.
    CORS_ORIGINS: Annotated[list[str], NoDecode] = Field(
        default=["http://localhost:5173", "http://127.0.0.1:5173"],
    )

    SECRET_KEY: str = "change-me"
    ALGORITHM: Literal["HS256", "HS384", "HS512"] = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(default=60, ge=5, le=24 * 60)

    POSTGRES_SERVER: str = "localhost"
    POSTGRES_PORT: int = 5432
    POSTGRES_DB: str = "saocheck"
    POSTGRES_USER: str = "saocheck"
    POSTGRES_PASSWORD: str = "saocheck"
    # Adresse complète de la base chez un hébergeur comme Neon :
    # « postgresql://utilisateur:mot-de-passe@hôte/base?sslmode=require ».
    # Si elle est renseignée, elle remplace les variables POSTGRES_* ci-dessus.
    DATABASE_URL_FULL: str = Field(default="", validation_alias="DATABASE_URL")

    # Adresse publique du tableau de bord, utilisée dans les liens des e-mails de notification.
    DASHBOARD_URL: str = "http://localhost:5173/dashboard"
    # Adresse publique du site, utilisée dans les liens d'invitation et de mot de passe oublié.
    SITE_URL: str = "http://localhost:5173"
    # Durée de validité d'un lien d'invitation ou de réinitialisation du mot de passe.
    PASSWORD_LINK_HOURS: int = Field(default=72, ge=1, le=24 * 14)

    # Clé de chiffrement des jetons d'accès des sources. Vide : dérivée de SECRET_KEY
    # (changer SECRET_KEY rend alors les jetons enregistrés illisibles ; il faudra les saisir à nouveau).
    CREDENTIALS_KEY: str = ""

    # Fichiers joints aux soumissions du public (stockés sur le disque du serveur).
    UPLOAD_DIR: str = "uploads"
    # Où ranger ces fichiers : « disk » (dossier UPLOAD_DIR) ou « database » (dans PostgreSQL), pour les
    # hébergeurs dont le disque est effacé à chaque redémarrage (offre gratuite de Render).
    STORAGE_BACKEND: Literal["disk", "database"] = "disk"
    # Adresse publique de l'API vue par les visiteurs, quand elle passe par le site (ex. Netlify qui relaie
    # « /api/* » vers Render) : « https://saocheck-demo.netlify.app/api/v1 ». Sert aux liens des images
    # envoyées ; vide, l'adresse est déduite de la requête reçue par l'API.
    PUBLIC_API_URL: str = ""
    # Jeton de la collecte planifiée de la veille (en-tête X-Collect-Token, envoyé par GitHub Actions).
    # Vide : la collecte planifiée est désactivée ; la collecte manuelle par un administrateur reste possible.
    COLLECT_TOKEN: str = ""

    # Sandbox IA de Code for Africa (passerelle compatible LiteLLM). La clé d'équipe et l'identifiant de la base
    # privée restent dans le .env du serveur ou de l'ordinateur qui lance le script : jamais dans le code ni le site.
    CFA_SANDBOX_URL: str = "https://gateway.sandbox.codeforafrica.org"
    CFA_SANDBOX_KEY: str = ""
    CFA_SANDBOX_KB_ID: str = ""
    CFA_SANDBOX_REGION: str = "eu-west-2"
    MAX_UPLOAD_FILES: int = Field(default=5, ge=1, le=20)
    MAX_UPLOAD_MB: int = Field(default=10, ge=1, le=100)
    # Fichier analysé par l'équipe (enregistrement audio, image, document).
    MAX_ANALYSIS_MB: int = Field(default=25, ge=1, le=200)
    # Document téléchargeable joint à un rapport ou à un cours EMI (PDF ou Word).
    MAX_DOCUMENT_MB: int = Field(default=20, ge=1, le=100)

    # Limite d'envois par adresse IP et par formulaire public.
    RATE_LIMIT_PER_MINUTE: int = Field(default=5, ge=1)
    RATE_LIMIT_PER_HOUR: int = Field(default=30, ge=1)
    # Limite des tentatives de connexion et des demandes de mot de passe par adresse IP.
    LOGIN_RATE_LIMIT_PER_MINUTE: int = Field(default=10, ge=1)
    LOGIN_RATE_LIMIT_PER_HOUR: int = Field(default=60, ge=1)

    # Notifications par e-mail : désactivées tant que SMTP_HOST ou NOTIFY_EMAILS est vide.
    SMTP_HOST: str = ""
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_FROM: str = "SaoCheck <no-reply@saocheck.org>"
    SMTP_STARTTLS: bool = True
    NOTIFY_EMAILS: Annotated[list[str], NoDecode] = Field(default=[])

    # Analyse automatique (étape 4c).
    # Modèle de représentation des phrases : nom Hugging Face ou dossier local. Il faut installer
    # requirements-ai.txt ; sans lui (ou avec « hashing »), une comparaison lexicale prend le relais.
    AI_EMBEDDING_MODEL: str = "dangvantuan/sentence-camembert-base"
    # Dossier des classifieurs entraînés par scripts/train_ai_models.py.
    AI_MODELS_DIR: str = "ai_models"
    # Seuils de similarité (0-1) : en dessous de AI_MATCH_MIN, rien n'est proposé ;
    # au-dessus de AI_MATCH_STRONG, le claim est présenté comme « déjà vérifié ».
    # Vides : valeurs adaptées au modèle utilisé.
    AI_MATCH_MIN: float | None = Field(default=None, ge=0, le=1)
    AI_MATCH_STRONG: float | None = Field(default=None, ge=0, le=1)

    @field_validator("AI_MATCH_MIN", "AI_MATCH_STRONG", mode="before")
    @classmethod
    def empty_is_default(cls, value: object) -> object:
        # « AI_MATCH_MIN= » dans le .env : valeur adaptée au modèle.
        return None if isinstance(value, str) and not value.strip() else value

    @field_validator("CORS_ORIGINS", "NOTIFY_EMAILS", mode="before")
    @classmethod
    def split_origins(cls, value: object) -> object:
        if isinstance(value, str):
            return [origin.strip() for origin in value.split(",") if origin.strip()]
        return value

    @model_validator(mode="after")
    def check_production(self) -> "Settings":
        """Refuse de démarrer en production avec une configuration dangereuse."""
        if self.APP_ENV == "production":
            if self.SECRET_KEY in _PLACEHOLDER_SECRETS or len(self.SECRET_KEY) < 32:
                raise ValueError("SECRET_KEY doit contenir au moins 32 caractères aléatoires en production.")
            if self.DEBUG:
                raise ValueError("DEBUG doit être désactivé en production.")
            if "*" in self.CORS_ORIGINS:
                raise ValueError("CORS_ORIGINS ne peut pas contenir « * » en production.")
        return self

    @property
    def email_enabled(self) -> bool:
        return bool(self.SMTP_HOST)

    @property
    def notifications_enabled(self) -> bool:
        return bool(self.SMTP_HOST and self.NOTIFY_EMAILS)

    @property
    def is_production(self) -> bool:
        return self.APP_ENV == "production"

    @property
    def DATABASE_URL(self) -> URL:
        if self.DATABASE_URL_FULL.strip():
            # Les hébergeurs donnent « postgres:// » ou « postgresql:// » : on impose le pilote installé (psycopg2).
            return make_url(self.DATABASE_URL_FULL.strip()).set(drivername="postgresql+psycopg2")
        # URL.create échappe les caractères spéciaux du mot de passe (@, :, /…).
        return URL.create(
            "postgresql+psycopg2",
            username=self.POSTGRES_USER,
            password=self.POSTGRES_PASSWORD,
            host=self.POSTGRES_SERVER,
            port=self.POSTGRES_PORT,
            database=self.POSTGRES_DB,
        )


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
