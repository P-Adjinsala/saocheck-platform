#!/bin/sh
# Construction du service sur Render (commande « Build »), depuis le dossier backend.
set -e
pip install -r requirements.txt
# Les modèles d'IA sont entraînés ici, à partir des claims de référence de la base : ils font partie du service
# déployé et survivent aux mises en veille (les fichiers écrits plus tard, eux, sont effacés au redémarrage).
python -m scripts.train_ai_models \
  || echo "Entraînement IA ignoré. Importez la base de référence, puis relancez un déploiement."
