"""Database setup — SQLAlchemy Core + SQLite (no raw SQL)."""
import os
from pathlib import Path
from sqlalchemy import (
    create_engine, MetaData, Table, Column,
    String, Integer, Float, Text, DateTime, ForeignKey, event
)
from sqlalchemy.engine import Engine

DB_PATH = Path(os.environ.get("DB_PATH", "takeownership.db"))
engine = create_engine(f"sqlite:///{DB_PATH}", connect_args={"check_same_thread": False})

# Enable WAL mode for SQLite
@event.listens_for(Engine, "connect")
def set_sqlite_pragma(dbapi_conn, _):
    cursor = dbapi_conn.cursor()
    cursor.execute("PRAGMA journal_mode=WAL")
    cursor.execute("PRAGMA foreign_keys=ON")
    cursor.close()

metadata = MetaData()

products = Table(
    "products", metadata,
    Column("id", String, primary_key=True),
    Column("name", String, nullable=False),
    Column("category", String, nullable=False),
    Column("grade", String, nullable=False),
    Column("battery", Integer, nullable=True),
    Column("price", Integer, nullable=False),
    Column("stock", Integer, nullable=False, default=0),
    Column("description", Text, nullable=False, default=""),
    Column("image", String, nullable=True),
)

orders = Table(
    "orders", metadata,
    Column("id", String, primary_key=True),
    Column("customer_name", String, nullable=False),
    Column("phone", String, nullable=False),
    Column("email", String, nullable=False),
    Column("address", String, nullable=False),
    Column("shipping_fee", Integer, nullable=False, default=0),
    Column("total", Integer, nullable=False),
    Column("status", String, nullable=False, default="New"),
    Column("created_at", DateTime, nullable=False),
)

order_lines = Table(
    "order_lines", metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_id", String, ForeignKey("orders.id"), nullable=False),
    Column("product_id", String, nullable=False),
    Column("product_name", String, nullable=False),
    Column("unit_price", Integer, nullable=False),
    Column("quantity", Integer, nullable=False),
)


def create_tables():
    metadata.create_all(engine)
