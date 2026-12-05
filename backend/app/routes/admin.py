from fastapi import APIRouter
from sqlalchemy import select, func
from backend.app.db import engine, products as products_table, orders as orders_table, order_lines as lines_table

router = APIRouter(tags=["admin"])


@router.get("/admin/overview")
def admin_overview():
    with engine.connect() as conn:
        # Revenue: sum of totals for non-cancelled orders
        rev_row = conn.execute(
            select(func.sum(orders_table.c.total)).where(
                orders_table.c.status != "Cancelled"
            )
        ).fetchone()
        revenue = rev_row[0] or 0

        # Order count (non-cancelled)
        count_row = conn.execute(
            select(func.count()).select_from(orders_table).where(
                orders_table.c.status != "Cancelled"
            )
        ).fetchone()
        order_count = count_row[0] or 0

        # Low stock: stock <= 3 (includes 0)
        low_rows = conn.execute(
            select(products_table).where(products_table.c.stock <= 3)
            .order_by(products_table.c.stock)
        ).fetchall()

    low_stock = [dict(r._mapping) for r in low_rows]
    return {"revenue": revenue, "order_count": order_count, "low_stock": low_stock}
