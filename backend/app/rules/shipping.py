SHIPPING_THRESHOLD = 500_000
SHIPPING_FEE = 30_000


def calc_shipping(subtotal: int) -> int:
    """Return shipping fee for a given subtotal."""
    return 0 if subtotal >= SHIPPING_THRESHOLD else SHIPPING_FEE
