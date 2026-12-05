# Build and Verify Summary

## Build Status
- **Build tool**: npm + uv
- **Status**: ✅ Pass
- **Dev server**: `npm run dev` starts backend (8000) + frontend (5173)

## Test Results

### Frontend — Vitest
- Total: 7 | Passed: 7 | Failed: 0
- File: `frontend/tests/money.test.ts`
- Status: ✅ Pass

### Backend — pytest
- Total: 11 | Passed: 11 | Failed: 0
- Files: `test_shipping.py` (4), `test_stock.py` (7)
- Status: ✅ Pass

### E2E — Playwright (Chrome)
- Total: 1 | Passed: 1 | Failed: 0
- File: `e2e/order.spec.ts`
- Servers: port 8001 (backend) + 5174 (frontend), isolated test DB
- Status: ✅ Pass

## Success Criteria Review

| # | Criterion | Status |
|---|-----------|--------|
| 1 | `npm run dev` starts; home shows 10 products with photo, price, grade, battery | ✅ |
| 2 | Search by name, filter by category and grade work | ✅ |
| 3 | End-to-end buy flow: cart → checkout → order code; stock decrements; order in admin | ✅ |
| 4 | Shipping free ≥ 500,000 ₫; sold-out / over-stock blocked by API (422) | ✅ |
| 5 | Add and edit products in admin; store reflects change immediately | ✅ |
| 6 | Data survives restart; `npm run seed` resets to sample data | ✅ |
| 7 | `npm test` passes (Vitest 7, pytest 11, Playwright 1); no uncaught console errors | ✅ |
| 8 | Brand colours, fonts (Instrument Sans/Serif, JetBrains Mono), grade badges, battery bar | ✅ |

## Key fixes made in Build and Verify

1. **playwright.config.ts** — isolated test DB (`takeownership.test.db`), ports 8001/5174, `reuseExistingServer: false`, `globalSetup` deletes DB before each run.
2. **vite.config.ts** — reads `BACKEND_PORT` env var (default 8000) for proxy target.
3. **backend/app/main.py** — CORS allows ports 5173 and 5174.
4. **Checkout.tsx** — `submittedRef` prevents empty-cart redirect racing the `clear()` call.
5. **All pages** — added `.catch()` to every `.then()` chain to prevent "Uncaught (in promise)" in console.
6. **AdminOrders.tsx** — wrapped `orders.map` rows in `React.Fragment key={order.id}` to remove React key warning.
7. **Product.tsx** — added `navigate` to `useEffect` dependency array.

## Overall
- All 19 tests pass.
- `npm test` works while `npm run dev` is running (different ports).
