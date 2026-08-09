# Mini ERP + CRM Operations Portal

Full-stack enterprise Mini ERP and Customer Relationship Management (CRM) portal built for wholesale and distribution businesses.

---

## 🌟 Tech Stack

- **Backend**: Node.js, Express.js, TypeScript (Strict Mode), PostgreSQL, Prisma ORM, JWT Authentication, Zod Validation, bcryptjs
- **Frontend**: React 18, TypeScript, Vite, React Router v6, Lucide Icons, Vanilla CSS (Glassmorphism & Harmonious Dark Theme)
- **Monorepo Architecture**: Clean separation between `backend/`, `frontend/`, and `postman/`

---
## 🌐 Live Demo

### Frontend

https://erp-crm-q835.onrender.com

### Backend API

https://erp-crm-l447.onrender.com

### Backend Health Check

https://erp-crm-l447.onrender.com/health

### Source Code

https://github.com/Siva-Pavan02/ERP-CRM

---
---

# 🏗️ Architecture

The application follows a monorepo-based full-stack architecture.

```text
                         ┌──────────────────────────┐
                         │       React + Vite       │
                         │        Frontend          │
                         │                          │
                         │  UI / Routing / State    │
                         └────────────┬─────────────┘
                                      │
                              REST API + JWT
                                      │
                                      ▼
                         ┌──────────────────────────┐
                         │    Node.js + Express      │
                         │       TypeScript API      │
                         │                          │
                         │ Auth / RBAC / Validation  │
                         │ Business Logic / APIs     │
                         └────────────┬─────────────┘
                                      │
                                  Prisma ORM
                                      │
                                      ▼
                         ┌──────────────────────────┐
                         │       PostgreSQL          │
                         │         Database          │
                         └──────────────────────────┘

ERP-CRM/
│
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── src/
│   └── tests/
│
├── frontend/
│   └── src/
│
├── postman/
│   ├── mini_erp_crm.postman_collection.json
│   └── mini_erp_crm.postman_environment.json
│
├── package.json
├── package-lock.json
└── README.md

## 🔑 Test Login Credentials

| Role | Email | Password | Allowed Capabilities |
|---|---|---|---|
| **ADMIN** | `admin@example.com` | `Admin@123` | Full access across all CRM, Inventory, & Challan modules |
| **SALES** | `sales@example.com` | `Sales@123` | Customer CRM (Add/Edit/Notes), Sales Challans (Draft/Confirm) |
| **WAREHOUSE** | `warehouse@example.com` | `Warehouse@123` | Product catalog, Manual Stock IN/OUT, Challan confirmation |
| **ACCOUNTS** | `accounts@example.com` | `Accounts@123` | Read-only view of Customers, Inventory, & Confirmed Challans |

*(Note: The login page includes quick-fill buttons for instant demo testing of each role)*

---

## 🚀 Quick Start (Local Setup)

### Prerequisites
- **Node.js**: v18.x or higher
- **Docker & Docker Compose** (or local PostgreSQL server)

### 1. Clone Repository & Install Dependencies
```bash
git clone <repository-url>
cd case-study
npm install
```

### 2. Start PostgreSQL Database
```bash
# Start PostgreSQL container on port 5432
npm run db:up
```

### 3. Setup Environment Variables
- Backend environment template: `backend/.env.example`
- Copy `.env.example` to `backend/.env` (configured for local PostgreSQL out-of-the-box):
```env
PORT=5000
NODE_ENV=development
DATABASE_URL="postgresql://postgres:postgrespassword@localhost:5432/minierp_db?schema=public"
JWT_SECRET="super-secret-jwt-key-minierp-2026"
JWT_EXPIRES_IN="1d"
CORS_ORIGIN="http://localhost:5173"
```

### 4. Run Database Migrations & Seed Sample Data
```bash
cd backend
npx prisma migrate dev --name init
npx prisma db seed
cd ..
```

### 5. Launch Development Servers
From the root workspace directory, start both Backend API and Frontend UI concurrently:
```bash
# Start backend API (http://localhost:5000)
npm run dev:backend

