# SIMBAS - Digital Waste Bank

A digital waste bank platform: people exchange waste for savings balance.
This repository is organized as a **monorepo** containing both the frontend and backend applications.

## Description

SIMBAS makes it easy for people to turn waste into savings. With digital
technology, waste management becomes more measurable, transparent, and economically valuable.

## Tech Stack

**Backend** (`server/`)
- Express 5 + TypeScript
- PostgreSQL + Prisma ORM
- Zod (environment/request validation)
- JWT (access token + refresh token via httpOnly cookie)

**Frontend** (`client/`)
- Vite + React + TypeScript
- React Router
- Tailwind CSS v4 (via `@tailwindcss/vite`)
- Axios

**Development**
- ESLint
- Prettier
- Concurrently
- Docker

## Structure

```
simbas-website/
├── client/               # Frontend (Vite + React)
│   └── src/
│       ├── pages/        # Landing, Login, Dashboard, Admin, Ledger, Deposits, Withdrawals, Pickups, Nasabah, WasteTypes, Reports, Points
│       ├── components/   # ProtectedRoute, AppShell, ErrorBoundary
│       ├── context/      # AuthContext
│       ├── lib/          # axios instance, format, types
│       └── App.tsx       # routing definition
├── server/               # Backend (Express + Prisma)
│   ├── prisma/           # schema.prisma, migrations/, seed.ts
│   └── src/
│       ├── config/       # env validation
│       ├── lib/          # Prisma client, logger (pino)
│       ├── schemas/      # Zod validation
│       ├── services/     # business logic (auth, deposit, ledger, pickup)
│       ├── middlewares/  # auth (RBAC), errorHandler, notFound, rateLimit
│       └── routes/       # endpoint definitions
├── package.json          # monorepo scripts (dev, build, lint, format)
├── docker-compose.yml    # PostgreSQL + Adminer
└── README.md
```

## Prerequisites

- Node.js 20+
- Docker & Docker Compose

## Running (development)

1. **Prepare the database** (choose one)

   **Option A — Docker**

   ```bash
   docker compose up -d
   ```

   PostgreSQL is available at `localhost:5433` (user/pass/db: `simbas`), Adminer at http://localhost:8080.
   Port 5433 is used to avoid clashing with a local PostgreSQL on 5432. This configuration already
   matches `server/.env.example`.

   **Option B — Local PostgreSQL**

   Use an already-installed PostgreSQL (e.g. port `5432`), then adjust `DATABASE_URL` in
   `server/.env`, for example: `postgresql://USER:PASSWORD@localhost:5432/simbas?schema=public`.
   Make sure the `simbas` database has been created (`CREATE DATABASE simbas;`).

2. **Backend**
   ```bash
   cd server
   npm install
   cp .env.example .env          # adjust if needed
   npm run prisma:generate       # generate Prisma Client
   npm run prisma:migrate        # apply the schema to the database
   npm run prisma:seed           # seed initial data (units, waste types, demo users)
   npm run dev                   # http://localhost:4000
   ```
   Check API health: `GET http://localhost:4000/api/health` and `/api/health/db`.


   | Email              | Role    |
   | ------------------ | ------- |
   | admin@simbas.id    | ADMIN   |
   | petugas@simbas.id  | PETUGAS |
   | nasabah@simbas.id  | NASABAH |

3. **Frontend**
   ```bash
   cd client
   npm install
   npm run dev               # http://localhost:5173
   ```
   Requests to `/api` are automatically proxied to the backend (see `client/vite.config.ts`).

## Code Quality

- **ESLint (flat config)** in `server/eslint.config.js` and `client/eslint.config.js`
  (`typescript-eslint`; for `client` the React Hooks & React Refresh rules are added).
- **Prettier** with a uniform configuration (`.prettierrc.json`): single quotes, semicolons,
  width 100, and trailing commas.
- **TypeScript** is pinned to **6.x** on both `client` and `server` for consistency and compatibility
  with `typescript-eslint` (this package does not yet support TypeScript 7).
- **Error Boundary** on the client side catches render errors and shows a fallback,
  instead of a blank screen.

## Data Model

The Prisma schema lives in `server/prisma/schema.prisma`. Summary:

