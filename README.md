# Inventory & Order Management (Next.js + Neon/Postgres)

This repository contains a minimal inventory and order management application built with Next.js, Prisma, and PostgreSQL (Neon). It demonstrates unit conversions, high-precision numeric storage, role-based users, product management, search, quotation/order placement, and an admin panel.

Important: This scaffold is ready to run and deploy, but you must provide your own Neon `DATABASE_URL` and `NEXTAUTH_SECRET` in environment variables.

Summary of features
- Next.js frontend with API routes
- Prisma schema for Users, Products, Orders, OrderItems
- Unit conversion helpers for g/kg, mL/L, unit
- Prices and quantities stored using high-precision `numeric(30,6)` in Postgres via Prisma Decimal
- Seed script creates an admin and seller account and example products

Quick start (local)
1. Copy `.env.example` to `.env` and set `DATABASE_URL` to your Neon Postgres connection string.
2. Install dependencies:

```bash
npm install
```

3. Generate Prisma client and run migrations (or `prisma db push`):

```bash
npx prisma generate
npx prisma db push
node prisma/seed.js
```

4. Run app:

```bash
npm run dev
```

Auth (test credentials)
- Admin: `admin@example.com` / `password123`
- Seller/User: `seller@example.com` / `password123`

Design decisions

Database types and precision
- Prices, quantities, and conversion factors are stored using Postgres `numeric(30,6)` which supports very large values and high decimal precision appropriate for financial and inventory calculations. In Prisma this maps to `Decimal`.

Unit storage and conversion strategy
- Internal (base) storage units:
  - Weight: grams (g)
  - Volume: milliliters (mL)
  - Count: unit (items)
- Each `Product` defines a `baseUnit` (one of `g, kg, mL, L, unit`) and a `baseUnitQuantity`. For example, a product with `baseUnit = kg` and `baseUnitQuantity = 1` means the price is set per 1 kg. Another product like spice may be `baseUnit = g` with `baseUnitQuantity = 100` meaning price per 100 g.
- Conversions:
  - 1 kg = 1000 g
  - 1 L = 1000 mL
- Conversion helpers are in `src/lib/units.ts`. Conversions are applied in API code when calculating order totals (quantities converted to the product's base storage unit before multiplying by unit price).

Where conversions are applied
- When an order is placed (POST `/api/orders`), the requested quantity (in the user-provided unit) is converted to the product's base unit using the `unitToBase` multipliers in `src/lib/units.ts`. Pricing uses `pricePerBaseUnit / baseUnitQuantity` to compute per-base-unit price, then multiplied by the requested base quantity.

Models (high-level)
- `User` — id, name, email, password (hashed), role (ADMIN | USER)
- `Product` — id, name, sku, description, category, baseUnit, baseUnitQuantity, pricePerBaseUnit, inventoryInBaseUnit
- `Order` — id, userId, status, total
- `OrderItem` — orderId, productId, quantity (as provided by user), unit (user-chosen), pricePerUnit (product configured), lineTotal

API routes
- `GET /api/products?q=` — search products
- `POST /api/products` — create product
- `GET /api/orders` — list orders (admin)
- `POST /api/orders` — create order (applies conversions)

Deployment to Vercel
1. Create a Vercel project linked to this GitHub repo.
2. Set environment variables in Vercel dashboard: `DATABASE_URL`, `NEXTAUTH_URL` (your Vercel URL), `NEXTAUTH_SECRET`.
3. Add a deployment script for Prisma: after deployment you must run `prisma db push` and `node prisma/seed.js` (Vercel does not run these automatically). Use Vercel's CLI or a GitHub Action to run migration/seed on deploy.

GitHub Action (auto-run migrations & seed)
- This repo contains a GitHub Action at `.github/workflows/prisma_push_and_seed.yml` which runs on push to `main`/`master`. It will run `prisma db push` and `node prisma/seed.js` using the `DATABASE_URL` stored in GitHub Secrets. Add your Neon `DATABASE_URL` to repository secrets named `DATABASE_URL`.

Vercel setup
1. Link the GitHub repo to Vercel.
2. Set Vercel Environment Variables: `DATABASE_URL`, `NEXTAUTH_SECRET`, and `NEXTAUTH_URL` (your Vercel URL).
3. Either rely on the GitHub Action to push DB schema and seed, or run the commands manually:

```bash
npx prisma db push
node prisma/seed.js
```


Notes and next steps
- Authentication uses NextAuth (to be wired with DB); in this scaffold you can expand the auth provider to use credentials and session handling.
- The UI is intentionally minimal — it demonstrates the flows and conversion correctness. You can extend pages in `src/pages` and add role-protected routes.

If you want, I can:
- Wire NextAuth credentials provider to the Prisma `User` table and add login pages.
- Implement product create/edit UI and inventory adjustments.
- Add GitHub Actions to run Prisma migrations and seed on deploy.
