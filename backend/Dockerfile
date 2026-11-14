FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .

# L'application ne tourne pas en root.
# uploads et ai_models existent dans l'image avec le bon propriétaire : les volumes Docker montés à ces
# emplacements en héritent et restent accessibles en écriture.
RUN useradd --create-home --uid 1000 saocheck && mkdir -p /app/uploads /app/ai_models && chown -R saocheck /app
USER saocheck

EXPOSE 8000

# Les migrations sont appliquées au démarrage, puis l'API est lancée.
# --forwarded-allow-ips : adresses des proxys de confiance, pour connaître la vraie IP des visiteurs.
CMD ["sh", "-c", "alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port 8000 --proxy-headers --forwarded-allow-ips \"${FORWARDED_ALLOW_IPS:-127.0.0.1}\""]
