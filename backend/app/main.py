from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path

from backend.app.db import create_tables
from backend.app.routes.products import router as products_router
from backend.app.routes.orders import router as orders_router
from backend.app.routes.admin import router as admin_router
from backend.seed import auto_seed

app = FastAPI(title="Take Ownership API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve seed images
SEED_IMAGES = Path(__file__).parent.parent.parent / "seed" / "images"
if SEED_IMAGES.exists():
    app.mount("/images", StaticFiles(directory=str(SEED_IMAGES)), name="images")

app.include_router(products_router)
app.include_router(orders_router)
app.include_router(admin_router)


@app.on_event("startup")
def startup():
    create_tables()
    auto_seed()


@app.get("/health")
def health():
    return {"status": "ok"}