# In a second terminal, start frontend Vite app (http://localhost:5173)
npm run dev:frontend
```

---
---
📌 Assumptions & Design Decisions
The application targets a wholesale/distribution business workflow.
Confirmed sales challans represent completed stock-out transactions.
Draft challans do not affect inventory.
Negative inventory is not permitted.
Product and customer snapshots preserve historical sales-document information.
PostgreSQL is used as the relational database.
JWT is used for stateless API authentication.
Role-based authorization is enforced on protected operations.
Advanced ERP capabilities outside the case-study scope are not implemented.

Examples of functionality outside the current scope include:

Full accounting ledger
Payment reconciliation
Multi-warehouse transfers
Purchase order management
Supplier management
Advanced financial reporting
Enterprise audit administration
⚠️ Known Limitations
The current deployment uses free-tier hosting, so the backend may experience cold-start delays after periods of inactivity.
JWT token storage is currently client-side; a production-grade deployment could use secure HttpOnly cookies with an appropriate CSRF strategy.
Frontend automated test coverage is more limited than backend automated coverage; important frontend workflows have been manually verified.
The current reporting functionality is based on the operational data available within the application.
The system is designed for the scope of this case study rather than as a complete enterprise ERP platform.
🎨 UI/UX

The frontend uses a responsive enterprise-oriented interface designed around:

Clear visual hierarchy
Consistent spacing
Responsive layouts
Reusable cards and tables
Role-aware navigation
Mobile navigation
Loading and error states
Accessible interactive controls
Consistent orange and warm neutral visual language

The interface is designed to provide quick access to operational information while keeping common CRM, inventory and sales workflows straightforward.

🔐 Security Considerations

The application implements:

JWT authentication
Password hashing using bcrypt
Role-based authorization
Request validation using Zod
Protected API routes
Environment-based secret configuration
Database-backed authorization

Production secrets and database credentials are not stored in the repository.
---

## 🛡️ Core Business Logic & Stock Engine Rules

1. **Role-Based Access Control (RBAC)**: Enforced statelessly via JWT middleware and Zod schema validation.
2. **Sales Challan Snapshot Preservation**:
   - Every Sales Challan stores **`customerSnapshot`** (JSON) and **`productSnapshot`** (JSON per line item).
   - Price or customer updates in the future never corrupt past sales documents.
3. **Atomic Stock Confirmation Transaction (`Prisma $transaction`)**:
   - Confirming a sales challan checks available inventory for ALL line items.
   - **Zero Negative Stock Rule**: If `currentStock < requestedQuantity`, the transaction immediately aborts, throwing a `400 Bad Request` specifying the exact product name, SKU, available stock, and required stock.
   - On successful validation, stock is decremented and immutable `StockMovement` (OUT) audit records are logged.

---

## 📡 API Specification Summary

### Authentication
- `POST /api/v1/auth/login` - Authenticate user & get JWT token
- `GET /api/v1/auth/me` - Get current user profile

### Customer CRM
- `GET /api/v1/customers` - List customers with search/status/type filters
- `GET /api/v1/customers/:id` - Customer profile + follow-up timeline
- `POST /api/v1/customers` - Add new customer
- `PUT /api/v1/customers/:id` - Update customer info
- `POST /api/v1/customers/:id/notes` - Append follow-up note

### Products & Inventory
- `GET /api/v1/products` - Product catalog with low-stock filter
- `GET /api/v1/products/:id` - Product specs & stock audit log
- `POST /api/v1/products` - Add product
- `PUT /api/v1/products/:id` - Edit product
- `POST /api/v1/products/:id/stock-movement` - Manual Stock IN/OUT adjustment

### Sales Challans
- `GET /api/v1/sales-challans` - List sales challans with filters
- `GET /api/v1/sales-challans/:id` - Challan details & printable slip
- `POST /api/v1/sales-challans` - Create draft sales challan
- `PUT /api/v1/sales-challans/:id` - Update draft sales challan
- `POST /api/v1/sales-challans/:id/confirm` - Confirm challan (Triggers Stock OUT)
- `POST /api/v1/sales-challans/:id/cancel` - Cancel sales challan

---

## 📬 Postman Collection

Import files located in `/postman`:
- `postman/mini_erp_crm.postman_collection.json`
- `postman/mini_erp_crm.postman_environment.json`

---

## 🌐 Deployment Instructions

- **Frontend**: Deploy `frontend/` to **Vercel** / **Netlify** / **Render Static Site**. Set `VITE_API_BASE_URL` to backend live URL.
- **Backend**: Deploy `backend/` to **Render** / **Railway** / **Fly.io**. Run `npx prisma migrate deploy` on startup.
- **Database**: Provision PostgreSQL on **Supabase** / **Neon**.
