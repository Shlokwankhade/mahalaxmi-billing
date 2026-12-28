# Mahalaxmi Billing

Billing and inventory management app for a mobile accessories shop. Two roles — **owner** and **customer** — each with a separate JWT auth flow.

**Live:** https://mahalaxmi-billing.vercel.app

## Tech stack

- **Frontend:** React 19, Vite, Tailwind CSS, Zustand, React Router 7, Axios, React Query, Recharts, jsPDF, html2canvas
- **Backend:** Node.js, Express 5, Supabase (Postgres), bcryptjs, jsonwebtoken, PDFKit, sharp
- **Hosting:** Vercel (frontend + backend), Supabase (database + storage)

## Features

- Owner login + customer portal login (separate JWT secrets)
- Product and stock management with low-stock alerts
- Invoice creation with PDF export and thermal printing
- Barcode scanning for product entry
- Customer portal: view invoices, order requests, custom pricing
- Analytics dashboard (revenue, top products, category breakdown)
- GST-ready reports (sales, stock, dues)
- Bilingual UI (English / Hindi)

## Local setup

### 1. Clone

    git clone https://github.com/Shlokwankhade/mahalaxmi-billing.git
    cd mahalaxmi-billing

### 2. Server

    cd server
    npm install
    copy .env.example .env
    # edit .env with your Supabase URL, service role key, and JWT secrets
    npm run dev

### 3. Client (new terminal)

    cd client
    npm install
    copy .env.example .env
    # edit .env with VITE_API_URL, VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
    npm run dev

Open http://localhost:5173.

## Environment variables

See `server/.env.example` and `client/.env.example`. Never commit `.env` files.

Required server vars:
- `SUPABASE_URL` — Supabase project URL
- `SUPABASE_SERVICE_KEY` — Supabase service role key (server-only)
- `JWT_SECRET` — secret for owner tokens
- `CUSTOMER_JWT_SECRET` — separate secret for customer tokens
- `JWT_EXPIRE`, `CUSTOMER_JWT_EXPIRE` — token lifetimes (e.g. `7d`)
- `CLIENT_URL` — frontend origin for CORS

Required client vars:
- `VITE_API_URL` — backend base URL, must end with `/api`
- `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` — public Supabase credentials

## Supabase setup

Two tables are required:

- `users` — owner accounts (`id, name, email, password, role, business_name, ...`). Passwords stored as bcrypt hashes.
- `customer_users` — customer portal accounts (`id, name, email, password, customer_id, is_active`). Linked to the `customers` table.

## Project structure

    server/
      config/supabase.js        Supabase client (service role)
      middleware/auth.js        Owner JWT verification
      middleware/customerAuth.js Customer JWT verification
      controllers/              Route handlers
      routes/                   Express routers
      server.js                 App entry point
    client/
      src/pages/                Route-level pages
      src/components/           Shared UI
      src/services/api.js       Axios instances + interceptors
      src/store/                Zustand stores

## Notes

- Both auth systems sign tokens with different secrets. Never mix them.
- The 401 response interceptor clears the corresponding token and redirects to the right login page — except when the 401 came from a login attempt, so the form can show the real error.
