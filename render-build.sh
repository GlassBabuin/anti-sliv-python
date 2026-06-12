#!/usr/bin/env bash
# ────────────────────────────────────────────────────────────────
# Anti-Sliv — Build Script for Render.com (Native Python runtime)
# ────────────────────────────────────────────────────────────────
set -euo pipefail

echo "=========================================="
echo "  🛡️ Anti-Sliv — Build Starting"
echo "=========================================="

# ── 1. Install Node.js (Render Python runtime doesn't have it) ──
echo ""
echo "📦 [1/4] Installing Node.js..."
if command -v node &> /dev/null; then
    echo "   ✅ Node.js already installed: $(node --version)"
else
    # Install Node.js via nodesource
    curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
    apt-get install -y nodejs
    echo "   ✅ Node.js installed: $(node --version)"
fi
echo "   npm version: $(npm --version)"

# ── 2. Install Python dependencies ──────────────────────────────
echo ""
echo "📦 [2/4] Installing Python dependencies..."
cd backend
pip install -r requirements.txt
cd ..
echo "   ✅ Python dependencies installed"

# ── 3. Build frontend ───────────────────────────────────────────
echo ""
echo "📦 [3/4] Building frontend..."
cd frontend
npm install --legacy-peer-deps
npm run build
cd ..
echo "   ✅ Frontend built"

# ── 4. Copy frontend to where render_app.py expects it ───────────
echo ""
echo "📦 [4/4] Deploying frontend..."
rm -rf frontend_dist
cp -r frontend/dist frontend_dist
FILE_COUNT=$(find frontend_dist -type f | wc -l)
echo "   ✅ Frontend deployed ($FILE_COUNT files)"

echo ""
echo "=========================================="
echo "  ✅ Build Complete!"
echo "=========================================="
