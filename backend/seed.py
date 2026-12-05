"""Seed the database from seed/seed-products.json.

Called by `npm run seed` (via `uv run python backend/seed.py`)
and also at app startup when the products table is empty.
"""
import json
import os
from pathlib import Path

# Allow running from repo root
os.environ.setdefault("DB_PATH", "takeownership.db")

from sqlalchemy import select, insert, delete
from backend.app.db import engine, create_tables, products as products_table, orders as orders_table, order_lines as order_lines_table

SEED_FILE = Path(__file__).parent.parent / "seed" / "seed-products.json"


def _load_seed():
    with open(SEED_FILE, encoding="utf-8") as f:
        return json.load(f)


def auto_seed():
    """Seed only when the products table is empty (first run)."""
    with engine.connect() as conn:
        count = conn.execute(select(products_table)).fetchall()
    if not count:
        _do_seed(reset_orders=False)


def _do_seed(reset_orders: bool = True):
    data = _load_seed()
    with engine.begin() as conn:
        if reset_orders:
            conn.execute(delete(order_lines_table))
            conn.execute(delete(orders_table))
        conn.execute(delete(products_table))
        for p in data["products"]:
            conn.execute(insert(products_table).values(
                id=p["id"],
                name=p["name"],
                category=p["category"],
                grade=p["grade"],
                battery=p.get("battery"),
                price=p["price"],
                stock=p["stock"],
                description=p.get("description", ""),
                image=p.get("image"),
            ))
    print(f"Seeded {len(data['products'])} products.")
    if reset_orders:
        print("All orders deleted.")


if __name__ == "__main__":
    create_tables()
    _do_seed(reset_orders=True)
