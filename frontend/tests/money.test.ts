import { describe, it, expect } from 'vitest'
import { formatVND, calcShipping, SHIPPING_THRESHOLD, SHIPPING_FEE } from '../src/utils/money'

describe('formatVND', () => {
  it('formats 190000 as 190.000 ₫', () => {
    expect(formatVND(190000)).toBe('190.000 ₫')
  })
  it('formats 14900000', () => {
    expect(formatVND(14900000)).toBe('14.900.000 ₫')
  })
  it('formats 0', () => {
    expect(formatVND(0)).toBe('0 ₫')
  })
})

describe('calcShipping', () => {
  it('free at threshold', () => {
    expect(calcShipping(SHIPPING_THRESHOLD)).toBe(0)
  })
  it('free above threshold', () => {
    expect(calcShipping(SHIPPING_THRESHOLD + 1)).toBe(0)
  })
  it('paid below threshold', () => {
    expect(calcShipping(SHIPPING_THRESHOLD - 1)).toBe(SHIPPING_FEE)
  })
  it('paid when 0', () => {
    expect(calcShipping(0)).toBe(SHIPPING_FEE)
  })
})
