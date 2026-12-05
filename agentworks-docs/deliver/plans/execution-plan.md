# Execution Plan — Take Ownership Web Shop

**Date**: 2026-12-05  
**Budget**: 90 minutes  
**Unit of work**: single (all features in one pass)  
**Phases skipped**: User Stories, Work Breakdown, NFR Design, Infrastructure Design

---

## Implementation order

### 1. Project scaffold (5 min)
- Root `package.json` with npm workspaces + scripts (dev, seed, test, postinstall)
- `pyproject.toml` + `uv.lock` stubs
- `frontend/` Vite + React + TypeScript scaffold
- Tailwind CSS (Vite plugin), brand theme in `tailwind.config.ts`
- Google Fonts import (Instrument Sans, Instrument Serif, JetBrains Mono)
- `frontend/src/api.ts` base URL wired to backend

### 2. Backend core (15 min)
- `backend/app/db.py` — SQLAlchemy Core, SQLite, auto-seed on first run
- `backend/app/models.py` — tables: products, orders, order_lines
- `backend/app/main.py` — FastAPI app, CORS, static files for `seed/images/`
- `backend/app/routes/products.py` — CRUD endpoints
- `backend/app/routes/orders.py` — create, list, update status
- `backend/app/rules/shipping.py` — shipping fee logic
- `backend/app/rules/stock.py` — stock validation
- `backend/seed.py` — reset DB from seed-products.json

### 3. Frontend pages (45 min)
Order matches dependency: shared components first, then pages.

| Step | File(s) | Notes |
|------|---------|-------|
| 3a | `components/Header` | Shop name, tagline, search input, cart icon + count |
| 3b | `components/GradeBadge` | A/B/C/Parts with brand colors |
| 3c | `components/BatteryBar` | bar + % number; "Không có pin" for accessories |
| 3d | `components/MoneyDisplay` | JetBrains Mono, formats VND |
| 3e | `pages/Home` | product grid, search, filter, sort |
| 3f | `pages/Product` | detail view, qty picker, add-to-cart |
| 3g | `pages/Cart` | lines, qty change, remove, subtotal/shipping/total |
| 3h | `pages/Checkout` | react-hook-form + zod, 4 required fields, validation |
| 3i | `pages/Confirmation` | order code, total |
| 3j | `pages/AdminProducts` | table + add/edit modal + delete confirm |
| 3k | `pages/AdminOrders` | table + status change dropdown |
| 3l | `pages/OrderLookup` | search by phone (bonus) |
| 3m | `pages/AdminOverview` | revenue, order count, low-stock (bonus) |

### 4. Tests (15 min)
- `backend/tests/test_shipping.py` — shipping rule unit tests
- `backend/tests/test_stock.py` — stock validation unit tests
- `frontend/tests/moneyFormat.test.ts` — VND formatter
- `e2e/order.spec.ts` — Playwright: load home → add to cart → checkout → confirm

### 5. Polish + verify (10 min)
- Favicon (SVG inline or simple emoji favicon)
- Console error check
- `npm run seed` smoke test
- `npm test` full pass

---

## API surface

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/products` | list (search, category, grade, sort) |
| GET | `/products/{id}` | detail |
| POST | `/products` | create (admin) |
| PUT | `/products/{id}` | update (admin) |
| DELETE | `/products/{id}` | delete (admin) |
| GET | `/orders` | list all (admin) |
| POST | `/orders` | place order |
| GET | `/orders/lookup?phone=` | lookup by phone |
| PATCH | `/orders/{id}/status` | change status |
| GET | `/admin/overview` | revenue, counts, low-stock |

---

## Key rules encoded in backend

- Shipping: `fee = 0 if subtotal >= 500_000 else 30_000`
- Stock check on POST `/orders`: each line quantity ≤ product.stock; 422 if violated
- Stock decrement: atomic update on successful order creation
- Cancelled → restore stock, block further status changes
- Order lines snapshot `product_name` and `unit_price` at order time

---

## Grade badge colors

| Grade | Color | Label |
|-------|-------|-------|
| A | Sea Green `#06D6A0` | Như mới |
| B | Marigold `#FFC145` | Trầy nhẹ |
| C | Coral `#F78C6B` | Trầy rõ |
| Parts | Raspberry `#EF476F` | Lấy linh kiện |

---

## Status colors (orders)

| Status | Color |
|--------|-------|
| New | Cerulean `#118AB2` |
| Shipping | Marigold `#FFC145` |
| Completed | Sea Green `#06D6A0` |
| Cancelled | Raspberry `#EF476F` |
