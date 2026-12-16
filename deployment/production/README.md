<div align="center">

<h1>SaoCheck · Guide de déploiement</h1>

<p><b>Mise en production de la plateforme sur un serveur Linux, à l'adresse <a href="https://www.saocheck.org">www.saocheck.org</a></b></p>

[![Docker Compose](https://img.shields.io/badge/Docker-Compose-4b5563?style=flat-square&labelColor=1f2937&logo=docker&logoColor=white)](#architecture)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4b5563?style=flat-square&labelColor=1f2937&logo=postgresql&logoColor=white)](#architecture)
[![nginx](https://img.shields.io/badge/nginx-reverse%20proxy-4b5563?style=flat-square&labelColor=1f2937&logo=nginx&logoColor=white)](#5-https-et-domaine)
[![HTTPS](https://img.shields.io/badge/HTTPS-Let's%20Encrypt-af101a?style=flat-square&labelColor=1f2937&logo=letsencrypt&logoColor=white)](#5-https-et-domaine)
[![Ubuntu](https://img.shields.io/badge/Ubuntu-22.04%20%C2%B7%2024.04-4b5563?style=flat-square&labelColor=1f2937&logo=ubuntu&logoColor=white)](#prérequis)

**[Architecture](#architecture)** · **[Prérequis](#prérequis)** · **[Installation](#1-préparer-le-serveur)** · **[Domaine](#5-https-et-domaine)** · **[Redirections](#6-anciennes-adresses-wordpress)** · **[Exploitation](#exploitation)** · **[Dépannage](#dépannage)**

</div>

---

## Architecture

La plateforme tourne dans trois conteneurs Docker : la base de données, l'API et le site. Le serveur web de l'hôte assure le HTTPS devant eux. Seul le port du site est ouvert, et uniquement sur la machine elle-même ; la base et l'API restent sur le réseau interne de Docker.

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'primaryColor': '#ffffff', 'primaryBorderColor': '#9ca3af', 'primaryTextColor': '#1f2937', 'lineColor': '#9ca3af', 'clusterBkg': '#f9fafb', 'clusterBorder': '#e5e7eb'}}}%%
flowchart LR
    V(["Visiteur"]) -- "HTTPS" --> H["nginx de l'hôte<br/>certificat Let's Encrypt<br/>saocheck.org → www"]
    H -- "127.0.0.1:8080" --> W

    subgraph DOCKER["Docker Compose · réseau interne"]
        direction LR
        W["web<br/>site React · nginx"] -- "/api/…" --> B["backend<br/>API FastAPI"]
        W -- "ancienne adresse" --> B
        B --> D[("db<br/>PostgreSQL 16")]
    end

    CRON(["cron de l'hôte"]) -. "veille horaire" .-> W
    CRON -. "sauvegarde quotidienne" .-> D

    classDef accent fill:#af101a,stroke:#af101a,color:#ffffff
    classDef dark fill:#1f2937,stroke:#1f2937,color:#ffffff
    class B accent
    class D dark
```

| Fichier | Rôle |
| --- | --- |
| [`docker-compose.yml`](docker-compose.yml) | Les trois conteneurs (`db`, `backend`, `web`), leurs volumes et leurs réglages |
| [`.env.example`](.env.example) | Modèle des réglages et des secrets, à copier en `.env` sur le serveur |
| [`nginx.conf`](nginx.conf) | Serveur web du conteneur `web` : pages, relais `/api`, anciennes adresses WordPress |
| [`security-headers.conf`](security-headers.conf) | En-têtes de sécurité de toutes les pages |
| [`host-nginx.conf`](host-nginx.conf) | Serveur web de l'hôte : HTTPS, redirection vers `www`, HSTS |
| [`backup.sh`](backup.sh) | Sauvegarde de la base et des fichiers envoyés, conservée 14 jours |
| [`collect.sh`](collect.sh) | Collecte horaire de la veille, lancée par le cron de l'hôte |

## Prérequis

| Élément | Minimum |
| --- | --- |
| Système | Ubuntu 22.04 ou 24.04 (ou Debian 12), accès SSH avec `sudo` |
| Ressources | 2 processeurs, 4 Go de mémoire (la construction du site en utilise plus d'1 Go), 20 Go de disque libre |
| Logiciels | Docker Engine avec l'extension Compose, nginx, certbot, git |
| Réseau | Ports 80 et 443 ouverts ; aucun autre port à exposer |
| Domaine | Accès à la zone DNS de `saocheck.org` |
| E-mails | Un compte SMTP d'envoi (ex. `no-reply@saocheck.org`) |

> [!WARNING]
> **Avant toute modification du domaine**, sauvegardez l'ancien site WordPress. Ces fichiers ne pourront plus être récupérés après la bascule :
> - l'export des articles : *Outils → Exporter → Articles* (fichier `.xml`, utilisé à l'[étape 6](#6-anciennes-adresses-wordpress)) ;
> - une sauvegarde complète chez l'hébergeur : fichiers (`wp-content/uploads`) et base MySQL ;
> - la liste actuelle des enregistrements DNS, en particulier MX, SPF et DKIM pour les e-mails.

---

## 1. Préparer le serveur

Installez Docker Engine et son extension Compose en suivant la [documentation officielle](https://docs.docker.com/engine/install/ubuntu/), puis :

```bash
sudo apt install nginx certbot git

sudo mkdir -p /opt/saocheck && sudo chown "$USER" /opt/saocheck
git clone https://github.com/P-Adjinsala/saocheck-platform.git /opt/saocheck
cd /opt/saocheck/deployment/production
mkdir -p logs backups
```

Toutes les commandes suivantes se lancent depuis `/opt/saocheck/deployment/production`.

## 2. Configurer `.env`

```bash
cp .env.example .env
chmod 600 .env
nano .env
```

| Variable | Valeur |
| --- | --- |
| `SECRET_KEY`, `POSTGRES_PASSWORD`, `COLLECT_TOKEN` | Une valeur différente pour chacune, générée avec `openssl rand -hex 32` |
| `SITE_URL`, `DASHBOARD_URL`, `PUBLIC_API_URL`, `CORS_ORIGINS` | Déjà réglées pour `https://www.saocheck.org` ; à adapter pour un essai sur un sous-domaine |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | Le compte d'envoi d'e-mails |
| `STORAGE_BACKEND` | `database` (recommandé) : images et documents dans PostgreSQL, une seule sauvegarde |

> [!CAUTION]
> Le fichier `.env` contient tous les secrets de la plateforme. Il reste sur le serveur, en `chmod 600` : ne le versionnez pas, ne l'envoyez pas par e-mail ni par messagerie.

## 3. Reprendre les données existantes

La base de démonstration actuelle (Neon) est copiée dans PostgreSQL **avant** le premier démarrage de l'API, pour éviter que celle-ci ne crée des tables vides.

```bash
docker compose up -d db

# Coller l'adresse de connexion Neon (directe, sans « -pooler »), puis Entrée.
# Rien ne s'affiche et rien n'est gardé dans l'historique du terminal.
read -rs NEON_URL
docker compose exec -T -e NEON_URL="$NEON_URL" db \
  sh -c 'pg_dump "$NEON_URL" --format=custom --no-owner --no-privileges' > neon.dump
unset NEON_URL

docker compose exec -T db \
  sh -c 'pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --no-owner --no-privileges' < neon.dump
```

> [!NOTE]
> Si `pg_dump` signale une version de serveur plus récente (Neon en PostgreSQL 17), remplacez `postgres:16` par `postgres:17` dans `docker-compose.yml`, supprimez le volume (`docker compose down -v`) et recommencez cette étape.

<details>
<summary><b>Installation neuve, sans reprise de données</b></summary>

<br>

Passez directement à l'étape 4, puis créez le premier compte administrateur :

```bash
docker compose exec backend python -m scripts.create_admin
```

L'adresse et le mot de passe sont demandés ; le mot de passe ne s'affiche pas.

</details>

## 4. Démarrer la plateforme

```bash
docker compose up -d --build
docker compose logs -f backend
curl http://127.0.0.1:8080/api/v1/health
```

Au démarrage, l'API applique les migrations de la base. Au premier démarrage, elle entraîne aussi les modèles d'IA, ce qui prend quelques minutes. `docker compose ps` doit montrer les trois conteneurs à l'état `running`, et `backend` à l'état `healthy`.

## 5. HTTPS et domaine

La mise en ligne se fait en deux temps : un essai sur un sous-domaine, sans toucher au site actuel, puis la bascule du domaine principal.

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'primaryColor': '#ffffff', 'primaryBorderColor': '#9ca3af', 'primaryTextColor': '#1f2937', 'lineColor': '#9ca3af'}}}%%
flowchart LR
    A["DNS beta.saocheck.org<br/>→ IP du serveur"] --> B["Certificat<br/>beta"] --> C["Essai<br/>et validation"] --> D["TTL de @ et www<br/>à 300 s, la veille"] --> E["DNS @ et www<br/>→ IP du serveur"] --> F["Certificat<br/>www + racine"]
    classDef accent fill:#af101a,stroke:#af101a,color:#ffffff
    class E accent
```

### 5.1 Essai sur `beta.saocheck.org`

1. Dans la zone DNS, ajoutez un enregistrement **A** `beta.saocheck.org` vers l'adresse IP du serveur.
2. Copiez [`host-nginx.conf`](host-nginx.conf) dans `/etc/nginx/sites-available/saocheck` en remplaçant `www.saocheck.org` et `saocheck.org` par `beta.saocheck.org`. Ne gardez actif que le premier bloc (port 80) : les blocs 443 se réfèrent à un certificat qui n'existe pas encore.
3. Activez le site et obtenez le certificat :
   ```bash
   sudo mkdir -p /var/www/certbot
   sudo ln -s /etc/nginx/sites-available/saocheck /etc/nginx/sites-enabled/
   sudo nginx -t && sudo systemctl reload nginx
   sudo certbot certonly --webroot -w /var/www/certbot -d beta.saocheck.org
   ```
4. Activez les blocs 443, puis `sudo nginx -t && sudo systemctl reload nginx`.
5. Dans `.env`, réglez provisoirement les adresses sur `https://beta.saocheck.org`, puis `docker compose up -d --build`.

**À vérifier :** le portail, une vérification, un cours avec son attestation, la connexion au tableau de bord, une publication, l'envoi d'une image et un e-mail de mot de passe oublié.

### 5.2 Bascule de `www.saocheck.org`

1. **La veille**, baissez la durée de cache (TTL) des enregistrements `@` et `www` à 300 secondes.
2. **Le jour J**, faites pointer `@` et `www` vers l'adresse IP du serveur : enregistrements **A** (et **AAAA** si le serveur a une adresse IPv6). Un `www` en CNAME est remplacé.
3. Remettez [`host-nginx.conf`](host-nginx.conf) tel quel, avec seulement le premier bloc actif, rechargez nginx, puis :
   ```bash
   sudo certbot certonly --webroot -w /var/www/certbot -d www.saocheck.org -d saocheck.org
   ```
4. Activez les blocs 443 et rechargez nginx. Remettez les adresses de `.env` sur `https://www.saocheck.org`, puis `docker compose up -d --build`.
5. Faites recharger nginx après chaque renouvellement automatique du certificat :
   ```bash
   echo 'systemctl reload nginx' | sudo tee /etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh
   sudo chmod +x /etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh
   ```

> [!IMPORTANT]
> Ne modifiez **que** les enregistrements A/AAAA de `@` et `www`. Les enregistrements MX et TXT (SPF, DKIM) et les autres sous-domaines restent tels quels, sans quoi les e-mails `@saocheck.org` cessent de fonctionner.

**À vérifier :** `http://saocheck.org` et `https://saocheck.org` mènent à `https://www.saocheck.org`, le cadenas HTTPS est valide, et une adresse inconnue affiche la page « introuvable ».

## 6. Anciennes adresses WordPress

Chaque ancien article repris sur la plateforme est redirigé (301) vers sa vérification : les liens partagés et le référencement sont conservés. Les adresses techniques de WordPress (`/wp-admin`, `/wp-content/…`, `/feed`) répondent `410 Gone`.

```bash
docker compose cp export-wordpress.xml backend:/tmp/export.xml
docker compose exec backend python -m scripts.legacy_redirects /tmp/export.xml --unmatched /tmp/a-completer.csv
```

Le script rapproche chaque ancien article d'une vérification, par son slug puis par son titre, et affiche le résultat **sans rien enregistrer**.

1. Récupérez les adresses sans correspondance : `docker compose cp backend:/tmp/a-completer.csv .`
2. Complétez la colonne `slug` à la main, puis relancez le script avec ce fichier en plus de l'export.
3. Quand le résultat est juste, relancez avec `--apply` pour l'enregistrer.

```bash
curl -I https://www.saocheck.org/2024/05/un-ancien-article/
# HTTP/2 301
# location: /verifications/…
```

> [!NOTE]
> Seules les vérifications présentes sur la plateforme peuvent recevoir une redirection. Un ancien article non repris aboutit à la page « introuvable » (404).

## 7. Tâches planifiées

Ajoutez ces deux lignes avec `crontab -e` :

```cron
# Veille : collecte des sources toutes les heures
17 * * * * /opt/saocheck/deployment/production/collect.sh >> /opt/saocheck/deployment/production/logs/collect.log 2>&1
# Sauvegarde quotidienne de la base et des fichiers
30 2 * * * /opt/saocheck/deployment/production/backup.sh  >> /opt/saocheck/deployment/production/logs/backup.log 2>&1
```

> [!NOTE]
> La collecte de la démo tourne aussi dans GitHub Actions (*Actions → Veille - collecte des sources*). Désactivez ce workflow (*Disable workflow*) une fois la collecte du serveur en place, pour qu'une seule collecte tourne.

---

## Exploitation

### Mettre à jour

```bash
cd /opt/saocheck && git pull
cd deployment/production && docker compose up -d --build
```

Les migrations de la base s'appliquent automatiquement au redémarrage de l'API.

### Sauvegardes

Les sauvegardes sont écrites dans `backups/` et gardées 14 jours. Une sauvegarde qui reste sur le serveur ne protège pas d'une panne de ce serveur : **copiez-en une ailleurs chaque semaine**, par exemple avec `rsync` vers un autre serveur ou `rclone` vers un stockage en ligne.

<details>
<summary><b>Restaurer une sauvegarde</b></summary>

<br>

```bash
docker compose stop backend
docker compose exec -T db \
  sh -c 'pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists --no-owner' \
  < backups/saocheck-AAAAMMJJ-HHMM.dump
docker compose start backend
```

Testez une restauration au moins une fois, sur une copie, avant d'en avoir besoin.

</details>

### Commandes utiles

| Action | Commande |
| --- | --- |
| État des conteneurs | `docker compose ps` |
| Journal de l'API | `docker compose logs -f backend` |
| Redémarrer l'API | `docker compose restart backend` |
| Console PostgreSQL | `docker compose exec db sh -c 'psql -U "$POSTGRES_USER" "$POSTGRES_DB"'` |
| Sauvegarde immédiate | `./backup.sh` |
| Collecte immédiate | `./collect.sh` |
| Réentraîner l'IA | `docker compose exec backend rm ai_models/classifiers.joblib`, puis `docker compose restart backend` |

### Après la mise en ligne

- [ ] Déclarer `https://www.saocheck.org/sitemap.xml` dans Google Search Console.
- [ ] Vérifier l'accès au site depuis les réseaux mobiles du Tchad (Airtel, Moov) et du Cameroun (MTN, Orange).
- [ ] Vérifier le lendemain que `logs/backup.log` et `logs/collect.log` ne signalent pas d'erreur.
- [ ] Conserver le fichier `neon.dump` hors du serveur, puis le supprimer du serveur.

---

## Dépannage

| Symptôme | Cause probable et solution |
| --- | --- |
| `502 Bad Gateway` | L'API n'a pas démarré : `docker compose ps`, puis `docker compose logs backend` |
| L'API refuse de démarrer | `SECRET_KEY` de moins de 32 caractères, `CORS_ORIGINS` contenant `*`, ou mot de passe de la base différent de celui du volume existant |
| Liens des e-mails vers `localhost` | Régler `SITE_URL` et `DASHBOARD_URL` dans `.env`, puis `docker compose up -d` |
| Images cassées | `PUBLIC_API_URL` doit valoir `https://www.saocheck.org/api/v1` |
| Une ancienne adresse donne 404 | Elle n'est associée à aucune vérification publiée : voir l'[étape 6](#6-anciennes-adresses-wordpress) |
| Certificat refusé par certbot | Le DNS ne pointe pas encore vers le serveur (vérifier avec `dig +short www.saocheck.org`) ou le port 80 est fermé |
| La construction du site échoue | Mémoire insuffisante : ajouter un fichier d'échange (swap) de 2 Go, puis relancer |

<div align="center">

<br>

<sub>SaoCheck · initiative de WenakLabs · plateforme développée dans le cadre de l'AI for Good Fellowship de Code for Africa · <a href="../../README.md">README du projet</a></sub>

</div>
