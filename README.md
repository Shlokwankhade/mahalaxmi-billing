# 🧾 Mahalaxmi Billing

> Billing, inventory and wholesale-ordering web app for Mahalaxmi Mobile Accessories, a U&i Authorised Distributor.

**Live app:** https://mahalaxmi-billing.vercel.app

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express)
![Supabase](https://img.shields.io/badge/Supabase-Postgres-3FCF8E?logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?logo=vercel)
![License](https://img.shields.io/badge/License-Not_yet_specified-lightgrey)

## Overview

A retail and distribution business needs to bill customers, track stock, follow up on dues and take repeat orders. This app brings those into one place, and is used by a paying retail client.

- **Owner / Staff** manage invoices, stock, customers, pricing and incoming orders.
- **Customers (shops)** browse a catalog at their own prices, send order requests and view their invoices.

## Live Demo

| Role | URL | Email | Password |
|---|---|---|---|
| Owner | `/login` | `<OWNER_DEMO_EMAIL>` | `<OWNER_DEMO_PASSWORD>` |
| Customer | `/customer/login` | `<CUSTOMER_DEMO_EMAIL>` | `<CUSTOMER_DEMO_PASSWORD>` |

> Demo accounts should use sample data only.

## Screenshots

| Screen | Preview |
|---|---|
| Dashboard | _Add `docs/screenshots/dashboard.png`_ |
| Billing / Invoice | _Add `docs/screenshots/billing.png`_ |
| Inventory | _Add `docs/screenshots/inventory.png`_ |
| Customer Catalog | _Add `docs/screenshots/catalog.png`_ |
| Order Requests | _Add `docs/screenshots/orders.png`_ |

## Key Features

### Owner Panel
- **Dashboard:** revenue, invoices, customers, stock and pending orders, with auto and manual refresh
- **Billing:** line items, discount and tax amounts, barcode scanning
- **Invoices:** server-generated PDFs (PDFKit), thermal printing and payment tracking
- **Inventory:** product management, stock levels and low-stock indicators
- **Customers:** records, dues, purchase totals, and granting or revoking portal access
- **Order requests:** review, then reject or convert into an invoice
- **Price Manager:** global prices and per-customer prices
- **Analytics:** revenue trend, top products, categories and shop sales
- **Receipt generator** and order notifications using Supabase Realtime

### Customer Portal
- Catalog with customer-specific prices and stock status
- Search and category filters
- Cart with quantities and notes, sent to the owner as an order request
- Order history, invoices and shop profile

### App-wide
- English / Hindi switcher, dark / light theme, PWA install, error boundaries

## Architecture & Auth Flow

```mermaid
flowchart LR
    B[Browser / PWA] --> R[React 19 + Vite]
    R -->|API: owner token| E[Express 5 API]
    R -->|CAPI: customer token| E
    E -->|JWT_SECRET| O[Owner routes]
    E -->|CUSTOMER_JWT_SECRET| C[Customer routes]
    O --> DB[(Supabase Postgres)]
    C --> DB
    R -.->|Realtime subscriptions| DB
```

| | Owner / Staff | Customer |
|---|---|---|
| Account table | `users` | `customer_users` |
| Signing secret | `JWT_SECRET` | `CUSTOMER_JWT_SECRET` |
| Axios instance | `API` | `CAPI` |
| On 401 | Clear token, go to `/login` | Clear token, go to `/customer/login` |

Passwords are hashed with bcrypt. Customer middleware also checks the token type and whether the account is still active.

## Tech Stack

| Layer | Technology |
|---|---|
| UI | React 19, Vite 8, Tailwind CSS 3, PostCSS, lucide-react |
| State and routing | Zustand (persist), React Router 7 |
| Data and forms | Axios, react-hook-form, react-hot-toast |
| Documents | PDFKit (server), jsPDF (receipts) |
| API | Node.js, Express 5 (CommonJS) |
| Database | Supabase Postgres (`ap-south-1`, Mumbai) |
| Auth | jsonwebtoken, bcryptjs |
| Middleware | helmet, cors, express-rate-limit, morgan |
| Hosting | Vercel, Supabase |

## Database Schema

```mermaid
erDiagram
    users ||--o{ customers : manages
    users ||--o{ products : owns
    users ||--o{ invoices : issues
    customers ||--o{ customer_users : "logs in via"
    customers ||--o{ invoices : receives
    customers ||--o{ order_requests : places
    customers ||--o{ customer_prices : has
    customers ||--o{ messages : exchanges
    products ||--o{ customer_prices : "priced in"
    products ||--o{ stock_ledger : tracks
    products ||--o{ invoice_items : "sold as"
    invoices ||--|{ invoice_items : contains
```

| Table | Main columns |
|---|---|
| `users` | name, email, password, role, business_name, business_phone, business_city, plan, trial_ends_at |
| `customer_users` | name, email, password, customer_id, is_active |
| `customers` | user_id, name, shop_name, phone, email, city, type, total_purchased, total_due, gst, address |
| `products` | user_id, name, sku, brand, category, description, buying_price, selling_price, total_stock, sold_quantity, available_stock, low_stock_alert, unit, is_active, image_url, images |
| `invoices` | user_id, customer_id, invoice_number, subtotal, discount_amount, tax_amount, grand_total, amount_paid, amount_due, payment_method, payment_status, notes |
| `invoice_items` | invoice_id, product_id, product_name, sku, quantity, unit_price, total_price |
| `customer_prices` | customer_id, product_id, custom_price |
| `stock_ledger` | product_id, type, quantity, notes |
| `order_requests` | user_id, customer_id, items, total_amount, status, notes, invoice_id |
| `messages` | customer_id, message, sender, read_by_owner |

## Getting Started

### Prerequisites
- A current Node.js LTS release and npm
- A Supabase project with the tables above (SQL migrations are not yet in the repo)

### Server

```bash
git clone https://github.com/Shlokwankhade/mahalaxmi-billing.git
cd mahalaxmi-billing/server
npm install
cp .env.example .env   # Windows: copy .env.example .env
npm run dev
```

Health check: `GET http://localhost:5000/api/health`

### Client

In a new terminal, from the repo root:

```bash
cd client
npm install
cp .env.example .env   # Windows: copy .env.example .env
npm run dev
```

Open `http://localhost:5173`.

## Environment Variables

### `server/.env`

| Variable | Example | Notes |
|---|---|---|
| `PORT` | `5000` | Required |
| `NODE_ENV` | `development` | |
| `SUPABASE_URL` | project URL | Required |
| `SUPABASE_SERVICE_KEY` | service role key | Required, server-only |
| `JWT_SECRET` | random string | Required |
| `CUSTOMER_JWT_SECRET` | random string | Required, must differ from `JWT_SECRET` |
| `JWT_EXPIRE` | `7d` | |
| `CUSTOMER_JWT_EXPIRE` | `7d` | |
| `CLIENT_URL` | `http://localhost:5173` | CORS origin |

### `client/.env`

| Variable | Example | Notes |
|---|---|---|
| `VITE_API_URL` | `http://localhost:5000/api` | Must end with `/api` |
| `VITE_SUPABASE_URL` | project URL | |
| `VITE_SUPABASE_ANON_KEY` | publishable / anon key | Never use the service key |

## API Routes

All paths are prefixed with `/api`.

| Group | Routes |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Products | `GET, POST /products`, `PUT, DELETE /products/:id`, `GET /stock/ledger/:productId` |
| Pricing | `GET /prices/global`, `PATCH /prices/global/:id`, `GET /prices/customer/:id`, `POST /prices/customer`, `DELETE /prices/customer/:cid/:pid` |
| Invoices | `GET, POST /invoices`, `GET /invoices/:id`, `GET /invoices/:id/pdf`, `PATCH /invoices/:id/payment` |
| Customers | `GET, POST /customers`, `PUT, DELETE /customers/:id`, `GET /customers/:id/invoices` |
| Orders | `GET, POST /orders`, `GET /orders/my`, `PATCH /orders/:id/status` |
| Analytics | `GET /analytics/dashboard`, `/revenue`, `/top-products`, `/categories`, `/shop-sales` |
| Customer Portal | `POST /customer-auth/login`, `GET /customer-auth/profile`, `GET /customer-products`, `GET /customer-products/invoices` |
| Portal access (owner) | `POST /customer-auth/create`, `GET /customer-auth/portal-list`, `DELETE /customer-auth/revoke/:id` |
| Messages | `GET, POST /messages`, `GET /messages/my`, `POST /messages/reply`, `PATCH /messages/read/:customer_id` |

## Engineering Highlights

- **Dual-role 401 handling:** login and register requests skip the auto-logout interceptor, so real error messages reach the user.
- **Customer session mapping:** the client reads `res.data.user` from customer login.
- **Env loading:** the API base URL includes `/api`, and local `.env` files are saved without a UTF-8 BOM.
- **Catalog visibility:** out-of-stock products stay visible with ordering disabled.
- **Account recovery:** helper scripts inspect password hash state and reset bcrypt passwords.

## Project Structure

```text
mahalaxmi-billing/
├── client/
│   ├── public/          # manifest, service worker, icons
│   └── src/
│       ├── components/
│       ├── hooks/       # Supabase Realtime
│       ├── pages/       # owner and customer screens
│       ├── services/    # API and CAPI clients
│       ├── store/       # Zustand stores
│       └── utils/       # thermal print, validation
└── server/
    ├── config/          # Supabase client
    ├── controllers/
    ├── middleware/      # owner and customer auth
    ├── routes/
    └── server.js
```

## Deployment

1. Create the Supabase project (Mumbai, `ap-south-1`) and its tables.
2. Deploy `server/` as a Vercel project and add the server variables, with `NODE_ENV=production`.
3. Deploy `client/` as a second Vercel project. Set `VITE_API_URL` to the server URL ending in `/api`.
4. Set `CLIENT_URL` on the server to the frontend URL.
5. Redeploy the client after changing any `VITE_` variable.

## Roadmap

- [ ] Authorization hardening and server-side validation
- [ ] SQL migrations and seed data
- [ ] Transactional invoice creation and stock updates
- [ ] Sales, stock and dues PDF exports (UI and controller exist, not yet connected)
- [ ] Product image upload to Supabase Storage
- [ ] Automated tests and CI

## Author

**Shlok Wankhade**

- GitHub: [Shlokwankhade](https://github.com/Shlokwankhade)
- LinkedIn: [Shlok Wankhede](https://www.linkedin.com/in/shlok-wankhede-3a5218269/)
- Email: [shlokwankhede77@gmail.com](mailto:shlokwankhede77@gmail.com)
