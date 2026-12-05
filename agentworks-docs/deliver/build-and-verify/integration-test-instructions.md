# Integration Test Instructions (E2E)

## Playwright end-to-end test

```bash
npx playwright test
```

### What it tests
Full order flow on isolated servers (port 8001 / 5174, test DB `takeownership.test.db`):
1. Home page shows all products
2. Navigate to MacBook Air M1 product page
3. Add to cart
4. Go to cart, proceed to checkout
5. Fill name, phone, email, address
6. Place order → land on `/confirmation/ORD-…`
7. Confirm order code is shown

### Isolation
- Backend runs on port **8001** with `DB_PATH=takeownership.test.db`
- Frontend runs on port **5174** with `BACKEND_PORT=8001`
- `reuseExistingServer: false` — always starts fresh servers
- `globalSetup` deletes the test DB before each run so seed loads from scratch
- Safe to run while `npm run dev` is running (uses different ports)
