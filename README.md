# SaoCheck AI

Plateforme de fact-checking assistée par IA pour l'Afrique Centrale — projet développé dans le cadre de la fellowship Code for Africa × WenakLabs.

## Structure du projet

```
saocheck-ai/
├── frontend/       # React + TypeScript + Tailwind CSS (Vite)
├── backend/        # Python + FastAPI
├── data/           # Pipeline de données (raw / processed / notebooks)
├── docs/           # PRD, Architecture de l'information, Design System
├── monitoring/     # Sentry, Prometheus, Grafana (configs à venir)
├── deployment/     # Docker, CI/CD (GitHub Actions)
├── docker-compose.yml
└── .env.example
```

## Démarrage rapide (Docker)

```bash
cp .env.example .env
docker compose up --build
```

- Frontend : http://localhost:5173
- Backend (API) : http://localhost:8000
- PostgreSQL : localhost:5432

## Démarrage rapide (sans Docker)

**Frontend**
```bash
cd frontend
npm install
npm run dev
```

**Backend**
```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## État actuel

- ✅ Frontend : 13 écrans intégrés depuis les maquettes Stitch (React + TypeScript + Tailwind), routing configuré, design system appliqué.
- 🚧 Backend : squelette FastAPI (endpoint `/health` uniquement) — modèles, schémas et endpoints à implémenter.
- 🚧 Base de données : schéma PostgreSQL à définir (Alembic prêt).
- 🚧 IA : intégration Hugging Face Transformers (CamemBERT / mDeBERTa) à connecter au backend, en s'appuyant sur les notebooks existants dans `data/notebooks/`.

Voir `SaoCheck_AI_Development_Process_CfA.docx` pour le détail du processus de développement.
