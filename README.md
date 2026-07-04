# Customer Dashboard

A full‑stack **Customer Management Dashboard** built with:

- **Frontend:** React 18 + Vite
- **Backend:** Node.js + Express
- **Database:** PostgreSQL

It provides a dashboard with summary statistics and full CRUD (create, read,
update, soft‑delete) over a `customers` table, plus search, filtering and
pagination.

---

## Project structure

```
.
├── server/                 # Express API + PostgreSQL access
│   ├── src/
│   │   ├── index.js        # App entry / server bootstrap
│   │   ├── app.js          # Express app + middleware + routes
│   │   ├── db/
│   │   │   ├── pool.js     # pg connection pool
│   │   │   ├── schema.sql  # customers table (PostgreSQL)
│   │   │   └── seed.js     # sample data loader
│   │   ├── routes/customers.js
│   │   └── controllers/customersController.js
│   ├── .env.example
│   └── package.json
│
└── client/                 # React (Vite) single‑page dashboard
    ├── src/
    │   ├── main.jsx
    │   ├── App.jsx
    │   ├── api/client.js
    │   ├── components/
    │   └── styles.css
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## Prerequisites

- Node.js 18+ (tested on Node 22)
- PostgreSQL 13+ (tested on PostgreSQL 16)

---

## 1. Database setup

Create a database and load the schema:

```bash
createdb customer_dashboard
psql -d customer_dashboard -f server/src/db/schema.sql
```

---

## 2. Backend (Express API)

```bash
cd server
cp .env.example .env        # then edit DB credentials
npm install
npm run seed                # optional: load sample customers
npm run dev                 # http://localhost:4000
```

### Environment variables (`server/.env`)

| Variable      | Description                    | Default              |
| ------------- | ------------------------------ | -------------------- |
| `PORT`        | API port                       | `4000`               |
| `DATABASE_URL`| Full Postgres connection URL   | —                    |
| `PGHOST`      | Postgres host                  | `localhost`          |
| `PGPORT`      | Postgres port                  | `5432`               |
| `PGUSER`      | Postgres user                  | `postgres`           |
| `PGPASSWORD`  | Postgres password              | —                    |
| `PGDATABASE`  | Postgres database name         | `customer_dashboard` |
| `CLIENT_ORIGIN`| CORS allow origin             | `http://localhost:5173` |

> If `DATABASE_URL` is set it takes precedence over the individual `PG*` vars.

---

## 3. Frontend (React dashboard)

```bash
cd client
npm install
npm run dev                 # http://localhost:5173
```

The dev server proxies `/api/*` to the backend on port `4000`
(see `client/vite.config.js`), so no extra config is needed for local dev.

---

## API reference

Base path: `/api`

| Method   | Endpoint             | Description                                   |
| -------- | -------------------- | --------------------------------------------- |
| `GET`    | `/health`            | Health check                                  |
| `GET`    | `/customers/stats`   | Dashboard summary statistics                  |
| `GET`    | `/customers`         | List customers (`search`, `status`, `customer_type`, `page`, `limit`, `sort`, `order`) |
| `GET`    | `/customers/:id`     | Get a single customer                         |
| `POST`   | `/customers`         | Create a customer                             |
| `PUT`    | `/customers/:id`     | Update a customer                             |
| `DELETE` | `/customers/:id`     | Soft‑delete a customer (sets `deleted_at`)    |

---

## Notes on the schema

The schema was translated from the provided MySQL definition to PostgreSQL.
Column names are kept **exactly** as supplied (including the original
spellings `qualiity`, `adddress`, `adhar_number`) so the API stays
drop‑in compatible with an existing database. `updated_at` is maintained
by a trigger, and `deleted_at` is used as an integer soft‑delete marker.
