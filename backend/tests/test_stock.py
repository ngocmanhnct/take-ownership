import pytest
from backend.app.rules.stock import validate_stock, StockError


def test_valid_purchase():
    validate_stock(
        [{"product_id": "d01", "quantity": 2}],
        {"d01": 5},
    )  # no exception


def test_out_of_stock_raises():
    with pytest.raises(StockError, match="hết hàng"):
        validate_stock(
            [{"product_id": "d01", "quantity": 1}],
            {"d01": 0},
        )


def test_exceeds_stock_raises():
    with pytest.raises(StockError, match="chỉ còn 3"):
        validate_stock(
            [{"product_id": "d01", "quantity": 5}],
            {"d01": 3},
        )


def test_exact_stock_ok():
    validate_stock(
        [{"product_id": "d01", "quantity": 3}],
        {"d01": 3},
    )


def test_zero_quantity_raises():
    with pytest.raises(StockError):
        validate_stock(
            [{"product_id": "d01", "quantity": 0}],
            {"d01": 10},
        )


def test_multiple_lines_all_valid():
    validate_stock(
        [
            {"product_id": "d01", "quantity": 1},
            {"product_id": "d02", "quantity": 2},
        ],
        {"d01": 5, "d02": 3},
    )


def test_multiple_lines_one_invalid():
    with pytest.raises(StockError):
        validate_stock(
            [
                {"product_id": "d01", "quantity": 1},
                {"product_id": "d02", "quantity": 10},
            ],
            {"d01": 5, "d02": 3},
        )
