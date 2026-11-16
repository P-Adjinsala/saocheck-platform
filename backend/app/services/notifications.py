"""
Envoi d'e-mails : notification de l'équipe quand un formulaire public arrive, liens d'invitation
et de réinitialisation du mot de passe.

Désactivé tant que SMTP_HOST n'est pas renseigné (et NOTIFY_EMAILS pour les notifications d'équipe).
Les envois se font après la réponse (tâche de fond) et un échec n'affecte jamais l'enregistrement.
Les notifications ne contiennent pas de données personnelles : seulement le type de message et un lien.
"""

import logging
import smtplib
from email.message import EmailMessage

from app.core.config import settings

logger = logging.getLogger(__name__)

LABELS = {
    "contact": "Nouveau message de contact",
    "error_report": "Nouveau signalement d'erreur",
    "submission": "Nouvelle information soumise par le public",
    "topic": "Nouvelle proposition de sujet",
    "account": "Nouvelle demande de compte à valider",
}


def send_email(recipients: list[str], subject: str, body: str) -> bool:
    """Envoie un e-mail texte ; renvoie False si l'envoi est désactivé ou a échoué."""
    if not settings.email_enabled or not recipients:
        return False
    message = EmailMessage()
    message["Subject"] = subject
    message["From"] = settings.SMTP_FROM
    message["To"] = ", ".join(recipients)
    message.set_content(body)
    try:
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=15) as smtp:
            if settings.SMTP_STARTTLS:
                smtp.starttls()
            if settings.SMTP_USER:
                smtp.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            smtp.send_message(message)
        return True
    except (smtplib.SMTPException, OSError):
        logger.exception("Échec de l'envoi de l'e-mail « %s »", subject)
        return False


def notify_team(kind: str, item_id: str) -> None:
    if not settings.notifications_enabled:
        return
    subject = LABELS.get(kind, "Nouveau message du public")
    send_email(
        settings.NOTIFY_EMAILS,
        f"[SaoCheck] {subject}",
        f"{subject}.\n\nConsultez-le dans le tableau de bord : {settings.DASHBOARD_URL}\nRéférence : {item_id}\n",
    )


def send_password_link(email: str, name: str, link: str, purpose: str) -> bool:
    if purpose == "invite":
        subject = "[SaoCheck] Invitation à rejoindre l'espace de l'équipe"
        intro = "Un compte a été créé pour vous sur l'espace de l'équipe SaoCheck."
        action = "Choisissez votre mot de passe pour l'activer"
    else:
        subject = "[SaoCheck] Réinitialisation de votre mot de passe"
        intro = "Une demande de réinitialisation du mot de passe a été faite pour votre compte SaoCheck."
        action = "Choisissez un nouveau mot de passe"
    body = (
        f"Bonjour {name},\n\n{intro}\n\n{action} en ouvrant ce lien (valable {settings.PASSWORD_LINK_HOURS} heures, "
        f"utilisable une seule fois) :\n{link}\n\n"
        "Si vous n'êtes pas à l'origine de cette demande, ignorez ce message.\n"
    )
    return send_email([email], subject, body)