| Model           | Description                                                                |
| --------------- | -------------------------------------------------------------------------- |
| `User`          | User with role `NASABAH` / `PETUGAS` / `ADMIN`; `balance` as a cache        |
| `Unit`          | Waste bank unit (operational location)                                     |
| `WasteType`     | Waste type along with `pricePerKg`                                         |
| `Deposit`       | Waste deposit transaction (code, total weight, total value, officer)       |
| `DepositItem`   | Breakdown per waste type within a single deposit                           |
| `Withdrawal`    | Balance withdrawal request by a customer                                   |
| `LedgerEntry`   | Balance ledger; the **source of truth** for balance (`balanceAfter`)       |
| `PointEntry`    | Reward points ledger; the **source of truth** for points (`balanceAfter`)  |
| `PickupRequest` | Request to pick up waste at a customer's address                           |
| `RefreshToken`  | Refresh token session (SHA-256 hash) for rotation & session revocation     |

**Balance architecture (ledger-based):** every balance change is recorded as a
`LedgerEntry` row (type `DEPOSIT` / `WITHDRAWAL` / `BONUS` / `ADJUSTMENT`) along with
`balanceAfter`. The `User.balance` column is merely a cache to speed up reads and
is always updated together with the ledger entry within a single `prisma.$transaction`,
so that balance integrity and transparency are maintained.

**Points architecture (reward):** points are recorded as `PointEntry` rows (parallel to
`LedgerEntry`, separate from the rupiah balance) along with `balanceAfter`. Points are earned
automatically from deposits at a ratio of **1 point per Rp1,000** of deposit value
(`Math.floor(totalAmount / 1000)`). The `User.points` column is only a cache; the point increment
and the `PointEntry` row are written within the same deposit transaction.

## API

All endpoints below are under the `/api` prefix.

### Authentication & RBAC

| Method | Endpoint         | Access             | Description                                             |
| ------ | ---------------- | ------------------ | ------------------------------------------------------- |
| POST   | `/auth/register` | Public             | Register a new customer; returns access token + user    |
| POST   | `/auth/login`    | Public             | Log in; sets refresh token (httpOnly cookie) + access token |
| POST   | `/auth/refresh`  | Requires cookie    | Rotate refresh token; sets a new access token (reuse detection) |
| POST   | `/auth/logout`   | Public             | Revoke refresh token in the DB + clear the cookie       |
| GET    | `/auth/me`       | Authenticated      | Data of the currently logged-in user                    |
| GET    | `/users`         | PETUGAS / ADMIN    | List users; can be filtered with `?role=NASABAH`        |

Authentication uses a **JWT access token** (sent via the `Authorization: Bearer <token>` header,
stored in frontend memory) and a **JWT refresh token** in an `httpOnly` cookie (path `/api/auth`).
The `requireAuth` middleware validates the access token, while `requireRole(...)` restricts endpoints
by role (`NASABAH` / `PETUGAS` / `ADMIN`). The `login`/`register` endpoints are protected by
**rate limiting** (10 requests/minute per IP).

**Refresh token rotation:** each refresh token is stored as a SHA-256 hash in the
`RefreshToken` table. When `/auth/refresh` is called, the old token is immediately revoked and a new
token is issued. If an **already-revoked** token is used again (an indication of token theft),
all of the user's sessions are revoked. `logout` revokes the active token in the database, rather than
just deleting the cookie.

### Pagination (cursor)

All list endpoints that return many rows use **cursor-based pagination**:

- Query: `?cursor=<id>&limit=<1..100>` (`limit` defaults to `20`). The first request has no `cursor`.
- The response includes `nextCursor`: an id string for the next page, or `null` if
  it is already the last page.
- Example: `GET /api/deposits?limit=20`, then `GET /api/deposits?cursor=<nextCursor>&limit=20`.

Cursor-enabled endpoints: `GET /deposits`, `GET /withdrawals`, `GET /ledger`, `GET /points`,
`GET /pickups`. Use the `nextCursor` from the response as the `cursor` on the next request
until it is `null`.

### Transactions (deposits, withdrawals & balance)

