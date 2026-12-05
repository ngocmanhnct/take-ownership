import pytest
from backend.app.rules.shipping import calc_shipping, SHIPPING_THRESHOLD, SHIPPING_FEE


def test_free_shipping_at_threshold():
    assert calc_shipping(SHIPPING_THRESHOLD) == 0


def test_free_shipping_above_threshold():
    assert calc_shipping(SHIPPING_THRESHOLD + 1) == 0
    assert calc_shipping(1_000_000) == 0


def test_paid_shipping_below_threshold():
    assert calc_shipping(SHIPPING_THRESHOLD - 1) == SHIPPING_FEE
    assert calc_shipping(0) == SHIPPING_FEE
    assert calc_shipping(100_000) == SHIPPING_FEE


def test_shipping_fee_value():
    assert SHIPPING_FEE == 30_000
    assert SHIPPING_THRESHOLD == 500_000
