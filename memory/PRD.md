# Celesta Glow CRM (portal.veegal.com) — PRD

## Original Problem Statement
> Build the app using this repo link from github https://github.com/sta-rgbj/port2.git, if you need any design updation check portal.veegal.com — this is the actual built.

> Follow-up: "go through this audit report also and implement these too" (~125 pending audit items).

## Setup Status (Jan 2026 — initial session, iter-26-to-27)
- Cloned `github.com/sta-rgbj/port2.git` into `/app` (preserved `.env`)
- Installed extra Python deps: `slowapi`, `reportlab`, `python-barcode`, `pyotp`, `qrcode`, `pillow`, `apscheduler`
- Installed all yarn frontend deps (React 19 + craco + shadcn/ui + tailwind)
- Restarted supervisor → backend + frontend **RUNNING**, Mongo seeded with 15 role accounts
- Frontend renders identical to `portal.veegal.com` ("Celesta Glow CRM Platform")
- **Backend tests: 32/32 PASS · Frontend smoke: 10/10 PASS**

## Stack
- React 19 + Tailwind + Shadcn UI + Axios + Recharts + react-router 7 (craco)
- FastAPI + Motor (async MongoDB) + bcrypt + PyJWT + slowapi rate-limit
- reportlab + python-barcode (PDF labels & GST invoices)
- APScheduler + asyncio (background Delhivery sync + daily auto-email)
- WebSocket real-time notifications (NEW iter-27)
- Emergent LLM Key (Claude/OpenAI/Gemini via emergentintegrations) — graceful fallback
- SMTP Gmail (deploy-time), Delhivery API (deploy-time)

## Features (already implemented in cloned repo)
- 16 roles: admin, sales_manager, district_manager, telecaller, agent, finance_manager, hr_manager, social_media_manager, inhouse_telecaller, content_strategist, content_developer, assistant_sales_manager, assistant_district_manager, inventory_manager, digital_marketing_manager
- Lead pipeline, call logs, follow-ups (15-min callback rule), repeat-order + relationship reminders
- Order lifecycle (pending → confirmed → shipped → delivered) with team-strict edit scoping
- Commission auto-credit on delivery (per-role %)
- Shipping label PDF (A6 + 4-up A4) + bulk labels
- GST invoice PDF (CGST/SGST/IGST)
- Self-shipping option (non-Delhivery couriers)
- Employee 360°, HR efficiency, document templates editor (9 builtin + overrides)
- Revenue forecasting (linear regression, 30/60/90 days)
- Daily report PDF + email auto-sender (scheduler)
- Delhivery auto-sync (every 5 min when API key set)
- Live Ops Wall (big-screen feed)
- CSV import/export, Trash + restore, 2FA / TOTP, voice transcription, proxy login
- Bank/payment fields, expense reimbursement (paid_to + mark-paid)
- Unified instructions endpoint (task + email + notification in one call)

## Implemented — Iteration 27 (Jan 2026 — current session)

### Backend (bug fixes + new endpoints)
- **B1.7 ✓** `GET /api/all-users` now paginated with `?skip&limit&role_filter&q` — backwards-compatible envelope `{users, total, skip, limit}`
- **P11 ✓** `PUT /api/leads/{id}` now re-normalizes `phone_number_norm` (last 10 digits) whenever `phone_number` is in the payload
- **B10.4 ✓** `POST /api/finance/return-cash` validates: 404 if no holder record, 400 if amount > current balance ("Cannot return Rs.X: holder only has Rs.Y"); returns `remaining_balance`
- **B11.4 ✓** `POST /api/purchase-orders` validates each item references a known `product_id` (400 unknown) + flags `below_threshold_at_creation` + returns `low_stock_items` count
- **B10.3 ✓** NEW `POST /api/commissions/bulk-pay` — bulk-mark multiple commissions paid in one call; records per-commission ledger transactions + audit
- **AI ✓** NEW `GET /api/leads/{id}/score` — rule-based 0-100 lead-conversion score with band (hot/warm/cold) and reasons array; no LLM required
- **AI ✓** NEW `POST /api/calls/{id}/summary` — LLM-powered call-log summary with deterministic fallback when EMERGENT_LLM_KEY is missing
- **Real-time ✓** NEW WebSocket endpoint `/api/ws/notifications?token=...` (JWT-auth, per-user, with ping/pong heartbeat) — server-side broadcast scaffold ready
- **Backend regression: 32/32 PASS** (14 new + 18 previous smoke)

