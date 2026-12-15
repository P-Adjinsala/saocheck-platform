#!/bin/sh
# Collecte horaire de la veille, lancée depuis le serveur lui-même (remplace le workflow GitHub Actions).
#
# Toutes les heures, à la 17e minute (crontab -e) :
#   17 * * * * /opt/saocheck/deployment/production/collect.sh >> /opt/saocheck/deployment/production/logs/collect.log 2>&1
#
# Le jeton est lu dans .env (COLLECT_TOKEN) et passé à curl par l'entrée standard : il n'apparaît pas dans
# la liste des processus du serveur.
set -eu

cd "$(dirname "$0")"
token=$(sed -n 's/^COLLECT_TOKEN=//p' .env | tr -d '"')
port=$(sed -n 's/^WEB_PORT=//p' .env | tr -d '"')

if [ -z "$token" ]; then
  echo "$(date '+%Y-%m-%d %H:%M') COLLECT_TOKEN est vide dans .env : collecte planifiée désactivée."
  exit 1
fi

result=$(printf 'X-Collect-Token: %s\n' "$token" | curl --silent --show-error --fail --max-time 280 \
  --request POST --header @- "http://127.0.0.1:${port:-8080}/api/v1/sources/collect/scheduled")
echo "$(date '+%Y-%m-%d %H:%M') $(printf '%s' "$result" | head -c 200)"
