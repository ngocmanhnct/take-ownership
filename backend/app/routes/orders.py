from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List
from sqlalchemy import select, insert, update
from datetime import datetime, timezone
import uuid

from backend.app.db import engine, products as products_table, orders as orders_table, order_lines as lines_table
from backend.app.rules.shipping import calc_shipping
from backend.app.rules.stock import validate_stock, StockError

router = APIRouter(tags=["orders"])


class OrderLineIn(BaseModel):
    product_id: str
    quantity: int


class OrderIn(BaseModel):
    customer_name: str
    phone: str
    email: str
    address: str
    lines: List[OrderLineIn]


VALID_TRANSITIONS = {
    "New": ["Shipping", "Cancelled"],
    "Shipping": ["Completed", "Cancelled"],
    "Completed": [],
    "Cancelled": [],
}


def row_to_dict(row) -> dict:
    return dict(row._mapping)


def build_order_response(order_row, lines_rows):
    o = row_to_dict(order_row)
    o["created_at"] = (
        o["created_at"].isoformat()
        if hasattr(o["created_at"], "isoformat")
        else str(o["created_at"])
    )
    o["lines"] = [row_to_dict(l) for l in lines_rows]
    return o


@router.post("/orders", status_code=201)
def place_order(data: OrderIn):
    if not data.lines:
        raise HTTPException(status_code=422, detail="Đơn hàng phải có ít nhất một sản phẩm")

    with engine.connect() as conn:
        product_rows = conn.execute(
            select(products_table).where(
                products_table.c.id.in_([l.product_id for l in data.lines])
            )
        ).fetchall()

    product_map = {r._mapping["id"]: row_to_dict(r) for r in product_rows}
    stock_map = {pid: p["stock"] for pid, p in product_map.items()}

    try:
        validate_stock([l.model_dump() for l in data.lines], stock_map)
    except StockError as e:
        raise HTTPException(status_code=422, detail=str(e))

    subtotal = sum(
        product_map[l.product_id]["price"] * l.quantity for l in data.lines
    )
    shipping_fee = calc_shipping(subtotal)
    total = subtotal + shipping_fee
    order_id = "ORD-" + uuid.uuid4().hex[:8].upper()
    now = datetime.now(timezone.utc)

    with engine.begin() as conn:
        conn.execute(insert(orders_table).values(
            id=order_id,
            customer_name=data.customer_name,
            phone=data.phone,
            email=data.email,
            address=data.address,
            shipping_fee=shipping_fee,
            total=total,
            status="New",
            created_at=now,
        ))
        for line in data.lines:
            p = product_map[line.product_id]
            conn.execute(insert(lines_table).values(
                order_id=order_id,
                product_id=line.product_id,
                product_name=p["name"],
                unit_price=p["price"],
                quantity=line.quantity,
            ))
            conn.execute(
                update(products_table)
                .where(products_table.c.id == line.product_id)
                .values(stock=products_table.c.stock - line.quantity)
            )

    with engine.connect() as conn:
        order_row = conn.execute(
            select(orders_table).where(orders_table.c.id == order_id)
        ).fetchone()
        lines_rows = conn.execute(
            select(lines_table).where(lines_table.c.order_id == order_id)
        ).fetchall()

    return build_order_response(order_row, lines_rows)


@router.get("/orders")
def list_orders():
    with engine.connect() as conn:
        order_rows = conn.execute(
            select(orders_table).order_by(orders_table.c.created_at.desc())
        ).fetchall()
        all_lines = conn.execute(select(lines_table)).fetchall()

    lines_by_order: dict = {}
    for l in all_lines:
        oid = l._mapping["order_id"]
        lines_by_order.setdefault(oid, []).append(row_to_dict(l))

    result = []
    for row in order_rows:
        o = row_to_dict(row)
        o["created_at"] = (
            o["created_at"].isoformat()
            if hasattr(o["created_at"], "isoformat")
            else str(o["created_at"])
        )
        o["lines"] = lines_by_order.get(o["id"], [])
        result.append(o)
    return result


@router.get("/orders/lookup")
def lookup_orders(phone: str = ""):
    if not phone:
        raise HTTPException(status_code=422, detail="Vui lòng nhập số điện thoại")
    with engine.connect() as conn:
        order_rows = conn.execute(
            select(orders_table)
            .where(orders_table.c.phone == phone)
            .order_by(orders_table.c.created_at.desc())
        ).fetchall()
        all_lines = conn.execute(select(lines_table)).fetchall()

    lines_by_order: dict = {}
    for l in all_lines:
        oid = l._mapping["order_id"]
        lines_by_order.setdefault(oid, []).append(row_to_dict(l))

    result = []
    for row in order_rows:
        o = row_to_dict(row)
        o["created_at"] = (
            o["created_at"].isoformat()
            if hasattr(o["created_at"], "isoformat")
            else str(o["created_at"])
        )
        o["lines"] = lines_by_order.get(o["id"], [])
        result.append(o)
    return result


@router.patch("/orders/{order_id}/status")
def update_status(order_id: str, body: dict):
    new_status = body.get("status", "")
    with engine.connect() as conn:
        row = conn.execute(
            select(orders_table).where(orders_table.c.id == order_id)
        ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Đơn hàng không tồn tại")

    current = row._mapping["status"]
    allowed = VALID_TRANSITIONS.get(current, [])
    if new_status not in allowed:
        raise HTTPException(
            status_code=422,
            detail=f"Không thể chuyển từ {current} sang {new_status}",
        )

    with engine.begin() as conn:
        conn.execute(
            update(orders_table)
            .where(orders_table.c.id == order_id)
            .values(status=new_status)
        )
        if new_status == "Cancelled":
            lines_rows = conn.execute(
                select(lines_table).where(lines_table.c.order_id == order_id)
            ).fetchall()
            for line in lines_rows:
                conn.execute(
                    update(products_table)
                    .where(products_table.c.id == line._mapping["product_id"])
                    .values(stock=products_table.c.stock + line._mapping["quantity"])
                )

    with engine.connect() as conn:
        updated = conn.execute(
            select(orders_table).where(orders_table.c.id == order_id)
        ).fetchone()
        lines_rows = conn.execute(
            select(lines_table).where(lines_table.c.order_id == order_id)
        ).fetchall()
    return build_order_response(updated, lines_rows)