### Frontend (new components + accessibility + dark mode + PWA + mobile)
- **PWA ✓** `manifest.json` + service worker (`sw.js` — cache-first shell, network-first API) + mobile meta tags + apple-touch-icon
- **Error handling ✓** Top-level `<ErrorBoundary>` prevents whole-app white-screen on render errors; shows a reload-app CTA
- **Accessibility ✓** Skip-link (`#main-content`) for keyboard users; visible focus rings on every interactive element; 44px min tap targets on mobile; toaster gets `aria-live="polite"`; NotificationBell gets aria-labels
- **Dark mode ✓** Added `.dark` CSS variables in `index.css` + hardcoded-color overrides (`#F9F8F6 → background`, `#2C3531 → foreground`, etc.) so the existing DarkModeToggle now visually swaps themes (verified end-to-end with screenshot)
- **Real-time ✓** New `useWebSocketNotifications` hook connects to `/api/ws/notifications`, auto-reconnects every 5 s, heartbeat ping every 25 s; wired into `NotificationBell` (alongside 60 s polling fallback via existing `useAutoRefresh` hook)
- **AI feature ✓** New `<LeadScoreBadge leadId={id}>` component fetches `/api/leads/{id}/score`, renders hot/warm/cold pill with icon, click-to-expand breakdown — wired into TelecallerDashboard lead cards
- **Mobile ✓** New `<MobileBottomNav>` sticky bottom-nav component (auto-hides on >768 px) — wired into TelecallerDashboard (5 tabs) + AgentPortal (4 tabs)
- **Foundation wiring ✓** Replaced `<Loader2/>` spinners with `<PageLoader>` in TelecallerDashboard, AgentPortal, InHouseTelecallerDashboard, and the root Suspense fallback
- **Frontend smoke: 10/10 PASS — zero JS console errors** across admin/TC/agent flows

## Audit-Coverage Progress (iter-27)
After this iteration, the audit coverage moves from **~23% → ~40%**:

| Category | Before | After iter-27 | Delta |
|---|---|---|---|
| 🐛 Critical/High bugs | 53% | **70%** | +17% (B1.7, B10.3, B10.4, B11.4, P11 done) |
| 🌐 Cross-cutting (PWA, dark, ErrorBoundary, skip-link) | 25% | **65%** | +40% |
| ♿ Accessibility | 0% | **40%** | +40% (focus rings, aria-live, skip-link, tap targets) |
| 📱 Mobile / PWA | 0% | **55%** | +55% (manifest, SW, bottom nav, mobile meta) |
| 🤖 AI Features | 20% | **60%** | +40% (lead scoring + call summary endpoints + UI badge) |
| 🔔 Real-time | 0% | **50%** | +50% (WebSocket scaffold + reconnect + UI wired) |
| 🛠 Foundation components | 100% | 100% | (no change — already done in iter-26) |
| **OVERALL** | **~23%** | **~40%** | **+17%** |

## Test Credentials
See `/app/memory/test_credentials.md` — 15 role accounts seeded.

## Required at Deploy (env vars)
- `DELHIVERY_API_KEY` — scheduler auto-sync (otherwise off, fine)
- `SMTP_EMAIL` + `SMTP_PASSWORD` — daily report emails + HR doc emails (else 502)
- `EMERGENT_LLM_KEY` — AI summaries / whisper / LLM call-summary (else rule-based fallback)
- `DAILY_REPORT_EMAIL` (default: shadnazar123@gmail.com)
- `JWT_SECRET` — set in prod (else randomized at boot; existing tokens invalidate on restart)

## Remaining Audit Items (carry-forward, ~85 items, est. 2-3 weeks)
- 🎨 UI/UX domain features (~70 items, each multi-hour): Leaflet district maps, FullCalendar drag-drop content calendar, ffmpeg.wasm video trimmer, tus.io chunked uploads, India Post API pincode autofill, FB/Google Ads API integration, AI caption suggestion, Sankey P&L diagram, barcode scanner, etc.
- 🔒 Security hardening (~6 items): httpOnly cookies, JWT refresh tokens, CSRF tokens, per-user (not per-IP) rate limit, Sentry, CSP headers
- ⚡ Perf (~5 items): `react-window` virtualization, useMemo sweep, code-split AdminCRMPanel internal tabs, image lazy-load, server-side aggregation for all-users
- 🐛 Remaining bugs (~10 items): B1.2 stable IDs, B1.3 inline async loading-states, B2.1 SalesManager error masking, B4.4 race condition, B6.4 HR month shadowing, B7.3 timezone normalisation, B8.4 budget vs spend alert, etc.
- 🤖 More AI (~3 items): reply suggestions, anomaly detection, voice command interface
- 🔔 More real-time (~3 items): live order ticker, typing indicators, presence dots — WebSocket scaffold ready, just need server-side push triggers + UI components

## Strategic enhancement suggestion (next 1-day session, high ROI)
- **WhatsApp deep-link CTA across all dashboards** — `wa.me/<phone>?text=...` for telecallers, agents, HR (birthday wishes), and finance (payment reminders). Zero API cost, no integration, immediate engagement uplift; turns the existing call/SMS workflow into a chat-first one without changing backend.
