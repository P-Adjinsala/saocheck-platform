# Déployer SaoCheck sur le serveur de WenakLabs (www.saocheck.org)

Ce guide installe la plateforme sur un serveur Linux de WenakLabs et la met en ligne à l'adresse de l'ancien site WordPress, **www.saocheck.org**. Les liens vers les anciens articles continuent de fonctionner grâce à des redirections 301.

Tout tourne dans Docker : la base PostgreSQL, l'API et le site. Le serveur web de l'hôte (nginx) assure le HTTPS devant eux.

```
Visiteur ──HTTPS──▶ nginx de l'hôte (certificat Let's Encrypt, saocheck.org → www)
                      └─▶ 127.0.0.1:8080  conteneur « web » : site React + anciennes adresses WordPress
                                            ├─ /api/…           ─▶ conteneur « backend » (FastAPI)
                                            └─ adresse inconnue ─▶ backend : redirection 301 ou page 404
                                                                      └─▶ conteneur « db » (PostgreSQL 16)
```

| Fichier | Rôle |
| --- | --- |
| `docker-compose.yml` | Les trois conteneurs, leurs volumes et leurs réglages |
| `.env.example` | Modèle des réglages et des secrets, à copier en `.env` |
| `nginx.conf` | Serveur web du conteneur « web » : pages, `/api`, anciennes adresses WordPress |
| `security-headers.conf` | En-têtes de sécurité de toutes les pages |
| `host-nginx.conf` | Serveur web de l'hôte : HTTPS et domaine principal |
| `backup.sh` | Sauvegarde de la base et des fichiers envoyés |
| `collect.sh` | Collecte horaire de la veille, depuis le serveur |

## 1. À demander à WenakLabs

Avant de commencer, il faut obtenir ces informations :

