# syntax=docker/dockerfile:1
FROM python:3.12-slim AS base

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PROJECT_ENVIRONMENT=/app/.venv \
    PATH="/app/.venv/bin:$PATH"

# uv resmi dari image Astral
COPY --from=ghcr.io/astral-sh/uv:0.8 /uv /usr/local/bin/uv

WORKDIR /app

# Dependensi dipasang dari uv.lock (dicache terpisah dari kode)
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project

COPY . .
RUN uv sync --frozen --no-dev

# collectstatic saat build (WhiteNoise menyajikan file statis admin)
RUN SECRET_KEY=build-only DEBUG=False python manage.py collectstatic --noinput

# User non-root
RUN useradd --system --uid 10001 --create-home app \
    && mkdir -p /app/media /app/data \
    && chown -R app:app /app/media /app/data
USER app

ENV PORT=8000
EXPOSE 8000

CMD ["sh", "-c", "python manage.py migrate --noinput && python manage.py initialize_site && exec gunicorn config.wsgi:application --bind 0.0.0.0:${PORT} --workers 3 --access-logfile -"]
