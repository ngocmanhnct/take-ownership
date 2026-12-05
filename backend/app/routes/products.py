from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from sqlalchemy import select, insert, update, delete
from backend.app.db import engine, products as products_table

router = APIRouter(prefix="/products", tags=["products"])


class ProductIn(BaseModel):
    id: Optional[str] = None
    name: str
    category: str
    grade: str
    battery: Optional[int] = None
    price: int
    stock: int
    description: str = ""
    image: Optional[str] = None


def row_to_dict(row) -> dict:
    return dict(row._mapping)


@router.get("")
def list_products(
    search: str = "",
    category: str = "",
    grade: str = "",
    sort: str = "",
):
    with engine.connect() as conn:
        q = select(products_table)
        rows = conn.execute(q).fetchall()

    result = [row_to_dict(r) for r in rows]

    if search:
        s = search.lower()
        result = [p for p in result if s in p["name"].lower()]
    if category:
        result = [p for p in result if p["category"] == category]
    if grade:
        result = [p for p in result if p["grade"] == grade]

    if sort == "price_asc":
        result.sort(key=lambda p: p["price"])
    elif sort == "price_desc":
        result.sort(key=lambda p: p["price"], reverse=True)
    elif sort == "battery_desc":
        result.sort(key=lambda p: (p["battery"] is None, -(p["battery"] or 0)))
    elif sort == "battery_asc":
        result.sort(key=lambda p: (p["battery"] is None, p["battery"] or 0))

    return result


@router.get("/{product_id}")
def get_product(product_id: str):
    with engine.connect() as conn:
        row = conn.execute(
            select(products_table).where(products_table.c.id == product_id)
        ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Sản phẩm không tồn tại")
    return row_to_dict(row)


@router.post("", status_code=201)
def create_product(data: ProductIn):
    import uuid
    pid = data.id or ("p" + uuid.uuid4().hex[:8])
    payload = data.model_dump()
    payload["id"] = pid
    with engine.begin() as conn:
        conn.execute(insert(products_table).values(**payload))
    return {**payload}


@router.put("/{product_id}")
def update_product(product_id: str, data: ProductIn):
    with engine.connect() as conn:
        row = conn.execute(
            select(products_table).where(products_table.c.id == product_id)
        ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Sản phẩm không tồn tại")
    payload = data.model_dump(exclude={"id"})
    with engine.begin() as conn:
        conn.execute(
            update(products_table)
            .where(products_table.c.id == product_id)
            .values(**payload)
        )
    return {**row_to_dict(row), **payload}


@router.delete("/{product_id}")
def delete_product(product_id: str):
    with engine.connect() as conn:
        row = conn.execute(
            select(products_table).where(products_table.c.id == product_id)
        ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Sản phẩm không tồn tại")
    with engine.begin() as conn:
        conn.execute(delete(products_table).where(products_table.c.id == product_id))
    return {"ok": True}
