# Unit Test Instructions

## Frontend (Vitest)
```bash
npm run test --workspace=frontend
```
- 7 tests in `frontend/tests/money.test.ts`
- Tests: `formatVND`, `calcShipping`, `SHIPPING_THRESHOLD`, `SHIPPING_FEE`

## Backend (pytest)
```bash
uv run pytest backend/tests -v
```
- 4 shipping tests in `backend/tests/test_shipping.py`
- 7 stock tests in `backend/tests/test_stock.py`
- Uses in-memory SQLite (via `conftest.py`), never touches the real DB.

## Run all at once
```bash
npm test
```
