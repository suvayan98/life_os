# LifeOS — System Architecture

> Everything in your life, intelligently organized.

## Overview

LifeOS is a modular, multi-tenant personal operating system combining task & calendar management, email/screenshot-to-calendar extraction, personal finance, habit tracking, document & knowledge storage, and a context-aware AI assistant.

```
┌─────────────────────────────────────────────────────────────────┐
│                    Next.js App Router (Vercel)                  │
│  Landing • Auth • Dashboard • Planner • Money • Habits • AI     │
│  SnapPlan • Smart Inbox • Documents • Notes • Insights • Set.   │
└───────────────────────────────┬─────────────────────────────────┘
                                │ HTTPS / JSON / SSE (REST API)
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    FastAPI Backend (Render)                      │
│  Auth (JWT/OAuth2) • Rate Limit • RBAC/Isolation • Audit Log    │
│  Tasks/Events • Money • Habits • Docs • Notes • AI • SnapPlan   │
└───┬─────────────────────┬────────────────────┬──────────────────┘
    │                     │                    │
    ▼                     ▼                    ▼
┌─────────────┐   ┌──────────────┐   ┌───────────────────────┐
│ PostgreSQL  │   │ Redis/Celery │   │ S3-Compatible Storage │
│ + pgvector  │   │ Async Jobs   │   │ Signed URLs, Encrypted│
└─────────────┘   └──────┬───────┘   └───────────────────────┘
                         │
          ┌──────────────┴──────────────┐
          ▼                             ▼
┌───────────────────┐         ┌──────────────────┐
│ Gmail & Calendar  │         │ Gemini / OpenAI  │
│ Google OAuth 2.0  │         │ Vision + Chat AI │
└───────────────────┘         └──────────────────┘
```

## Monorepo Layout

```
life-os/
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DATABASE_SCHEMA.md
│   └── DESIGN_SYSTEM.md
├── backend/
│   ├── alembic/                  # Database migrations
│   ├── app/
│   │   ├── api/v1/               # Versioned FastAPI routers
│   │   ├── core/                 # Config, security, encryption, logging
│   │   ├── db/                   # SQLAlchemy engine, base, session, seed
│   │   ├── models/               # Relational ORM models (16+ tables)
│   │   ├── schemas/              # Pydantic v2 request/response schemas
│   │   ├── services/             # AI, SnapPlan OCR, Gmail/Calendar, S3
│   │   └── workers/              # Celery tasks (email sync, reminders)
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── app/                  # Next.js App Router pages & layouts
│   │   ├── components/
│   │   │   ├── ui/               # Minimalist design-system primitives
│   │   │   ├── layout/           # Sidebar, Topbar, CommandPalette
│   │   │   └── landing/          # Marketing landing page sections
│   │   ├── lib/                  # API client, store, types, seed data, utils
│   │   └── styles/
│   ├── package.json
│   └── next.config.mjs
└── docker-compose.yml
```

## Key Architectural Principles

1. **Strict Tenant Isolation**: Every private table carries `user_id` (UUID FK to `users.id`) and every query filters by the authenticated user's ID server-side.
2. **Encryption at Rest**: OAuth access/refresh tokens (`email_connections`) are encrypted with Fernet symmetric encryption using a server-side key before storage.
3. **Never Fabricate Data**:
   - SnapPlan flags missing/uncertain date/time fields explicitly and never invents values.
   - Insights are strictly computed from real user records.
4. **Human-in-the-Loop Automation**: Smart Inbox supports both `manual` (default) and `auto` approval modes; SnapPlan always requires explicit user confirmation before adding events.
5. **Graceful Local Demo Mode**: The frontend works seamlessly against the FastAPI backend when `NEXT_PUBLIC_API_URL` is running, and also provides a fully functional client-persisted local workspace so every button, chart, filter, form, and flow works immediately out of the box.
6. **Zero Secret Leakage**: API keys, OAuth client secrets, and encryption keys remain strictly on the backend.
