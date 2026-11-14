#!/usr/bin/env sh
cd "$(dirname "$0")"
if [ ! -f .env ]; then
  cp .env.example .env
  echo "Le fichier .env a été créé. Ouvrez-le, collez la clé et les identifiants, puis relancez."
  exit 0
fi
python3 sandbox_check.py
