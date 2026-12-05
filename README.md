# Arav Interiors — Full-Stack Project

React frontend + FastAPI backend + PostgreSQL database.

---

## Project Structure

```
arav-interiors-fullstack/
├── backend/          ← Python FastAPI CMS API
└── frontend/         ← React viewer + admin panel
```

---

## Quick Start

### 1 — PostgreSQL

Create the database and run the schema:

```bash
psql -U postgres -c "CREATE DATABASE arav_interiors;"
psql -U postgres -d arav_interiors -f backend/schema.sql
```

### 2 — Backend (FastAPI)

```bash
cd backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env              # then edit DATABASE_URL, SECRET_KEY, ADMIN_EMAIL, ADMIN_PASSWORD

python seed.py                    # seeds default data + admin user
uvicorn main:app --reload --port 8000
```

API docs at → http://localhost:8000/docs

### 3 — Frontend (React + Vite)

```bash
cd frontend
npm install
cp .env.example .env              # set VITE_API_URL=http://localhost:8000
npm run dev
```

Viewer site → http://localhost:5173  
Admin panel → http://localhost:5173/admin  
Login page  → http://localhost:5173/login  

---

## Admin Credentials

Set in `backend/.env` before running `seed.py`:

```
ADMIN_EMAIL=admin@aravinteriors.com
ADMIN_PASSWORD=Admin@1234
```

**Change these before going to production.**

---

## Admin Panel Features

| Page | Path | What you can do |
|---|---|---|
| Dashboard | `/admin` | Overview stats, quick links |
| Projects | `/admin/projects` | Add / edit / delete portfolio entries, upload photos |
| Rooms | `/admin/rooms` | Update room photos, descriptions, tags |
| Testimonials | `/admin/testimonials` | Add / edit / delete client stories |
| Content | `/admin/content` | Edit process steps (title, description, bullets) + FAQ |
| Settings | `/admin/settings` | Phone, WhatsApp, email, address, social links, hero stats, about story |

---

## API Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/login` | No | Get JWT token |
| GET | `/api/auth/me` | Yes | Current user |
| GET | `/api/projects/` | No | List projects |
| POST | `/api/projects/` | Yes | Create project |
| PUT | `/api/projects/{id}` | Yes | Update project |
| DELETE | `/api/projects/{id}` | Yes | Delete project |
| POST | `/api/projects/{id}/image` | Yes | Upload project photo |
| GET | `/api/rooms/` | No | List rooms |
| PUT | `/api/rooms/{slug}` | Yes | Update room |
| POST | `/api/rooms/{slug}/image` | Yes | Upload room photo |
| GET | `/api/testimonials/` | No | List testimonials |
| POST/PUT/DELETE | `/api/testimonials/…` | Yes | Manage testimonials |
| GET | `/api/content/process` | No | List process steps |
| PUT | `/api/content/process/{id}` | Yes | Update step |
| GET/POST/PUT/DELETE | `/api/content/faq/…` | Mixed | Manage FAQs |
| GET | `/api/settings/` | No | Get all settings |
| PUT | `/api/settings/` | Yes | Update settings |
| GET | `/api/stats` | Yes | Dashboard counts |

---

## Production Deployment

### Backend (e.g. Railway, Render, EC2)

```bash
uvicorn main:app --host 0.0.0.0 --port 8000
```

Set env vars: `DATABASE_URL`, `SECRET_KEY`, `ALLOWED_ORIGINS` (your frontend domain).

### Frontend (Netlify / Vercel)

```bash
npm run build        # outputs /dist
```

Add `_redirects` file (Netlify) in `public/`:
```
/*  /index.html  200
```

Or `vercel.json`:
```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/" }] }
```

Set env var: `VITE_API_URL=https://your-api-domain.com`

---

Built for Arav Interiors, Bangalore.
