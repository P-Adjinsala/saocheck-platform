# 🔎 SaoCheck AI

### Plateforme intelligente de vérification de l'information pour l'Afrique Centrale

<p align="center">
  <strong>Détecter · Analyser · Vérifier · Documenter · Informer</strong>
</p>

<p align="center">
  SaoCheck AI est une plateforme de fact-checking assistée par intelligence artificielle,
  conçue pour faciliter la détection, l'analyse et la vérification des informations
  circulant dans l'espace numérique en Afrique Centrale.
</p>

<p align="center">

![Status](https://img.shields.io/badge/status-active%20development-af101a?style=for-the-badge)
![Frontend](https://img.shields.io/badge/frontend-React%20%2B%20TypeScript-2b5bb5?style=for-the-badge)
![Backend](https://img.shields.io/badge/backend-FastAPI-009688?style=for-the-badge)
![Database](https://img.shields.io/badge/database-PostgreSQL-336791?style=for-the-badge)
![AI](https://img.shields.io/badge/AI-Gemini%20%2B%20ML-11651d?style=for-the-badge)
![License](https://img.shields.io/badge/license-TBD-555555?style=for-the-badge)

</p>

---

## 🌍 À propos du projet

**SaoCheck AI** est une plateforme numérique dédiée à la lutte contre la désinformation et à la promotion d'une information fiable.

Le projet est développé dans le cadre de la **fellowship Code for Africa × WenakLabs**, avec une orientation particulière vers les réalités informationnelles de l'Afrique Centrale.

La plateforme vise à combiner :

* 🤖 **Intelligence artificielle**
* 🔎 **Fact-checking humain**
* 📚 **Gestion structurée des sources**
* 📊 **Analyse des contenus et des affirmations**
* 🚨 **Détection des contenus à risque**
* 🧑🏽‍💻 **Workflow d'investigation**
* 🌐 **Portail public de vérification**
* 📈 **Tableaux de bord analytiques**

L'objectif n'est pas de remplacer le travail du fact-checker, mais de **l'assister, accélérer l'analyse et structurer le processus de vérification**.

---

# 🎯 Vision

> **Construire une infrastructure de confiance informationnelle adaptée aux contextes africains.**

SaoCheck AI ambitionne de fournir un environnement permettant de passer progressivement de :

```text
Information
     ↓
Détection
     ↓
Analyse IA
     ↓
Investigation humaine
     ↓
Validation
     ↓
Publication
     ↓
Information vérifiée
```

---

# 🏗️ Architecture globale

```mermaid
flowchart TB

    USER["🌍 Utilisateur public"]
    FACT["🧑🏽‍💻 Fact-checker"]
    ADMIN["👨🏽‍💼 Administrateur"]

    FRONT["💻 Frontend<br/>React + TypeScript + Tailwind"]
    API["⚡ API<br/>FastAPI"]

    AUTH["🔐 Authentification"]
    CLAIM["🔎 Claims"]
    CONTENT["📰 Contents"]
    SOURCE["📚 Sources"]
    INVEST["🧪 Investigations"]
    DASH["📊 Dashboard"]

    AI["🤖 AI Engine"]
    GEMINI["Gemini / LLM"]
    ML["Transformers / ML"]

    DB[("🐘 PostgreSQL")]

    USER --> FRONT
    FACT --> FRONT
    ADMIN --> FRONT

    FRONT --> API

    API --> AUTH
    API --> CLAIM
    API --> CONTENT
    API --> SOURCE
    API --> INVEST
    API --> DASH

    CLAIM --> AI
    CONTENT --> AI
    INVEST --> AI

    AI --> GEMINI
    AI --> ML

    AUTH --> DB
    CLAIM --> DB
    CONTENT --> DB
    SOURCE --> DB
    INVEST --> DB
    DASH --> DB
```

---

# 🔄 Workflow de vérification

```mermaid
flowchart LR

    A["📰 Contenu signalé"] --> B["🔎 Extraction des affirmations"]

    B --> C["🤖 Analyse IA"]

    C --> D{"Évaluation"}

    D -->|Faible risque| E["🟢 Vérification rapide"]
    D -->|Risque moyen| F["🟠 Investigation"]
    D -->|Risque élevé| G["🔴 Investigation approfondie"]

    E --> H["📚 Vérification des sources"]
    F --> H
    G --> H

    H --> I["🧑🏽‍💻 Validation humaine"]

    I --> J["✅ Verdict"]

    J --> K["🌐 Publication"]

    K --> L["📊 Suivi & statistiques"]
```

---

# 🧩 Modules de la plateforme

| Module              | Description                     | État |
| ------------------- | ------------------------------- | ---- |
| 🌐 Portail public   | Consultation des vérifications  | ✅    |
| 🔎 Vérifications    | Liste et détail des fact-checks | ✅    |
| 👤 Authentification | Connexion / inscription         | ✅    |
| 📊 Dashboard        | Vue synthétique de l'activité   | ✅    |
| 🧪 Investigations   | Gestion des enquêtes            | 🚧   |
| 📚 Sources          | Gestion des sources             | 🚧   |
| 📰 Contents         | Gestion des contenus            | 🚧   |
| 🔎 Claims           | Gestion des affirmations        | 🚧   |
| 🔗 Liaison source   | Association contenu/source      | 🚧   |
| 👁️ Veille          | Surveillance informationnelle   | 🚧   |
| ⚙️ Administration   | Gestion de la plateforme        | 🚧   |
| 🤖 Analyse IA       | Analyse automatique             | 🚧   |
| 🚨 Alertes          | Détection et notification       | 🚧   |
| 📈 Analytics        | Statistiques avancées           | 🚧   |

---

# 📊 État actuel du projet

## Vue d'ensemble

```text
Frontend          ████████████████████░░  ~85%
Backend           ███████████████░░░░░░  ~70%
Base de données   ████████████████░░░░  ~80%
Authentification  ██████████████░░░░░░  ~65%
Fact-checking IA  ██████░░░░░░░░░░░░░░  ~30%
Tests             ██████░░░░░░░░░░░░░░  ~30%
Déploiement       ███░░░░░░░░░░░░░░░░░  ~15%
Monitoring        ██░░░░░░░░░░░░░░░░░░  ~10%
```

> Les pourcentages sont des indicateurs de progression du développement et non des métriques de couverture de code.

---

## 💻 Frontend

**Technologies**

* React
* TypeScript
* Vite
* Tailwind CSS
* React Router
* Material Symbols
* Design System SaoCheck

### État actuel

Le frontend comprend actuellement **13 écrans/pages intégrés** à partir des maquettes Stitch, avec :

* routing React configuré ;
* layout public partagé ;
* header public partagé ;
* footer public partagé ;
* authentification ;
* espace dashboard ;
* pages d'investigation ;
* gestion des sources ;
* soumission de faits ;
* portail public ;
* pages de vérifications ;
* pages de contact et présentation ;
* paramètres ;
* administration.

### Architecture frontend

```text
frontend/src/
│
├── components/
│   ├── layout/
│   └── public/
│
├── pages/
│   ├── auth/
│   ├── dashboard/
│   └── public/
│
├── services/
│   └── api.ts
│
├── hooks/
│   └── useAuth.ts
│
├── data/
│   └── verifications.ts
│
├── types/
│   └── index.ts
│
├── App.tsx
├── main.tsx
└── index.css
```

---

# ⚡ Backend

Le backend est développé avec **Python + FastAPI + SQLAlchemy + Alembic**.

### Modules actuellement structurés

```text
backend/app/
│
├── api/
│   ├── deps.py
│   ├── router.py
│   └── endpoints/
│       ├── auth.py
│       ├── claims.py
│       ├── contents.py
│       ├── dashboard.py
│       ├── health.py
│       ├── investigations.py
│       └── sources.py
│
├── core/
│   ├── config.py
│   ├── database.py
│   └── security.py
│
├── models/
│   ├── user.py
│   ├── source.py
│   ├── content.py
│   ├── claim.py
│   ├── investigation.py
│   ├── evidence.py
│   ├── fact_check.py
│   ├── ai_analysis.py
│   └── alert.py
│
├── schemas/
│   ├── auth.py
│   ├── source.py
│   ├── content.py
│   ├── claim.py
│   └── investigation.py
│
├── services/
│
└── main.py
```

### État

* ✅ FastAPI opérationnel
* ✅ Structure API versionnée
* ✅ Configuration centralisée
* ✅ Connexion base de données
* ✅ SQLAlchemy
* ✅ Alembic
* ✅ Modèles principaux
* ✅ Schémas Pydantic
* ✅ Sécurité / authentification en cours d'intégration
* 🚧 Finalisation des workflows métier
* 🚧 Connexion complète frontend ↔ API
* 🚧 Intégration du moteur IA

---

# 🐘 Base de données

SaoCheck AI utilise **PostgreSQL** avec **SQLAlchemy** et **Alembic** pour la gestion du schéma.

### Modèle conceptuel

```mermaid
erDiagram

    USER ||--o{ INVESTIGATION : assigns
    SOURCE ||--o{ CONTENT : contains
    CONTENT ||--o{ CLAIM : contains
    CLAIM ||--o{ INVESTIGATION : investigated
    INVESTIGATION ||--o{ EVIDENCE : contains
    INVESTIGATION ||--o| FACT_CHECK : produces
    INVESTIGATION ||--o{ AI_ANALYSIS : receives
    SOURCE ||--o{ AI_ANALYSIS : analyzed

    USER {
        uuid id
        string name
        string email
        string password_hash
        string role
        string status
    }

    SOURCE {
        uuid id
        string name
        string platform
        string region
        float reliability_score
    }

    CONTENT {
        uuid id
        uuid source_id
        string external_id
        text text
        string content_hash
    }

    CLAIM {
        uuid id
        uuid content_id
        text claim_text
        string type
        string risk_level
        string status
    }

    INVESTIGATION {
        uuid id
        uuid claim_id
        uuid assigned_to
        string status
        string priority
        string decision
    }

    EVIDENCE {
        uuid id
        uuid investigation_id
        string source_url
        string source_title
        text excerpt
    }

    FACT_CHECK {
        uuid id
        uuid investigation_id
        string verdict
        text explanation
    }

    AI_ANALYSIS {
        uuid id
        uuid investigation_id
        string model
        float confidence
        text result
    }
```

### Migration

La première migration Alembic est déjà présente :

```text
alembic/versions/0001_initial.py
```

---

# 🤖 Intelligence artificielle

Le moteur IA constitue l'une des composantes centrales de SaoCheck AI.

L'architecture est conçue pour permettre l'utilisation de plusieurs modèles :

```text
                    ┌─────────────────┐
                    │   SaoCheck API  │
                    └────────┬────────┘
                             │
                     ┌───────▼───────┐
                     │  AI Service   │
                     └───────┬───────┘
                             │
             ┌───────────────┼───────────────┐
             │               │               │
             ▼               ▼               ▼
        Gemini / LLM    Hugging Face    Local Models
             │               │               │
             ▼               ▼               ▼
        Raisonnement      NLP / ML       Ollama
```

### Pistes technologiques

* Gemini
* Hugging Face Transformers
* CamemBERT
* mDeBERTa
* modèles locaux via Ollama

### État actuel

🚧 **Intégration du moteur IA en cours.**

L'objectif est de produire notamment :

* classification des affirmations ;
* estimation du niveau de risque ;
* analyse sémantique ;
* comparaison avec des sources ;
* synthèse des éléments de preuve ;
* score de confiance ;
* assistance à la production du verdict.

> L'IA fournit une assistance à la vérification. La validation éditoriale finale reste sous contrôle humain.

---

# 🎨 Design System

Le design de SaoCheck AI repose sur une identité visuelle claire, institutionnelle et orientée confiance.

### Palette principale

| Couleur   | Usage                       |
| --------- | --------------------------- |
| `#AF101A` | Primary / identité SaoCheck |
| `#D32F2F` | Primary container           |
| `#2B5BB5` | Secondary                   |
| `#759EFD` | Secondary container         |
| `#11651D` | Tertiary                    |
| `#F8F9FA` | Background                  |
| `#FFFFFF` | Surface                     |
| `#191C1D` | Texte principal             |
| `#5B403D` | Texte secondaire            |

### Typographie

* **Montserrat** — titres et éléments de marque
* **Inter** — interface et contenu

---

# 🗂️ Structure du repository

```text
saocheck-ai/
│
├── frontend/                  # Application React
│
├── backend/                   # API FastAPI
│   ├── app/
│   ├── alembic/
│   ├── tests/
│   └── requirements.txt
│
├── data/                      # Données et notebooks
│   ├── raw/
│   ├── processed/
│   └── notebooks/
│
├── docs/                      # Documentation
│
├── monitoring/                # Observabilité
│
├── deployment/                # Déploiement
│   └── docker/
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

---

# 🚀 Installation

## Prérequis

* Git
* Node.js 18+
* npm
* Python 3.11+
* PostgreSQL 14+
* Docker *(optionnel)*

---

## 🐳 Option 1 — Docker

Copier la configuration :

```bash
cp .env.example .env
```

Puis lancer :

```bash
docker compose up --build
```

Services prévus :

| Service    | URL                        |
| ---------- | -------------------------- |
| Frontend   | http://localhost:5173      |
| Backend    | http://localhost:8000      |
| API Docs   | http://localhost:8000/docs |
| PostgreSQL | localhost:5432             |

---

# 💻 Option 2 — Installation locale

## Frontend

```bash
cd frontend
npm install
npm run dev
```

Le frontend est disponible sur :

```text
http://localhost:5173
```

---

## Backend

Depuis le dossier `backend` :

### Windows PowerShell

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Puis :

```powershell
python -m uvicorn app.main:app --reload
```

API :

```text
http://127.0.0.1:8000
```

Documentation interactive :

```text
http://127.0.0.1:8000/docs
```

---

# 🧪 Tests

Les tests backend sont organisés dans :

```text
backend/tests/
```

Exécuter les tests avec :

```bash
pytest
```

---

# 🔐 Variables d'environnement

Créer un fichier `.env` à partir de :

```text
.env.example
```

Le backend possède également sa propre configuration :

```text
backend/.env.example
```

Les secrets et informations sensibles ne doivent jamais être commités dans Git.

---

# 📈 Roadmap

```mermaid
timeline

    title SaoCheck AI — Roadmap de développement

    Phase 1 : Fondations
        : Architecture projet
        : Design System
        : Initialisation Git
        : Structure frontend/backend

    Phase 2 : MVP
        : Interfaces publiques
        : Authentification
        : Base PostgreSQL
        : API FastAPI
        : Gestion sources / contenus / claims

    Phase 3 : Fact-checking
        : Workflow investigation
        : Gestion des preuves
        : Verdicts
        : Validation humaine

    Phase 4 : Intelligence artificielle
        : AI Service
        : Analyse des affirmations
        : Classification
        : Score de confiance
        : Assistance au verdict

    Phase 5 : Veille
        : Monitoring des sources
        : Détection de contenus
        : Alertes
        : Analyse en temps réel

    Phase 6 : Production
        : Docker
        : CI/CD
        : Monitoring
        : Sécurité
        : Déploiement
```

---

# 📊 Matrice de maturité

| Domaine       | Niveau actuel | Prochaine étape               |
| ------------- | ------------: | ----------------------------- |
| Architecture  |        🟢 80% | Stabilisation                 |
| UI/UX         |        🟢 85% | Tests utilisateurs            |
| Frontend      |        🟢 85% | Connexion API complète        |
| Backend       |        🟡 70% | Finalisation des workflows    |
| Database      |        🟢 80% | Seed / données de test        |
| Auth          |        🟡 65% | Sécurisation complète         |
| Fact-checking |        🟡 55% | Workflow end-to-end           |
| IA            |        🟠 30% | AI Service                    |
| Tests         |        🟠 30% | Tests API + intégration       |
| CI/CD         |        🔴 15% | GitHub Actions                |
| Monitoring    |        🔴 10% | Sentry / Prometheus / Grafana |
| Production    |        🔴 10% | Infrastructure de déploiement |

---

# 🛡️ Principes du projet

### 1. Human-in-the-loop

L'intelligence artificielle assiste le fact-checker mais ne constitue pas l'autorité éditoriale finale.

### 2. Traçabilité

Chaque décision de vérification doit pouvoir être associée à :

```text
Affirmation
    ↓
Sources
    ↓
Preuves
    ↓
Analyse
    ↓
Décision
    ↓
Verdict
```

### 3. Transparence

Les résultats doivent être accompagnés d'éléments permettant au lecteur de comprendre pourquoi une information a été classifiée.

### 4. Adaptation au contexte africain

Le système est pensé pour prendre en compte :

* les sources locales ;
* les langues et contextes régionaux ;
* les médias africains ;
* les réseaux sociaux ;
* les réalités informationnelles de l'Afrique Centrale.

---

# 🔭 Architecture cible

```text
                         SAOCHECK AI
                              │
             ┌────────────────┼────────────────┐
             │                │                │
             ▼                ▼                ▼
       PUBLIC PORTAL     FACT-CHECKER       ADMIN
             │                │                │
             └────────────────┼────────────────┘
                              │
                         React / TS
                              │
                         REST API
                              │
                          FastAPI
                              │
          ┌───────────────────┼───────────────────┐
          │                   │                   │
          ▼                   ▼                   ▼
       PostgreSQL          AI ENGINE          SERVICES
          │                   │                   │
          │            ┌──────┼──────┐            │
          │            │      │      │            │
          │          Gemini   HF   Ollama        │
          │                                      │
          └──────────────────────────────────────┘
                              │
                     Monitoring / CI-CD
                              │
                       Production Cloud
```

---

# 🧑🏽‍💻 Équipe & contexte

**SaoCheck AI** est développé dans le cadre de la **Code for Africa × WenakLabs Fellowship**.

Le projet s'inscrit dans une démarche de développement d'outils numériques contribuant à :

* lutter contre la désinformation ;
* renforcer la capacité de vérification ;
* améliorer l'accès à une information fiable ;
* soutenir les journalistes, fact-checkers et acteurs de la société civile ;
* développer des solutions d'IA adaptées aux réalités africaines.

---

# 📚 Documentation

La documentation technique et fonctionnelle est progressivement centralisée dans :

```text
docs/
```

Documents de référence :

```text
SaoCheck_AI_Development_Process_CfA.docx
```

La documentation backend est également disponible dans :

```text
backend/README_P0.md
backend/DATABASE.md
```

---

# 🤝 Contribution

Les contributions doivent respecter l'organisation du projet.

Créer une branche :

```bash
git checkout -b feature/nom-de-la-fonctionnalite
```

Effectuer les modifications puis :

```bash
git add .
git commit -m "feat: description de la fonctionnalité"
git push origin feature/nom-de-la-fonctionnalite
```

### Convention de commits

```text
feat: nouvelle fonctionnalité
fix: correction de bug
refactor: restructuration du code
docs: documentation
test: ajout ou modification de tests
chore: maintenance
style: modifications UI / formatting
```

---

# 📌 État du repository

**Repository :** `saocheck-platform`

**Branch principale :**

```text
main
```

**Statut actuel :**

```text
🟢 Active Development
```

Le dépôt contient actuellement les fondations complètes du produit :

```text
Frontend React
       +
Backend FastAPI
       +
PostgreSQL / Alembic
       +
Authentication
       +
Claims / Contents / Sources
       +
Investigations
       +
Dashboard
       +
Public Portal
       ↓
   AI Integration
       ↓
   Production
```

---

# ⚠️ Disclaimer

SaoCheck AI est un outil d'assistance à la vérification de l'information.

Les analyses produites automatiquement par les modèles d'intelligence artificielle doivent être considérées comme des **éléments d'aide à la décision** et doivent être confrontées aux sources et, lorsque nécessaire, validées par un fact-checker humain.

---

<p align="center">

### 🔎 SaoCheck AI

**Pour une information plus fiable, plus transparente et plus accessible en Afrique.**

</p>

<p align="center">
  <strong>Detect · Verify · Explain · Inform</strong>
</p>
