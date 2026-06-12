"""
Anti-Sliv — Render.com entry point
Serves both the FastAPI backend AND the built frontend from a single process.

How it works:
1. FastAPI handles all /api/* routes (backend logic)
2. Static files from frontend_dist/ are served for the frontend
3. All other routes return index.html (SPA client-side routing)
"""

import os
from pathlib import Path

# ── Ensure settings are loaded ─────────────────────────────────
from app.config import get_settings
_settings = get_settings()

# ── Create the FastAPI app (imports all routers) ───────────────
from app.main import app as _app

# ── Re-export as `app` for uvicorn ─────────────────────────────
app = _app

# ── Frontend dist path ─────────────────────────────────────────
FRONTEND_DIST = Path(__file__).parent.parent / "frontend_dist"

if FRONTEND_DIST.exists():
    from fastapi.staticfiles import StaticFiles
    from fastapi.responses import FileResponse
    from starlette.responses import Response as StarletteResponse

    # Mount /assets for JS/CSS bundles (these have hashed names, always static)
    assets_dir = FRONTEND_DIST / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="static-assets")

    # Serve specific static files at root (favicon, etc.)
    @app.get("/favicon.svg", include_in_schema=False)
    async def serve_favicon():
        p = FRONTEND_DIST / "favicon.svg"
        if p.is_file():
            return FileResponse(str(p))
        return StarletteResponse(status_code=404)

    # SPA fallback: all non-API, non-file routes → index.html
    # This MUST be added AFTER all API routers.
    # FastAPI matches routes in order, so /api/* routes are matched first.
    @app.get("/{full_path:path}", include_in_schema=False)
    async def serve_spa(full_path: str):
        """
        SPA fallback — serves index.html for client-side routing.
        Only reached if no API route matched.
        """
        # Check if a real file exists in dist/
        file_path = FRONTEND_DIST / full_path
        if full_path and file_path.is_file():
            return FileResponse(str(file_path))
        # SPA: return index.html for client-side routing
        index_path = FRONTEND_DIST / "index.html"
        if index_path.exists():
            return FileResponse(str(index_path))
        return StarletteResponse(status_code=404, content="Not found")

# ── Port configuration ─────────────────────────────────────────
PORT = int(os.environ.get("PORT", 8000))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "render_app:app",
        host="0.0.0.0",
        port=PORT,
        workers=1,
        log_level="info",
    )
