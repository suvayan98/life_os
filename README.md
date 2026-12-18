# LifeOS — AI-Powered Personal Operating System

> Everything in your life, intelligently organized.

A modern, minimalist SaaS monorepo featuring a **Next.js App Router** frontend and a **FastAPI + SQLAlchemy** backend.

## Included Modules

- **Landing Page (`/`)**: Hero + product preview, unified OS overview, LifeAI, SnapPlan & Smart Inbox, finances & habits, security, pricing, FAQ, footer.
- **Auth (`/login`, `/signup`)**: Sign in / register with demo workspace access and Google OAuth entry point.
- **Overview Dashboard (`/dashboard`)**: Time-aware greeting, LifeAI contextual suggestion, productivity/habit/spending KPIs, interactive tasks, upcoming events, reminders, and recent activity.
- **LifeAI Assistant (`/assistant`)**: Conversational chat UI with suggested prompts, attachments, clear history, and context-grounded responses.
- **SnapPlan (`/snapplan`)**: Drag-and-drop screenshot upload, preview, extraction progress, missing/uncertain field flags, conflict detection, and approve/reject flow (never invents missing dates/times).
- **Smart Inbox (`/inbox`)**: Gmail OAuth 2.0 connection UI, manual vs automatic review modes, sync action, and extracted email event review queue.
- **Smart Planner (`/planner`)**: Day, week (drag-and-drop task rescheduling), and month calendar views, task & event creation modals, priorities, categories, recurrence.
- **Money Manager (`/money`)**: Balance, income, expenses, savings rate, budget utilization, Recharts cashflow bar & category donut charts, monthly budgets, savings goals, and transaction ledger.
- **Habits & Goals (`/habits`)**: 14-day completion calendar grid, streaks, weekly consistency, and annual goals with progress updates.
- **Documents (`/documents`)**: Folder/tag filters, search, file upload validation, AI summary preview modal, and expiry indicators.
- **Notes & Knowledge (`/notes`)**: Markdown editor/preview toggle, pin/delete, search, tags, and linked notes.
- **Insights (`/insights`)**: Productivity trends, savings rate, workload summary, and strictly data-backed observations.
- **Settings (`/settings`)**: Profile, currency, light/dark/system theme, connected accounts, notification toggles, AI training consent toggle, JSON data export, and reset demo data.

## Quick Start

### Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000`. All workspace interactions work immediately with realistic seed data persisted in `localStorage`.

### Backend (FastAPI)
```bash
cd backend
cp .env.example .env
pip install -r requirements.txt
uvicorn app.main:app --reload
```
API docs available at `http://localhost:8000/docs`.

### Full Stack with PostgreSQL (pgvector) & Redis
```bash
docker compose up --build
```

## Documentation
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md)
- [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md)
