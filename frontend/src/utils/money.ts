/** Format integer VND: 190000 → "190.000 ₫" */
export function formatVND(amount: number): string {
  return amount.toLocaleString('vi-VN') + ' ₫'
}

export const SHIPPING_THRESHOLD = 500_000
export const SHIPPING_FEE = 30_000

export function calcShipping(subtotal: number): number {
  return subtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
}
