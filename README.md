Rating To Store 

Backend: Express + MySQL, Frontend: React + Vite. Roles: ADMIN, USER, OWNER. 

Quick Start

Requirements
- Node 18+
- MySQL 8+

Backend
1. Create `backend/.env` from the example. Set DB credentials and `JWT_SECRET`.
2. Install deps: `cd backend && npm i`.
3. Initialize DB: `npm run db:init`.
4. Start API: `npm run dev` (http://localhost:4000).

Endpoints
- POST /api/auth/register
- POST /api/auth/login
- GET /api/user/stores?q=
- GET /api/user/stores/:id
- POST /api/user/stores/:id/ratings
- GET /api/admin/stats (ADMIN)
- GET /api/admin/users (ADMIN)
- GET /api/admin/stores (ADMIN)
- POST /api/admin/stores (ADMIN)
- GET /api/owner/my-store (OWNER)

Frontend
1. `cd frontend && npm i`
2. `npm run dev` → http://localhost:5173 (proxy to backend on /api)

