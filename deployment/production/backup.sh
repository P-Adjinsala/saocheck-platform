#!/bin/sh
# Sauvegarde de SaoCheck : la base PostgreSQL (avec les fichiers envoyés si STORAGE_BACKEND=database)
# et le volume uploads (fichiers envoyés si STORAGE_BACKEND=disk).
#
# Usage, depuis n'importe quel dossier :  ./deployment/production/backup.sh
# Tous les jours à 2 h 30 (crontab -e) :
#   30 2 * * * /opt/saocheck/deployment/production/backup.sh >> /opt/saocheck/deployment/production/backups/backup.log 2>&1
#
# Les sauvegardes restent sur le serveur : en copier régulièrement une ailleurs (voir README.md, « Sauvegardes »).
set -eu

cd "$(dirname "$0")"
backup_dir="${BACKUP_DIR:-$(pwd)/backups}"
keep_days="${KEEP_DAYS:-14}"
stamp=$(date +%Y%m%d-%H%M)

mkdir -p "$backup_dir"
chmod 700 "$backup_dir"

# Base de données, au format de pg_restore.
docker compose exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" --format=custom' \
  > "$backup_dir/saocheck-$stamp.dump.part"
mv "$backup_dir/saocheck-$stamp.dump.part" "$backup_dir/saocheck-$stamp.dump"

# Fichiers envoyés (volume uploads), lus par l'image de l'API : aucune autre image à télécharger.
docker compose run --rm --no-deps -T --user root -v "$backup_dir:/backup" --entrypoint sh backend \
  -c "tar -czf /backup/uploads-$stamp.tar.gz -C /app uploads"

# Les sauvegardes de plus de $keep_days jours sont supprimées.
find "$backup_dir" -name 'saocheck-*.dump' -mtime +"$keep_days" -delete
find "$backup_dir" -name 'uploads-*.tar.gz' -mtime +"$keep_days" -delete

echo "$(date '+%Y-%m-%d %H:%M') sauvegarde terminée : saocheck-$stamp.dump, uploads-$stamp.tar.gz"
