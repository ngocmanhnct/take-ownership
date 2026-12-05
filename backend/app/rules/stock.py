from typing import List, Dict


class StockError(Exception):
    pass


def validate_stock(
    lines: List[Dict],
    stock_map: Dict[str, int],
) -> None:
    """Raise StockError if any line quantity exceeds available stock."""
    for line in lines:
        pid = line["product_id"]
        qty = line["quantity"]
        available = stock_map.get(pid, 0)
        if qty <= 0:
            raise StockError(f"Số lượng phải lớn hơn 0 cho sản phẩm {pid}")
        if available == 0:
            raise StockError(f"Sản phẩm {pid} đã hết hàng")
        if qty > available:
            raise StockError(
                f"Sản phẩm {pid} chỉ còn {available} chiếc, không thể mua {qty} chiếc"
            )