| Method | Endpoint             | Access            | Description                                                       |
| ------ | -------------------- | ----------------- | ----------------------------------------------------------------- |
| GET    | `/waste-types`       | Authenticated     | Waste types; customers only see the active ones                   |
| GET    | `/deposits`          | Authenticated     | List deposits; customers see their own, officers/admins see all   |
| POST   | `/deposits`          | PETUGAS / ADMIN   | Record a deposit (customer, waste type, weight) → update balance + ledger |
| GET    | `/deposits/:id`      | Authenticated     | Details of one deposit (customers only their own)                 |
| POST   | `/deposits/:id/cancel` | PETUGAS / ADMIN | Cancel a deposit → reverse balance + points + an `ADJUSTMENT` ledger entry |
| GET    | `/withdrawals`       | Authenticated     | List withdrawals; customers see their own, officers/admins see all |
| POST   | `/withdrawals`       | PETUGAS / ADMIN   | Record a balance withdrawal → deduct balance + ledger             |
| GET    | `/withdrawals/:id`   | Authenticated     | Details of one withdrawal (customers only their own)              |
| POST   | `/withdrawals/:id/cancel` | PETUGAS / ADMIN | Cancel a withdrawal → restore balance + an `ADJUSTMENT` ledger entry |
| GET    | `/ledger`            | Authenticated     | Balance history (ledger); officers/admins can filter with `?userId=` |

Example of creating a deposit (`POST /api/deposits`):

```json
{
  "userId": "<customer-id>",
  "note": "Weekly routine deposit",
  "items": [
    { "wasteTypeId": "<waste-type-id>", "weight": 3.5 }
  ]
}
```

Example of recording a withdrawal (`POST /api/withdrawals`):

```json
{
  "userId": "<customer-id>",
  "amount": 10000,
  "method": "Tunai",
  "note": "Cash withdrawal at the office"
}
```

Every deposit & withdrawal runs within a single database transaction:

- **Deposit** creates a `Deposit` + `DepositItem`, increments `User.balance` atomically
  (`increment`), writes one `LedgerEntry` (`type: DEPOSIT`) as the source of truth for the balance,
  and increments `User.points` + one `PointEntry` (1 point per Rp1,000) in the same transaction.
- **Withdrawal** deducts `User.balance` atomically with a sufficient-balance check
  (`updateMany ... where balance >= amount`, preventing a negative balance), then writes one
  `LedgerEntry` (`type: WITHDRAWAL`, negative `amount`). The balance decreases immediately when an
  officer records the withdrawal.
- **Deposit cancellation** (`POST /deposits/:id/cancel`) reverses the balance (`balance >= totalAmount`)
  and the points that were granted, writes reversing `LedgerEntry`/`PointEntry` rows, then changes the
  deposit status to `CANCELLED` — all atomic. It fails if the customer's balance/points are insufficient.
- **Withdrawal cancellation** (`POST /withdrawals/:id/cancel`) restores the balance to the customer,
  writes a reversing `LedgerEntry` (`type: ADJUSTMENT`, positive `amount`), and changes the
  withdrawal status to `CANCELLED`.

Write operations only accept a target that is a user with the `NASABAH` role (officers/admins cannot
be the target of a deposit/withdrawal). Transaction codes (`SET-`/`WDR-`/`PKP-`) are generated with a
CSPRNG and automatically retried on collision.

### Waste pickup

| Method | Endpoint         | Access          | Description                                                            |
| ------ | ---------------- | --------------- | ---------------------------------------------------------------------- |
| POST   | `/pickups`       | Authenticated   | Submit a pickup; customers for themselves, officers/admins for a customer |
| GET    | `/pickups`       | Authenticated   | List requests; can be filtered with `?status=` and `?userId=`          |
| PATCH  | `/pickups/:id`   | PETUGAS / ADMIN | Change `status` (`PENDING`→`SCHEDULED`→`COMPLETED`/`CANCELLED`), schedule |
| GET    | `/pickups/:id`   | Authenticated   | Details of one request (customers only their own)                      |

Example of submitting a pickup (`POST /api/pickups`):

```json
{
  "address": "Jl. Melati No. 10, RT 02/RW 05",
  "scheduledAt": "2026-12-31T09:00:00.000Z",
  "note": "Cardboard and plastic bottles"
}
```

A new request has the `PENDING` status; an officer/admin assigns a schedule and changes its status.
Status changes follow a **validated flow** (state machine):

- `PENDING` → `SCHEDULED` or `CANCELLED`
- `SCHEDULED` → `COMPLETED` or `CANCELLED`
- `COMPLETED` and `CANCELLED` are final (cannot be changed again)

Transitions outside this flow are rejected with `400`.

### Points & rewards

Points are currently accumulative (there is no reward redemption yet); `PointEntry` is prepared
as the basis for the next reward redemption module.

## Next Steps

- Points/reward redemption module (reward catalog, redemption), notifications, and report export (CSV/PDF)
- (Optional) Customer CRUD by admin

## License

This project is for educational and development purposes.
