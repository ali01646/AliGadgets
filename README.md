# AliGadgets Bangladesh

Flagship smartphones, MacBooks, audio gear, 36-month EMI calculator, instant device trade-in, and express delivery across Bangladesh.

Full-stack monorepo:

| Package | Stack | Path | URL |
| --- | --- | --- | --- |
| `@aligadgets/web` | Next.js (App Router) + React 19 + TypeScript + Tailwind CSS v4 | `apps/web` | `http://localhost:3000` |
| `@aligadgets/api` | NestJS + Prisma ORM + PostgreSQL 16 + JWT httpOnly cookie auth | `apps/api` | `http://localhost:4000/api` (Swagger: `/api/docs`) |

## Features

- Storefront catalog, mega-menu, filters, search, wishlist, compare workbench, shopping bag, guest checkout, EMI/cardless EMI/trade-in calculators, branch locator, buying guides, and order/IMEI tracking modal.
- Admin workspace at `/admin` backed by the API: products & variants, inventory-only updates, categories & sub-categories, authorized brands, orders & IMEI fulfilment stages, and staff & field-role management.
- PostgreSQL is the source of truth for categories, brands, products (variants, colors, specs), staff/users, and orders. The browser `localStorage` only keeps guest UI preferences (bag, wishlist, compare selection, theme, and a small recent-order cache for public tracking).
- Server-side auth: bcrypt password hashes, JWT stored in an httpOnly `ag_session` cookie (SameSite=Lax), and role/permission checks enforced by NestJS guards. No admin credentials are stored in `localStorage`.

## Prerequisites

- Node.js 20+ (built and tested on Node 24) and npm 10+.
- Docker Desktop (for the bundled PostgreSQL container) or any reachable PostgreSQL 16 instance.

## Environment

Copy the example files and adjust values as needed:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local   # optional; API_INTERNAL_URL defaults to http://localhost:4000
```

`apps/api/.env` keys:

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string, e.g. `postgresql://aligadgets:aligadgets@localhost:5432/aligadgets?schema=public` |
| `PORT` | API port (default `4000`) |
| `CORS_ORIGIN` | Comma-separated allowed origins (default `http://localhost:3000`) |
| `JWT_SECRET` | Long random secret used to sign session JWTs |
| `JWT_EXPIRES_IN` | Session lifetime (default `7d`) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | Root Super Admin seeded by `npm run db:seed` |

`apps/web` only needs `API_INTERNAL_URL` (default `http://localhost:4000`). The browser calls same-origin `/api/*`, which Next.js rewrites to the API server.

> `apps/api/.env` is git-ignored. Never commit real credentials or a production JWT secret.

## Database

```bash
npm run db:up        # start postgres:16-alpine via docker compose (port 5432)
npm run db:migrate   # prisma migrate dev (creates/applies migrations)
npm run db:seed      # seed categories, brands, products and the root admin
```

Other helpers: `npm run db:reset` (reset + seed), `npm run db:deploy` (apply existing migrations without prompts), `npm run db:studio` (Prisma Studio), `npm run db:down`.

A fresh seed creates 10 categories, 16 brands, 34 products, and the root Super Admin account. New staff accounts created from the Admin workspace receive a one-time temporary password in the form `AliGadgets@<4 digits>` shown once in the admin notification banner; they can change it via `PATCH /api/auth/password`.

## Run locally

Install dependencies once (Prisma Client is generated automatically by the API build / `npm run dev:api`):

```bash
npm install
npm run prisma:generate -w @aligadgets/api   # optional: generate Prisma Client without building
```

Start PostgreSQL, apply migrations and seed if you have not already, then run both apps:

```bash
npm run dev          # API (watch mode) + Next.js dev server together
# or separately
npm run dev:api      # http://localhost:4000/api
npm run dev:web      # http://localhost:3000
```

- Storefront: `http://localhost:3000`
- Admin workspace: `http://localhost:3000/admin`
- Swagger docs: `http://localhost:4000/api/docs`

If the API is unreachable during SSR, the storefront still renders and the client retries fetching `/api/catalog`.

## Production build

```bash
npm run build        # nest build (apps/api) + next build (apps/web)
npm run start -w @aligadgets/api    # node dist/main.js
npm run start -w @aligadgets/web    # next start -p 3000
```

`npm run lint` runs TypeScript checks for both workspaces.

## API overview

All routes are prefixed with `/api`.

| Method & path | Access | Notes |
| --- | --- | --- |
| `GET /health` | Public | `{ status, database, timestamp }` |
| `GET /catalog` | Public | `{ categories, brands, products, storedCategoryIds, storedBrandIds, storedProductIds }` |
| `POST /auth/login` | Public | `{ email, password }`; sets httpOnly `ag_session` cookie and returns `{ user, profile }` |
| `GET /auth/me` | Session | Current session `{ user, profile }` |
| `POST /auth/logout` | Session | Clears the session cookie |
| `PATCH /auth/password` | Session | `{ currentPassword, newPassword }` (min 8 chars, letter + number) |
| `PUT /catalog/categories/:id` | `manage_taxonomy` | Create/update a category and its sub-categories |
| `DELETE /catalog/categories/:id` | `manage_taxonomy` | Archive a category |
| `PUT /catalog/brands/:id` | `manage_taxonomy` | Create/update an authorized brand |
| `DELETE /catalog/brands/:id` | `manage_taxonomy` | Archive a brand |
| `PUT /catalog/products/:id` | `manage_products` | Create/update a full product record |
| `PATCH /catalog/products/:id/inventory` | `manage_inventory` | Update variants/prices, stock status, Hot Deal/0% EMI/featured flags |
| `DELETE /catalog/products/:id` | `manage_products` | Archive a product |
| `DELETE /catalog/products/:id/permanent` | Super Admin | Permanently delete a product row |
| `POST /catalog/sync-starter` | Super Admin | Upsert bundled starter catalog into PostgreSQL |
| `POST /orders` | Public | Place an order (storefront checkout) |
| `GET /orders/track/:orderId` | Public | Track an order by `AG-######` ID |
| `GET /orders` | `manage_orders` | List all orders |
| `PATCH /orders/:id/stage` | `manage_orders` | Set stage: `Placed`, `IMEI Verified`, `Dispatched`, `Out for Delivery`, `Delivered` |
| `GET /staff` | `manage_staff` | List staff accounts (root admin excluded) |
| `POST /staff` | `manage_staff` | Create or update a staff member; returns `{ member, temporaryPassword? }` |
| `DELETE /staff/:email` | `manage_staff` | Remove a staff member (root admin/self protections apply) |

Staff roles: `admin` (Super Admin, all permissions and preview simulation), `catalog_specialist`, `inventory_officer`, `taxonomy_curator`, `order_officer`. Permissions: `manage_products`, `manage_inventory`, `manage_taxonomy`, `manage_orders`, `manage_staff`.

## Project layout

```
apps/
  api/                 NestJS REST API
    prisma/            schema.prisma, migrations, seed.ts, starter-catalog.json
    src/               auth, catalog, orders, staff, prisma, common guards/decorators
  web/                 Next.js App Router frontend
    src/app/           layout.tsx, page.tsx, admin/page.tsx, globals.css
    src/components/    storefront components + components/admin workspace
    src/services/      API clients (catalogApi, ordersApi, staffApi, authApi)
    src/lib/           apiFetch helper, server-side catalog loader, slug helper
    src/data/catalog.ts types, static content (banks, branches, guides), formatBDT
    public/assets/     images and payment icons
docker-compose.yml     PostgreSQL 16 (aligadgets-postgres)
```
