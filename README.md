# Mini ERP + CRM Operations Portal

Full-stack enterprise Mini ERP and Customer Relationship Management (CRM) portal built for wholesale and distribution businesses.

---

## 🌟 Tech Stack

- **Backend**: Node.js, Express.js, TypeScript (Strict Mode), PostgreSQL, Prisma ORM, JWT Authentication, Zod Validation, bcryptjs
- **Frontend**: React 18, TypeScript, Vite, React Router v6, Lucide Icons, Vanilla CSS (Glassmorphism & Harmonious Dark Theme)
- **Monorepo Architecture**: Clean separation between `backend/`, `frontend/`, and `postman/`

---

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
