# Celesta Glow CRM (portal.veegal.com) — PRD

## Original Problem Statement
> Build the app using this repo link from github https://github.com/sta-rgbj/port2.git, if you need any design updation check portal.veegal.com — this is the actual built.

## Setup Status (Jan 2026 — initial session)
- Cloned `https://github.com/sta-rgbj/port2.git` into `/app` (preserved `.env` files)
- Installed extra Python deps: `slowapi`, `reportlab`, `python-barcode`, `pyotp`, `qrcode`, `pillow`, `apscheduler`
- Installed all yarn frontend deps (React 19 + craco + shadcn/ui + tailwind)
- Restarted supervisor → backend + frontend **RUNNING**
- Verified `GET /api/` → 200, `POST /api/auth/login` (admin@celestaglow.com / admin123) → returns valid JWT + role=admin
- Login page renders identical to `portal.veegal.com` (Celesta Glow brand, dark-green CTA, "CRM Platform" tagline)
- Mongo seeded with 15 role accounts (see `test_credentials.md`)

## Stack
- React 19 + Tailwind + Shadcn UI + Axios + Recharts + react-router 7 (craco)
- FastAPI + Motor (async MongoDB) + bcrypt + PyJWT + slowapi rate-limit
- reportlab + python-barcode (PDF labels & GST invoices)
- APScheduler + asyncio (background Delhivery sync + daily auto-email)
- Emergent LLM Key (Claude/OpenAI/Gemini via emergentintegrations) — **not configured** (graceful fallback)
- SMTP Gmail (user-provided at deploy), Delhivery API (user-provided at deploy)

## Features (already implemented in cloned repo)
- 16 roles: admin, sales_manager, district_manager, telecaller, agent, finance_manager, hr_manager, social_media_manager, inhouse_telecaller, content_strategist, content_developer, assistant_sales_manager, assistant_district_manager, inventory_manager, digital_marketing_manager
- Lead pipeline, call logs, follow-ups (15-min callback rule), repeat-order + relationship reminders
- Order lifecycle (pending → confirmed → shipped → delivered) with team-strict edit scoping
- Commission auto-credit on delivery (per-role %)
- Shipping label PDF (A6 + 4-up A4) + bulk labels
- GST invoice PDF (CGST/SGST/IGST)
- Self-shipping option (non-Delhivery couriers)
- Employee 360° (KPIs, attendance heatmap, leaves, advances, payroll, AI summary)
- HR efficiency module, document templates editor (9 builtin keys + overrides)
- Revenue forecasting (linear regression, 30/60/90 days)
- Daily report PDF + email auto-sender (scheduler)
- Delhivery auto-sync (every 5 min when API key set)
- Live Ops Wall (big-screen feed)
- CSV import/export (leads, orders, commissions)
- Trash + restore for leads
- 2FA / TOTP for admin / finance / hr
- Voice transcription endpoint (whisper-1 via Emergent LLM key)
- Proxy login / impersonation with audit log
- Bank/payment fields on user creation; expense reimbursement (paid_to + mark-paid)
- Unified instructions endpoint (task + email + notification in one call)

## Test Credentials
See `/app/memory/test_credentials.md` — 15 role accounts seeded.

## Required at Deploy (env vars)
- `DELHIVERY_API_KEY` — auto-sync (otherwise scheduler runs in "Delhivery=OFF" mode)
- `SMTP_EMAIL` + `SMTP_PASSWORD` — daily email reports + HR document mails
- `EMERGENT_LLM_KEY` — AI summaries + voice transcription
- `DAILY_REPORT_EMAIL` (default: shadnazar123@gmail.com)

## Backlog / Roadmap (from previous PRD)
- P1 Split `upgrades.py` (1100+ lines) into smaller modules
- P1 Migrate scheduler from custom asyncio loop to APScheduler cron
- P2 N+1 query optimisation in `/api/hr/efficiency` + `/api/admin/employees`
- P2 Sankey funnel chart in Employee 360°
- P2 AdminCRMPanel split into lazy-loaded tab chunks
- P2 WebSocket layer to replace 60s notification polling
- P3 PWA + offline-first for AgentPortal
- P3 Dark mode toggle wiring (next-themes already installed)
- P3 Drag-drop content calendar
- P3 Chunked video upload for ContentDeveloper
- P3 Standardize pagination shape across endpoints
- P3 WYSIWYG rich-text editor in HR document templates
- P3 Bulk-action toolbars across list views
- P3 Accessibility sweep (aria-labels, focus trap, color-blind icons)

## What's Implemented & Verified This Session
- **2026-01 (current session)**: Full repo cloned + dependencies installed + services started. Admin login verified end-to-end. Frontend renders the production "Celesta Glow CRM Platform" login page identical to portal.veegal.com.