1. **Le type de serveur.** Ce guide demande un serveur Linux (VPS ou machine dédiée) avec un accès SSH et `sudo`. Un hébergement mutualisé (cPanel, Plesk) ne permet pas de faire tourner Docker ni l'API Python. Dans ce cas, il faut un VPS.
2. **Les ressources.** Il faut au moins 2 processeurs, 4 Go de mémoire (la construction du site en demande à elle seule plus d'1 Go) et 20 Go de disque libre. Le système recommandé est Ubuntu 22.04 ou 24.04.
3. **Les autres sites du serveur.** Si nginx ou Apache tourne déjà sur ce serveur (pour d'autres sites), on ajoute simplement un site. Sinon, on installe nginx.
4. **L'accès aux DNS de saocheck.org.** Il faut savoir chez qui le domaine est enregistré et qui peut modifier ses enregistrements. Il faut aussi la liste actuelle de ces enregistrements, en particulier les e-mails (MX, SPF, DKIM), qui ne doivent pas changer.
5. **L'hébergement actuel du WordPress.** Il faut un accès à l'administration WordPress (pour l'export) et à l'hébergeur (pour une sauvegarde complète).
6. **L'envoi d'e-mails.** Il faut un compte SMTP pour les invitations et les mots de passe oubliés, par exemple une adresse `no-reply@saocheck.org`.

## 2. Avant de toucher au domaine : sauvegarder le WordPress

Ces fichiers ne pourront plus être récupérés une fois le domaine basculé :

- **L'export des articles** : dans l'administration WordPress, *Outils → Exporter → Articles*. On obtient un fichier `.xml`, qui sert aux redirections (étape 7).
- **Une sauvegarde complète** chez l'hébergeur : les fichiers (dossier `wp-content/uploads`, qui contient les images) et la base MySQL.
- **Le plan du site** : ouvrir `https://www.saocheck.org/wp-sitemap.xml` (ou `sitemap_index.xml` avec Yoast) et enregistrer chaque plan d'articles.

Seules les vérifications présentes sur la plateforme peuvent recevoir une redirection. Aujourd'hui, six articles de l'ancien site ont été repris (`backend/scripts/reprise_ancien_site.json`). **Il faut décider avec la rédaction** :
- soit reprendre les autres articles avant la bascule ;
- soit garder le WordPress en lecture seule sur un sous-domaine (par exemple `archive.saocheck.org`) et rediriger vers lui.

## 3. Préparer le serveur

```bash
# Docker Engine et son extension Compose : https://docs.docker.com/engine/install/ubuntu/
sudo apt install nginx certbot git

sudo mkdir -p /opt/saocheck && sudo chown "$USER" /opt/saocheck
git clone https://github.com/P-Adjinsala/saocheck-platform.git /opt/saocheck
cd /opt/saocheck/deployment/production
```

Le pare-feu doit laisser passer les ports 80 et 443, et c'est tout. La base et l'API ne sont jamais exposées.

## 4. Régler `.env`

```bash
cp .env.example .env
chmod 600 .env
nano .env
```

- **`POSTGRES_PASSWORD`, `COLLECT_TOKEN`** : une valeur nouvelle pour chacun, générée avec `openssl rand -hex 32`.
- **`SECRET_KEY`** : reprendre la valeur de l'API sur Render (*Environment*). Sinon, les jetons des sources déjà enregistrés devront être saisis à nouveau.
- **`SMTP_*`** : le compte d'envoi fourni par WenakLabs.

Ne mettez jamais `.env` dans le dépôt, dans un e-mail ou dans une conversation.

## 5. Démarrer et reprendre les données de Neon

On démarre d'abord la base seule, pour y restaurer les données actuelles avant que l'API ne crée des tables vides :

```bash
docker compose up -d db

# Coller l'adresse de connexion Neon, puis Entrée (rien ne s'affiche, rien n'est gardé dans l'historique).
read -rs NEON_URL
docker compose exec -T -e NEON_URL="$NEON_URL" db \
  sh -c 'pg_dump "$NEON_URL" --format=custom --no-owner --no-privileges' > neon.dump
unset NEON_URL

docker compose exec -T db sh -c 'pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --no-owner --no-privileges' < neon.dump
```

Si `pg_dump` signale une version de serveur plus récente (Neon en PostgreSQL 17), remplacez `postgres:16` par `postgres:17` dans `docker-compose.yml`. Supprimez ensuite le volume de la base (`docker compose down -v`), puis recommencez cette étape.

Ensuite, on démarre le reste :

```bash
docker compose up -d --build
docker compose logs -f backend      # migrations, puis entraînement des modèles d'IA au premier démarrage
curl http://127.0.0.1:8080/api/v1/health
```

Pour une installation neuve, sans reprise depuis Neon, lancez directement `docker compose up -d --build`, puis créez le premier administrateur :

```bash
docker compose exec backend python -m scripts.create_admin
```

## 6. Essayer sur un sous-domaine, sans toucher au site actuel

1. Chez le gestionnaire DNS, ajoutez un enregistrement **A** `beta.saocheck.org` qui pointe vers l'adresse IP du serveur.
2. Copiez `host-nginx.conf` dans `/etc/nginx/sites-available/saocheck`, en remplaçant `www.saocheck.org` et `saocheck.org` par `beta.saocheck.org`. Ne laissez actif que le premier bloc (port 80), puis activez le site :
   ```bash
   sudo mkdir -p /var/www/certbot
   sudo ln -s /etc/nginx/sites-available/saocheck /etc/nginx/sites-enabled/
   sudo nginx -t && sudo systemctl reload nginx
   sudo certbot certonly --webroot -w /var/www/certbot -d beta.saocheck.org
   ```
3. Activez les blocs 443, puis `sudo nginx -t && sudo systemctl reload nginx`.
4. Vérifiez :
   - le portail, une vérification, un cours et l'attestation ;
   - la connexion au tableau de bord et une publication ;
   - l'envoi d'un e-mail (mot de passe oublié) ;
   - l'envoi d'une image.

## 7. Associer les anciennes adresses WordPress

```bash
docker compose cp export-wordpress.xml backend:/tmp/export.xml
docker compose exec backend python -m scripts.legacy_redirects /tmp/export.xml --unmatched /tmp/a-completer.csv
```

Le script rapproche chaque ancien article d'une vérification, par son slug ou par son titre. Il affiche le résultat sans rien enregistrer.

Pour les adresses restées sans correspondance :
1. Récupérez le fichier avec `docker compose cp backend:/tmp/a-completer.csv .`.
2. Complétez la colonne `slug` à la main.
3. Relancez le script avec ce fichier CSV en plus.

Une fois le résultat juste, enregistrez-le en relançant le script avec `--apply`.

Pour vérifier une redirection :

```bash
curl -I https://beta.saocheck.org/2024/05/un-ancien-article/
# HTTP/2 301 ; location: /verifications/…
```

Les adresses techniques de WordPress (`/wp-admin`, `/wp-content/…`, `/feed`) répondent « 410 Gone », pour que les moteurs de recherche les oublient.

## 8. Basculer www.saocheck.org

1. **La veille de la bascule**, chez le gestionnaire DNS, baissez la durée de cache (TTL) des enregistrements `@` et `www` à 300 secondes.
2. **Le jour de la bascule** :
   - Faites pointer `@` (saocheck.org) et `www` vers l'adresse IP du serveur, avec des enregistrements **A**, et **AAAA** si le serveur a une adresse IPv6. Si `www` est un CNAME, remplacez-le.
   - Ne touchez pas aux enregistrements MX, TXT (SPF, DKIM) ni aux autres sous-domaines.
3. Remettez `host-nginx.conf` tel quel (www.saocheck.org), avec seulement le premier bloc actif, puis rechargez nginx et obtenez le certificat :
   ```bash
   sudo certbot certonly --webroot -w /var/www/certbot -d www.saocheck.org -d saocheck.org
   ```
4. Activez les blocs 443, puis `sudo nginx -t && sudo systemctl reload nginx`. Certbot renouvelle ensuite le certificat tout seul. Après chaque renouvellement, nginx doit être rechargé :
   ```bash
   echo 'systemctl reload nginx' | sudo tee /etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh
   sudo chmod +x /etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh
   ```
5. Vérifiez que :
   - `http://saocheck.org` et `https://saocheck.org` mènent à `https://www.saocheck.org` ;
   - une ancienne adresse d'article redirige vers sa vérification ;
   - une adresse inconnue affiche la page « introuvable ».
6. Dans Google Search Console, déclarez `https://www.saocheck.org/sitemap.xml`.

## 9. Veille horaire

Le serveur ne se met jamais en veille : la collecte peut partir de lui-même. Ajoutez cette ligne avec `crontab -e` :

```
17 * * * * /opt/saocheck/deployment/production/collect.sh >> /opt/saocheck/deployment/production/logs/collect.log 2>&1
```

Créez d'abord le dossier : `mkdir -p /opt/saocheck/deployment/production/logs`.

Il faut ensuite arrêter l'ancienne collecte. Sur GitHub, dans *Actions → Veille - collecte des sources*, cliquez sur *Disable workflow*. Une autre solution consiste à garder ce workflow et à le faire pointer vers le serveur : variable `SAOCHECK_API_URL` = `https://www.saocheck.org/api/v1`, et secret `SAOCHECK_COLLECT_TOKEN` = la même valeur que `COLLECT_TOKEN`.

## 10. Sauvegardes

Ajoutez une sauvegarde quotidienne avec `crontab -e` :

```
30 2 * * * /opt/saocheck/deployment/production/backup.sh >> /opt/saocheck/deployment/production/logs/backup.log 2>&1
```

Les sauvegardes sont gardées 14 jours dans `backups/`. Une sauvegarde qui reste sur le même serveur ne protège pas d'une panne de ce serveur : **copiez-en une ailleurs chaque semaine**, par exemple vers un autre serveur de WenakLabs avec `rsync` ou vers un stockage en ligne avec `rclone`.

Pour restaurer, en remplaçant la date par celle de la sauvegarde choisie :

```bash
docker compose stop backend
docker compose exec -T db sh -c 'pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists --no-owner' \
  < backups/saocheck-AAAAMMJJ-HHMM.dump
docker compose start backend
```

Testez une restauration au moins une fois, sur une copie, avant d'en avoir besoin.

## 11. Mettre à jour la plateforme

```bash
cd /opt/saocheck
git pull
cd deployment/production
docker compose up -d --build        # les migrations de la base s'appliquent au démarrage de l'API
```

## 12. Après la bascule

- **Netlify (démo)** : gardez-la quelques semaines, puis remplacez-la par une redirection vers www.saocheck.org.
- **Render et Neon** : arrêtez-les une à deux semaines après la bascule, une fois les sauvegardes du serveur vérifiées. Gardez le fichier `neon.dump` en lieu sûr.
- **Clés** : changez le mot de passe Neon s'il a circulé, et ne réutilisez aucun ancien secret.

## Dépannage

| Symptôme | Où regarder |
| --- | --- |
| 502 Bad Gateway | `docker compose ps` puis `docker compose logs backend` : l'API a-t-elle démarré ? |
| L'API refuse de démarrer | `SECRET_KEY` trop courte, `CORS_ORIGINS` contient `*`, ou mot de passe de la base différent de celui du volume existant |
| Les liens des e-mails pointent vers localhost | `SITE_URL` et `DASHBOARD_URL` dans `.env`, puis `docker compose up -d` |
| Images cassées | `PUBLIC_API_URL` = `https://www.saocheck.org/api/v1` |
| Une ancienne adresse donne 404 | Elle n'est associée à aucune vérification publiée : étape 7 |
| Le site est inaccessible sur un opérateur mobile | Testez sur Airtel et Moov au Tchad, et sur MTN et Orange au Cameroun, avant d'annoncer la bascule |
