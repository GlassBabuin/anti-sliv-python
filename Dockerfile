# ────────────────────────────────────────────────────────────────
# Anti-Sliv — Production Docker Image
# Single container serving both FastAPI backend + React frontend
# Works on Render.com, Railway, Fly.io, any Docker host
# ────────────────────────────────────────────────────────────────

# ── Stage 1: Build frontend ─────────────────────────────────────
FROM node:18-alpine AS frontend-builder

WORKDIR /build/frontend
COPY frontend/package.json frontend/package-lock.json* ./
RUN npm install --legacy-peer-deps
COPY frontend/ ./
RUN npm run build

# ── Stage 2: Production image ───────────────────────────────────
FROM python:3.12-slim

WORKDIR /app

# Install system deps for Pillow + OCR
RUN apt-get update && \
    apt-get install -y --no-install-recommends \
    build-essential \
    libjpeg-dev \
    zlib1g-dev \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY backend/requirements.txt /app/backend/requirements.txt
RUN pip install --no-cache-dir -r /app/backend/requirements.txt

# Copy backend source
COPY backend/ /app/backend/

# Copy shared data (prompts, rubrics)
COPY shared/ /app/shared/

# Copy built frontend from stage 1
COPY --from=frontend-builder /build/frontend/dist /app/frontend_dist

# Create data directory for SQLite
RUN mkdir -p /app/backend/data

# Environment
ENV PYTHONUNBUFFERED=1
ENV PYTHONDONTWRITEBYTECODE=1
ENV APP_ENV=production
ENV CORS_ORIGINS=*

# Port (Render sets PORT env var automatically)
EXPOSE 8000

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:${PORT:-8000}/health')" || exit 1

# Start
WORKDIR /app/backend
# Render sets PORT env var automatically; default 8000 for local Docker
CMD python -m uvicorn render_app:app --host 0.0.0.0 --port ${PORT:-8000}
