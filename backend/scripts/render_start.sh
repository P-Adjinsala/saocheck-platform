#!/bin/sh
# Démarrage du service sur Render (commande « Start »), depuis le dossier backend.
set -e
alembic upgrade head
# Render est devant l'API : on lui fait confiance pour l'adresse des visiteurs et le https des liens d'images.
exec uvicorn app.main:app --host 0.0.0.0 --port "${PORT:-8000}" --proxy-headers --forwarded-allow-ips "*"
