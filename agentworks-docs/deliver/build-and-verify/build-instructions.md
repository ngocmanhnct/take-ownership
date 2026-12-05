# Build Instructions

## Prerequisites
- Node.js 22.12+
- Python 3.12+ with uv
- Google Chrome (for Playwright E2E)

## Build Steps

### 1. Install dependencies
```bash
npm install
```
This runs `uv sync` automatically via `postinstall`.

### 2. Start the app
```bash
npm run dev
```
Backend on `http://localhost:8000`, frontend on `http://localhost:5173`.

### 3. Reset to seed data
```bash
npm run seed
```

## Expected output
- Home page at `http://localhost:5173` shows 10 products.
- Backend health at `http://localhost:8000/health` returns `{"status":"ok"}`.
