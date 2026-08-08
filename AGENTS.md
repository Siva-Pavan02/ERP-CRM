# AGENTS.md - Mini ERP + CRM Operations Portal

## Project Overview
- **Project**: Mini ERP + CRM Operations Portal
- **Tech Stack**: React + TypeScript + Vite (frontend), Node.js + TypeScript + Express.js (backend), PostgreSQL, Prisma ORM, JWT, bcrypt, Zod, REST API

## Architecture
Modular backend: `Route → Middleware → Controller → Service → Prisma → PostgreSQL`

## Core Rules

### TypeScript & Code Quality
1. Use TypeScript strict mode
2. Do not use `any` unless absolutely necessary
3. Validate external input using Zod

### Architecture & Logic Separation
4. Never put business logic directly inside routes
5. Keep controllers thin
6. Put business logic inside services
7. Use centralized error handling

### API & Error Handling
8. Use appropriate HTTP status codes
9. Never expose passwords or password hashes through APIs

### Security & Secrets
10. Store secrets only in environment variables
11. Never commit `.env`
12. Maintain `.env.example`

### Database & Prisma
13. Use Prisma migrations
14. Use database transactions for multi-step stock/challan operations
15. Never allow stock to become negative

### Challan/Stock Specific
16. Confirmed challans must generate stock OUT movements
17. Challan items must store product snapshot information
18. Do not silently change the database schema without explaining why

### Workflow & Process
19. Do not add unnecessary dependencies
20. Do not implement bonus features until mandatory features are working
21. Write tests for important business logic
22. Keep API responses consistent
23. Do not modify unrelated files
24. After every feature, run relevant tests and type checking
25. Explain significant architectural decisions before implementing them

## Development Principle
**Implement one module at a time.** Do not build the entire application in one operation.

## Commands (TBD - add once package.json exists)
- `dev` - Start development server
- `build` - Build for production
- `test` - Run tests
- `lint` - Run linter
- `typecheck` - Run TypeScript type checking
- `prisma:migrate` - Run Prisma migrations
- `prisma:generate` - Generate Prisma client