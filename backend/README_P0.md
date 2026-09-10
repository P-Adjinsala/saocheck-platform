# SaoCheck AI — P0 API métier

## Routes principales

- `GET /api/v1/health`
- `GET /api/v1/health/database`
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`
- `GET/POST /api/v1/sources`
- `GET/PUT/DELETE /api/v1/sources/{source_id}`
- `GET/POST /api/v1/contents`
- `GET/POST /api/v1/claims`
- `GET/PUT /api/v1/claims/{claim_id}`
- `GET/POST /api/v1/investigations`
- `GET/PUT /api/v1/investigations/{investigation_id}`

## Premier administrateur

Après migration, définir :

```bash
export SAOCHECK_ADMIN_EMAIL="admin@example.com"
export SAOCHECK_ADMIN_PASSWORD="change-this-password"
export SAOCHECK_ADMIN_NAME="SaoCheck Admin"
python -m scripts.create_admin
```

Les créations/modifications/suppressions de sources sont réservées aux administrateurs.
