#!/bin/sh
# Démarrage de l'API sur un serveur (deployment/production/docker-compose.yml), depuis le dossier backend.
set -e
alembic upgrade head

# Les modèles d'IA sont entraînés au premier démarrage, à partir des claims de référence de la base, puis gardés
# dans le volume ai_models. Pour les réentraîner : supprimer ai_models/classifiers.joblib et redémarrer l'API.
if [ ! -f "${AI_MODELS_DIR:-ai_models}/classifiers.joblib" ]; then
  python -m scripts.train_ai_models \
    || echo "Entraînement IA ignoré : importez la base de référence, puis redémarrez l'API."
fi

# Seul le serveur web du site (conteneur « web ») joint l'API : on lui fait confiance pour l'adresse des visiteurs.
exec uvicorn app.main:app --host 0.0.0.0 --port 8000 --proxy-headers --forwarded-allow-ips "*"
