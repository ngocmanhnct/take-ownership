# Requirements — Take Ownership Web Shop

**Detail level**: Lean  
**Project type**: Greenfield  
**Date**: 2026-12-05

---

## Intent

Build a local web shop for a refurbished-device seller. Two audiences: customers who browse and buy, and one owner who manages products and orders.

---

## Functional Requirements

### FR-01 Product catalogue (Store — Home)
- Grid of all products: photo, name, price, grade badge, battery % (number + bar). Accessories show "Không có pin".
- Search by name (case-insensitive).
- Filter by category (Laptop / Điện thoại / Máy tính bảng / Phụ kiện).
- Filter by condition grade (A / B / C / Parts).
- Sort by price or battery (bonus).
- Sold-out products show "Hết hàng" label (Raspberry) and a locked "Add to cart" button.
- Responsive grid: 4 cols on laptop, 1–2 on phone.

### FR-02 Product detail page
- Full photo, description, price, grade with label, battery bar + %, stock count.
- Quantity picker (1 … stock). Out-of-stock: picker disabled, button locked.
- "Thêm vào giỏ" → toast confirmation.

### FR-03 Cart
- Accessible from header cart icon + item count (each unit = 1).
- Change quantity, remove line.
- Shows subtotal, shipping fee, total.
- Shipping: 0 ₫ when subtotal ≥ 500,000 ₫; 30,000 ₫ otherwise.
- Cart persists across browser refresh (localStorage).
- Cannot add beyond stock; blocked in UI and API.

### FR-04 Checkout
- Four required fields: name, phone, email, address.
- Empty field → inline error, order not created.
- Phone validation: exactly 10 digits, starts with 0.
- Email validation: matches `name@domain.tld` pattern.
- Backend computes subtotal, shipping, total (source of truth).
- Placing order: stock is decremented server-side.
- Confirmation page: order code + total.

### FR-05 Admin — Products
- Table: photo thumbnail, name, category, grade, battery, price, stock.
- Add product (all fields; photo optional — use existing seed images or no photo).
- Edit product (all fields).
- Delete product — confirmation dialog required (bonus).

### FR-06 Admin — Orders
- Table sorted newest-first: order code, customer name, total, status.
- Order lines store product name and unit price at time of purchase.
- Change order status (bonus): New → Shipping → Completed; any → Cancelled.
- Cancelled order: stock restored, status locked (no further changes).

### FR-07 Bonus features (priority order)
1. Sort by price or battery (FR-01 above).
2. Cart persists on refresh (FR-03 above).
3. Phone + email validation at checkout (FR-04 above).
4. Delete product with confirmation (FR-05 above).
5. Change order status + Cancelled restores stock (FR-06 above).
6. Order lookup by phone number.
7. Admin overview: revenue (non-cancelled orders, shipping included), order count, low-stock devices (stock ≤ 3, including 0).
8. Product comparison: select up to 3, compare side-by-side.

---

## Non-Functional Requirements (key constraints only)

| # | Constraint |
|---|-----------|
| NFR-01 | Money: integer VND, displayed as `190.000 ₫` |
| NFR-02 | Fonts: Instrument Sans (body/headings), Instrument Serif (tagline), JetBrains Mono (prices, order codes, numbers) |
| NFR-03 | Colors: brand palette from BRAND.md; page bg #F0F4F5, cards white |
| NFR-04 | No browser console errors (including favicon, images) |
| NFR-05 | Stack: React + Vite + TypeScript, FastAPI + SQLAlchemy Core + SQLite, Tailwind CSS (Vite plugin), lucide-react, sonner, react-hook-form + zod |
| NFR-06 | Four npm commands must work: install, dev, seed, test |
| NFR-07 | Tests: Vitest (frontend), pytest (shipping + stock rules), one Playwright e2e |
| NFR-08 | No sign-in, no online payment, no dark mode required |

---

## Data Model

### Product
`id, name, category, grade, battery (nullable), price, stock, description, image_path`

### Order
`id (order code), customer_name, phone, email, address, shipping_fee, total, status, created_at`

### OrderLine
`id, order_id, product_id, product_name (snapshot), unit_price (snapshot), quantity`

---

## Seed Data
10 devices from `seed/seed-products.json`. IDs, names, prices, grades, battery, stock preserved exactly. Photos served by backend from `seed/images/`.

---

## Out of Scope
Sign-in, online payment, discount codes, serial numbers, image upload, email notifications, dark mode, deployment.
