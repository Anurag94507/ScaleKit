# Scalekit Studio — Digital Marketing Agency Platform

Next.js 15 application for **Scalekit**, an independent digital growth studio. It combines the public marketing site with an internal lead platform: CRM pipeline, chatbot conversations with lead capture, email notifications, knowledge base and an audit-logged admin panel.

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Database:** Supabase PostgreSQL (production) with a local SQLite fallback (`better-sqlite3`)
- **Email:** Resend (transactional email)
- **Assistant:** Google Gemini with model fallback chain + local studio fallback
- **Admin auth:** custom credential auth (scrypt password hashes, hashed server-side sessions, CSRF tokens, rate limiting, audit logs)

---

## Scalekit 3.0 — digital experience studio and demo platform

The frontend now includes the 3.0 experience layer and a seven-platform Live Experience Centre.

### What is included

- **Cinematic homepage** (`static-site/app/page.tsx`): R3F hero, GSAP scroll sections, adaptive navigation,
  selected work, capability accordion, AI & automation section, process loop, project cost estimator,
  six-step project planner, chatbot and footer.
- **Experience Centre** (`/demos/`): seven demo worlds with desktop and phone previews, feature lists and
  direct access. All interactions run locally; each visitor gets an isolated browser demo session.
- **MediNova** (`/demos/medinova/`): customer storefront, medicine search and filters, Rx labelling, cart,
  demo checkout, order tracking, Pharmacy OS dashboard, smart POS with GST and batch allocation, invoice
  with print/PDF, prescription review queue, batch-level inventory, suppliers, expenses, audit log and
  rules-based analytics (clearly labelled — no AI model is connected).
- **Aurevia** (`/demos/aurevia/`): university public site, four-step admission application with application ID,
  admin ERP with CSV exports, faculty attendance and marks desk, student portal (attendance, timetable,
  results, fees, library, hostel, placements, grounded campus assistant).
- **Five industry demos**: restaurant, gym, salon, real estate and e-commerce — each with its own art
  direction and working local interactions.
- **Planner and CRM**: the existing inquiry API, chatbot, admin dashboard, lead notes and CSV export are
  preserved. The new estimator attaches its scope to the same planner.

### Database migrations

The server-backed version of both flagship demos has a complete PostgreSQL schema:

| Migration | Contents |
| --- | --- |
| `supabase/migrations/20261226090000_demo_sessions.sql` | Demo sessions, seed provenance, rate events, session reset function, RLS |
| `supabase/migrations/20261226090100_pharmacy.sql` | 17 pharmacy tables, indexes, constraints, FEFO sale function, RLS |
| `supabase/migrations/20261226090200_university.sql` | 31 university tables, indexes, constraints, admission and mark functions, RLS |

Apply them with the Supabase SQL editor or CLI (in filename order), after the existing platform
migrations. All demo tables are keyed by `session_id`; the public API role never gets direct table access.

Seed a server demo session (requires `DATABASE_URL`):

```bash
npm run db:seed:demo -- --scope all --hours 8
```

The command prints an opaque session token once. Only its SHA-256 hash is stored. Keep the token in the
environment of the demo API, never in the repository. The static preview does not need this: it seeds the
same records in `components/demos/{pharmacy,university}/data.ts` and keeps them in browser storage.

### Demo access and reset

- Open `/demos/` and choose a platform, or go directly to `/demos/medinova/` and `/demos/aurevia/`.
- Use the role/view switcher in each flagship: storefront ↔ Pharmacy OS; University, Admissions, Student,
  Faculty and Admin ERP.
- **Reset demo** clears the browser session and starts from the seeded records.
- Tests to try:
  1. Add two medicines, check out, open Pharmacy OS, advance the order, open the invoice.
  2. Apply to Aurevia, open Admin ERP, admit the application, then open the Student portal.
  3. In Faculty, save attendance and a mark for Ishita Rao, then check the Student portal.

### Local commands

```bash
npm run dev                 # full-stack app on 127.0.0.1:3000
npm run typecheck           # TypeScript
npm run lint                # ESLint
npm run build               # production build
npm run build:preview       # static Cloudflare preview build into cloudflare-preview/
npm run db:seed:demo -- --scope all
```

### Deployment notes

- Preview build: `PREVIEW_SITE_URL=https://feat-scalekit-2-0-redesign.scalekit-v2-preview.pages.dev npm run build:preview`
- Deploy only when approved: `npx wrangler pages deploy cloudflare-preview --project-name scalekit-v2-preview`
- The static site needs no server for demos. `NEXT_PUBLIC_API_BASE_URL` points the planner and chatbot to the API.
- Custom domain: add it in Cloudflare Pages → Custom domains, then set `NEXT_PUBLIC_SITE_URL` and rebuild.
- Backups: use Supabase scheduled backups for PostgreSQL; `npm run db:backup` covers the SQLite fallback.
- Full feature checklist, test results and remaining limitations: `SCALEKIT_3.0.md`.

---

## 1. Local development

Requirements: Node.js 20.9 or newer, npm.

```bash
npm install
cp .env.example .env          # then fill in the values described below
npm run dev                   # http://127.0.0.1:3000
```

Useful commands:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start local dev server on `127.0.0.1:3000` |
| `npm run build` | Production build |
| `npm run start` | Serve the production build on the platform `PORT`/`HOST` |
| `npm run start:local` | Serve the production build on `127.0.0.1:3000` |
| `npm run build:static` | Build the Cloudflare Pages static site into `cloudflare-deploy/` and a ZIP |
| `npm run db:backup` | Copy SQLite to `data/backups/` with a checksum and row counts |
| `npm run typecheck` | TypeScript check without emitting |
| `npm run lint` | ESLint (flat config) |
| `npm run db:verify` | SQLite → PostgreSQL migration verification using in-memory PGlite (no Supabase needed) |
| `npm run db:migrate` | Real SQLite → PostgreSQL migration (requires `DATABASE_URL`) |
| `npm run admin:create` | Create an admin account |
| `npm run admin:reset-password` | Reset an admin password from the server |
| `npm run admin:list` | List admin accounts |
| `npm run test:e2e` | End-to-end API/security test suite against a running server |

**Database selection:** if `DATABASE_URL` is set, the app uses PostgreSQL (`pg` pool). If it is empty, the app uses SQLite at `DATABASE_PATH` (default `./data/scalekit.db`). The SQLite fallback is kept until the PostgreSQL migration has been verified in your environment.

---

## 2. Environment variables

Copy `.env.example` to `.env`. Never commit `.env` or real keys. All secrets are server-side only; none are exposed to the browser.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Public site URL used for metadata and links |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Recommended | Public contact email; also fallback owner notification recipient |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Optional | Digits with country code; empty hides the WhatsApp link |
| `DATABASE_URL` | Production | PostgreSQL/Supabase connection string. Empty → SQLite fallback |
| `DATABASE_PATH` | Optional | SQLite file path (default `./data/scalekit.db`) |
| `DATABASE_POOL_MAX` | Optional | PostgreSQL pool size (default `8`) |
| `RATE_LIMIT_SALT` | Recommended | Long random value that salts hashed IPs used in rate limits and audit logs |
| `GEMINI_API_KEY` | For real AI | Google AI Studio API key |
| `GEMINI_MODEL` | Optional | Primary Gemini model (current working value: `gemini-3.5-flash-lite`) |
| `GEMINI_FALLBACK_MODELS` | Optional | Comma-separated fallback models tried in order |
| `LLM_BASE_URL` | Optional | OpenAI-compatible base URL used only if Gemini fails |
| `LLM_API_KEY` / `ARK_API_KEY` | Optional | Key for the OpenAI-compatible provider |
| `LLM_MODEL` | Optional | Model or deployed endpoint ID for the compatible provider |
| `RESEND_API_KEY` | For email | Resend API key (server only) |
| `EMAIL_FROM` | For email | Verified sender, e.g. `Scalekit <hello@your-domain.com>` |
| `OWNER_EMAIL` | For email | Internal recipient for new enquiry / qualified lead alerts |

Email is considered configured only when **all three** of `RESEND_API_KEY`, `EMAIL_FROM` and `OWNER_EMAIL` are set. Admin credentials are **not** environment variables; admin users live in the `profiles` table (see section 4).

---

## 3. Supabase PostgreSQL setup

1. Create a project at [supabase.com](https://supabase.com).
2. Open **Project Settings → Database → Connection string** and copy a PostgreSQL URI:
   - For serverless/edge deployments use the **Transaction pooler** (port `6543`).
   - For long-running servers use the **Session pooler** (port `5432`).
   - Add `?sslmode=require` if it is not already in the URI.
3. Put the URI in `.env` as `DATABASE_URL=...`.
4. Validate the migration first without touching Supabase:
   ```bash
   npm run db:verify
   ```
   This backs up SQLite, applies the SQL migrations to an in-memory PostgreSQL (PGlite), copies all rows in one transaction, maps legacy lead statuses, migrates legacy notes, and verifies counts, representative records, constraints and RLS. It exits non-zero on any failure.
5. Run the real migration:
   ```bash
   npm run db:migrate -- --dry-run   # full copy + verification, rolled back at the end
   npm run db:migrate               # commit to PostgreSQL
   ```
   The script (`scripts/migrate-sqlite-to-pg.mjs`):
   - creates a consistent SQLite backup in `data/backups/` with a SHA-256 checksum before anything runs;
   - applies every file in `supabase/migrations/` that is not yet recorded in `schema_migrations`;
   - copies all 17 legacy tables plus new tables inside **one transaction**, preserving IDs, reference IDs, timestamps, JSON fields and relationships, then resets sequences;
   - maps legacy statuses (`proposal` → `proposal_sent`, `won` → `converted`, `lost` → `closed`), backfills lead contact fields from inquiries, copies legacy `leads.notes` into timestamped `lead_notes`, and builds RAG chunks for knowledge documents;
   - verifies row counts by ID, a representative inquiry/lead/message (UTF-8 + timestamps), CHECK/UNIQUE constraint rejection and RLS on all tables;
   - writes a JSON report to `data/backups/migration-report-*.json`.
6. Restart the app with `DATABASE_URL` set and check `GET /api/health` — `databaseEngine` should be `postgres`.
7. Switch admin accounts: after migration, create an owner in PostgreSQL with `npm run admin:create` (it uses `DATABASE_URL` when set).
8. Keep `data/scalekit.db` and `data/backups/` until the PostgreSQL deployment has been checked in production.

### Migrations

SQL files live in `supabase/migrations/`:

- `20261223100000_platform_schema.sql` — tables, foreign keys, unique constraints, CHECK constraints, indexes, triggers.
- `20261223100001_rls.sql` — enables Row Level Security on all tables with default-deny policies; no `anon`/`authenticated` access. The app connects with the PostgreSQL owner role from `DATABASE_URL` (server-side only). A guarded optional `service_role` policy block is included.
- `20261223100002_seed.sql` — reference data (services, portfolio entries, app settings).

The migration script records applied files in `schema_migrations`. You can also apply them with the Supabase CLI (`supabase db push`) if you prefer.

### Tables

`inquiries`, `leads`, `lead_notes`, `lead_status_history`, `chat_sessions`, `chat_messages`, `profiles`, `admin_sessions`, `password_reset_tokens`, `services`, `clients`, `projects`, `portfolio_projects`, `consultations`, `knowledge_documents`, `knowledge_chunks`, `notifications`, `notification_deliveries`, `audit_logs`, `llm_diagnostics`, `app_settings`, `rate_events`, `schema_migrations`.

---

## 4. Admin account setup and authentication

Admin accounts are stored in `profiles` with scrypt password hashes (`scrypt$N$r$p$salt$hash`). There are **no hardcoded or environment-based credentials**.

```bash
# First owner account (12+ chars, 3 of: lower, upper, digit, symbol)
npm run admin:create -- --email owner@your-domain.com --password "Your-Long-Passphrase-2026!" --name "Studio Owner" --role owner

# Add an admin (full access) or staff (read-only except own password)
npm run admin:create -- --email team@your-domain.com --password "Another-Long-Passphrase-9" --name "Team Member" --role admin
npm run admin:create -- --email support@your-domain.com --password "ReadOnly-Passphrase-77" --name "Support" --role staff

# Reset a password from the server
npm run admin:reset-password -- --email owner@your-domain.com --password "New-Long-Passphrase-2026!"

# List accounts
npm run admin:list
```

Security model:

- Dedicated `/admin/login` page; `/admin/**` pages and `/api/admin/**` routes require a valid session.
- Server-side RBAC: `owner` and `admin` can mutate; `staff` is read-only (may change only their own password).
- Sessions: 8-hour expiry, token stored as a SHA-256 hash in `admin_sessions`, cookie `scalekit_admin_session` is `HttpOnly`, `SameSite=Strict`, `Secure` in production, `Path=/`.
- CSRF: every mutation requires the session's `x-csrf-token` header; mutations and login/logout also reject cross-origin `Origin` headers. Mutating APIs require `Content-Type: application/json`.
- Login rate limiting: 20 failed attempts per IP and 8 per account per 15 minutes (HTTP 429 with `Retry-After`). Chat, inquiry, consultation and reset endpoints are also rate limited.
- Password reset: `/admin/forgot-password` → single-use, hashed token valid for 30 minutes. When email is configured the link is emailed; otherwise the server log states that no email was sent and you use `npm run admin:reset-password`. Completing a reset invalidates all existing sessions.
- Important admin actions (login, failed login, logout, password reset, lead update, customer deletion, resource changes, settings changes) are written to `audit_logs`.
- If a login succeeds, the per-account failure counter is cleared.

---

## 5. Admin CRM dashboard

Sidebar modules at `/admin`:

- **Overview** — live database counts: enquiries, leads by status, follow-ups due, chat sessions, handoffs, clients/projects, recent enquiries/leads. No estimated or fabricated numbers.
- **Customer enquiries** — search, status/service/source/date filters, sorting, pagination, CSV export, detail view with linked lead, private notes, status history, email delivery statuses, WhatsApp/email buttons, and the privacy deletion workflow.
- **Leads pipeline** — six statuses: New, Contacted, Qualified, Proposal Sent, Converted, Closed. Counts per status, source and follow-up filters, sorting, pagination, CSV export. Lead detail supports status changes with history, timestamped private notes, follow-up date + note, assignee, and email/WhatsApp buttons.
- **Chatbot conversations** — inbox with search/status filter, full message transcript, engine/provider/model metadata, lead link, status changes (open, handoff, qualified, closed) and delete.
- **Clients**, **Projects** — full CRUD, search, filters, sorting, pagination, CSV.
- **Consultations** — list from the public consultation endpoint, search, status updates (pending, confirmed, completed, cancelled), CSV.
- **Notifications** — internal notification centre with delivery status per channel, retry delivery, mark read, clear read.
- **Portfolio management** — CRUD for portfolio entries (concept flag, publish toggle, ordering, slug generation).
- **Chatbot knowledge base** — editable documents; creating/updating a document rebuilds its retrieval chunks.
- **Services** — CRUD for service definitions.
- **Settings** — email/Gemini/database configuration status (no secrets), Gemini connection test, retention cleanup, admin list, audit log, LLM diagnostics.

Statuses and other enum values are validated in the API layer **and** by database CHECK constraints (PostgreSQL) / application validation (SQLite). CSV exports are formula-injection safe and UTF-8 with BOM.

---

## 6. Email notifications (Resend)

1. Create a [Resend](https://resend.com) account and an API key.
2. Add your sending domain in Resend → **Domains → Add Domain**.
3. Add the DNS records Resend shows at your DNS provider:
   - `SPF` (TXT) and `DKIM` (TXT) records exactly as shown; if Resend gives a `MX`/return-path record, add it too.
   - Recommended: a `DMARC` TXT record on `_dmarc.your-domain.com` (e.g. `v=DMARC1; p=none; rua=mailto:dmarc@your-domain.com`) and tighten later.
4. Wait until Resend reports the domain as **Verified**.
5. Set server-only variables in `.env`:
   ```
   RESEND_API_KEY=re_...
   EMAIL_FROM=Scalekit <hello@your-domain.com>   # must be on the verified domain
   OWNER_EMAIL=owner@your-domain.com              # internal alerts
   ```
6. Restart the app. `GET /api/health` → `email.configured: true`.

Behaviour:

- New enquiry → owner notification email + customer acknowledgement with the reference ID (e.g. `SK-261223053118-37AC`).
- Qualified chatbot lead (consent given) → owner notification email.
- The enquiry/lead and pending notification rows are saved **before** any email attempt, inside one transaction.
- Each delivery is tracked in `notification_deliveries` with status `pending`, `sent` (with provider message ID), `failed` (with error) or `skipped` (not configured / no recipient). Each attempt is retried once; manual retry is available in **Notifications**.
- If email is not configured or fails, the enquiry is preserved and the dashboard shows the real status (`skipped`/`failed`) with the reason. A success message is never shown for an unsent email.

---

## 7. Gemini chatbot configuration

Set `GEMINI_API_KEY` from [Google AI Studio](https://aistudio.google.com/apikey). Default configuration:

```
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_FALLBACK_MODELS=gemini-3.5-flash,gemini-flash-lite-latest,gemini-3-flash-preview
```

Notes:

- The engine calls the Gemini REST API with the `x-goog-api-key` header, tries `GEMINI_MODEL` first and then each fallback model.
- If all Gemini models fail and an OpenAI-compatible provider is configured (`LLM_BASE_URL`, `LLM_API_KEY`/`ARK_API_KEY`, `LLM_MODEL`), it is tried once. Otherwise the reply comes from the local approved-knowledge engine.
- Responses carry an engine marker: `llm` = real provider reply (provider/model stored), `studio` = local fallback or safety guard. Persisted chat messages and Settings → Diagnostics show which engine replied, the provider status and a safe fallback reason. Prompts, messages and keys are never written to diagnostics.
- A recent audit found the configured `gemini-3-flash-preview` passed the key check but returned HTTP 429 (daily free-tier quota), while `gemini-2.0-flash` / `gemini-2.5-*` were no longer available. `gemini-3.5-flash-lite` returned HTTP 200 and was verified end-to-end.
- Use **Settings → Test Gemini connection** or `POST /api/admin/settings` with `{ "action": "test_gemini" }` to verify live connectivity after changing keys/models. It records the result in `llm_diagnostics`.

Chatbot capabilities:

- English, Hindi and Hinglish replies matching the visitor's language/script.
- Session-scoped context (last 8 messages, strictly filtered by session ID; no cross-session history).
- Retrieval from published knowledge documents (token-overlap ranking over `knowledge_chunks`).
- Requirement gathering (service, budget, timeline, contact) and human handoff (session marked `handoff`, admin notified).
- Consent-based lead capture: a lead is created only when the visitor shared an email/phone **and** used an explicit consent phrase; qualified when a service interest is known. One lead per chat session.
- Prompt-injection guard: instruction-override attempts and system-prompt/secret requests are refused locally without calling the provider.
- Input validation and rate limits (30 messages/minute per IP, 20/minute per session, 800-character message limit).

---

## 8. Security and privacy

- Parameterized SQL everywhere; table/column names come from fixed allow-lists.
- HTML is escaped by React; user text is cleaned of control characters and length-limited; CSV cells beginning with `= + - @` are neutralised.
- CSP, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`/`frame-ancestors`, `Permissions-Policy`, and `no-store` + `X-Robots-Tag: noindex` on `/admin` and API routes (`next.config.ts`).
- No database credentials or LLM keys in client bundles; env vars are read in server code only.
- Privacy notice at `/privacy` (linked from the contact form, footer and sitemap) covering data collected, purpose, processors, retention and deletion.
- **Retention:** `retention_days` in Settings/`app_settings` (default 365, minimum 30). **Settings → Run retention cleanup** (confirmation phrase `RUN CLEANUP`) deletes old enquiries and unused chat sessions and anonymises old chatbot leads that have no inquiry. Test with a backup first.
- **Customer deletion workflow:** open an enquiry in **Customer enquiries** → Delete customer data → type `DELETE`. This removes, in one transaction, the customer's inquiries, leads (matched by inquiry or email), notes/history via cascade, linked chatbot sessions and messages, and consultations, and writes an audit entry. To also clear old audit rows, note that `audit_logs` is append-only by design.

---

## 9. Testing

Run the static checks and production build:

```bash
npm run typecheck
npm run lint
npm run build
```

Migration integrity (no Supabase required):

```bash
npm run db:verify
```

End-to-end suite against a production or dev server:

```bash
# 1. Build and start the server on port 3002
npm run build
npx next start -p 3002 -H 127.0.0.1

# 2. Create a dummy admin in the same database
npm run admin:create -- --email e2e-admin@example.test --password "E2E-Owner-Pass-2026!x" --name "E2E Admin" --role owner

# 3. Optional: a second server with an invalid Gemini key verifies graceful fallback
GEMINI_API_KEY=invalid-e2e-key GEMINI_MODEL=gemini-3.5-flash-lite LLM_API_KEY= ARK_API_KEY= npx next start -p 3003 -H 127.0.0.1

# 4. Run the suite (dummy data only; removes what it creates)
E2E_BASE_URL=http://127.0.0.1:3002 \
E2E_FALLBACK_BASE_URL=http://127.0.0.1:3003 \
E2E_ADMIN_EMAIL=e2e-admin@example.test \
E2E_ADMIN_PASSWORD="E2E-Owner-Pass-2026!x" \
E2E_DB_PATH=data/scalekit.db \
npm run test:e2e
```

`E2E_DB_PATH` enables the password-reset completion test (it inserts a reset token directly into the local SQLite database, resets the password, checks session invalidation and restores the original password). Omit it for PostgreSQL runs. Delete the dummy admin after testing (`delete from profiles where email='e2e-admin@example.test'` via SQL or your DB console).

The suite covers: health, privacy page, invalid/valid enquiry, idempotent retry, duplicate prevention, admin page/API authorization, login + cookie flags, CSRF (missing/bad/cross-origin), UTF-8 persistence, delivery-status honesty, invalid lead status rejection, status history, notes/follow-up/assignee, CSV export, clients/projects/portfolio/knowledge/consultations CRUD + validation, real Gemini reply and stored provider metadata, Hindi + Hinglish replies, prompt-injection guard, consent-based qualified lead + notification, no-consent non-capture, human handoff, session isolation, chat inbox + validation, email retry honesty, forgot/reset password, login rate limiting, graceful fallback when provider credentials fail, customer-data deletion and logout invalidation.

---

## 10. Deployment

Two targets share this codebase: a static public site on Cloudflare Pages and the Node.js backend (API + admin CRM) on Render or a similar host. The full step-by-step guide, environment checklist and live test plan are in **[DEPLOYMENT.md](./DEPLOYMENT.md)**.

Short version:

1. Provision Supabase, run the migration and verify it locally (`npm run db:verify` then `npm run db:migrate` with `DATABASE_URL`).
2. Create the owner account against the production database: `DATABASE_URL=... npm run admin:create -- --email ... --role owner`.
3. Set environment variables in your host (e.g. Vercel → Project → Settings → Environment Variables):
   `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_WHATSAPP_NUMBER` (optional), `DATABASE_URL` (use the Supabase pooler URI; `DATABASE_POOL_MAX=1`–`3` on serverless), `RATE_LIMIT_SALT`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_FALLBACK_MODELS`, `RESEND_API_KEY`, `EMAIL_FROM`, `OWNER_EMAIL`.
4. Add your production domain in Resend and verify DNS before going live.
5. Deploy (`npm run build` must pass). Keep the SQLite file only as a local rollback source; do not ship `data/` to the server.
6. Post-deploy checks: `GET /api/health` shows `databaseEngine: "postgres"`, `assistant.geminiConfigured: true`, `email.configured: true`; sign in at `/admin/login`; send a test enquiry with your own email; run **Settings → Test Gemini connection**; confirm the owner email and acknowledgement arrive.
7. Build and deploy the public site: `NEXT_PUBLIC_API_BASE_URL="https://<backend>" SITE_URL="https://scalekit.pages.dev" npm run build:static`, then upload `cloudflare-deploy/` (or `scalekit-cloudflare.zip`) to Cloudflare Pages. Set the backend URL in `runtime-config.js` if you did not set it at build time.
8. Keep `/admin` on the backend origin. `PUBLIC_SITE_ORIGINS` (comma separated) is the CORS allow-list for the public API.

---

## 11. Backup and recovery

- **SQLite:** every `npm run db:migrate` / `db:verify` run creates `data/backups/scalekit-sqlite-<timestamp>.db` with a SHA-256 checksum. For a manual backup, copy `data/scalekit.db` (and `-wal`/`-shm` if present) while the app is stopped, or use `sqlite3 data/scalekit.db ".backup 'data/backups/manual.db'"`.
- **Supabase:** enable Point-in-Time Recovery (paid plans) or take scheduled backups in the Supabase dashboard. For a manual dump: `pg_dump "$DATABASE_URL" --format=custom --file=backup.dump` (use the direct/session connection).
- **Restore PostgreSQL:** `pg_restore --clean --if-exists --dbname="$DATABASE_URL" backup.dump` or restore from the Supabase dashboard backup/PITR.
- **Rollback to SQLite:** clear `DATABASE_URL` (or remove it) and restart; the app uses `data/scalekit.db`. Any writes made in PostgreSQL after the cut-over are **not** copied back automatically — export them before rolling back.
- **Migration report:** each migration writes `data/backups/migration-report-<timestamp>.json` with row counts, checks, backup path and backup SHA-256. Keep it with the backups.

---

## 12. Known limitations

- **External integrations not yet verified in production:** no Supabase `DATABASE_URL` or Resend credentials were available, so the real PostgreSQL migration (verified on PGlite only) and live email delivery (recorded as `skipped`) remain for you to run as described above.
- **SQLite fallback is single-process** and relies on application-level validation for CHECK constraints; PostgreSQL enforces them in the database.
- **RLS is default-deny** with no `anon`/`authenticated` policies; the server uses the owner connection string. Supabase Auth and the `service_role` key are not used.
- **Password reset emails** need configured email; otherwise resets are done from the server CLI. The forgot-password API always returns a generic response.
- **Chat quota:** free-tier Gemini quotas can return 429 occasionally; the reply then falls back to the local engine and diagnostics record why.
- **CSP** includes `'unsafe-inline'` for scripts/styles because Next.js hydration and inline styles require it in this setup.
- **Portfolio management edits the database only;** the public site's portfolio section remains the existing static content and is not automatically re-rendered from the database.
- **CSV export** streams the filtered result set up to 5,000 rows per export.
- **Retention cleanup** deletes/ anonymises old records; take a backup before the first run.
- **Rate limits** are stored in the database and keyed by a salted hash of the client IP; behind a proxy, configure trusted `x-forwarded-for` handling in `lib/request.ts`.

---

## 13. Project structure (key paths)

```
app/
  api/inquiry/route.ts          Public brief → inquiry + lead + notifications (transactional)
  api/chat/route.ts             Chatbot: RAG, LLM/fallback, consent lead capture, handoff
  api/consultations/route.ts    Public consultation requests
  api/health/route.ts           Status (no secrets)
  api/admin/**                  Authenticated admin APIs
  admin/                        Admin pages (login, forgot/reset password, dashboard modules)
  privacy/page.tsx              Privacy notice
components/site/Contact.tsx     Existing contact form + idempotency key + privacy link
components/admin/               Admin shell, shared UI, resource pages
lib/db.ts                       Dual-driver database layer, SQLite schema upgrade, rate limits
lib/db/schema.sqlite.sql        SQLite schema (local fallback)
lib/auth/                       Password hashing, sessions, CSRF, RBAC, password resets
lib/data/                       Data access modules (inquiries, leads, chat, knowledge, resources, settings, notifications)
lib/chat/                       Gemini engine, lead capture, RAG, system prompt
lib/email.ts                    Resend delivery + email templates
lib/types.ts                    Lead statuses, legacy mapping, enum lists
supabase/migrations/            PostgreSQL schema, RLS, seed
scripts/admin.mjs               Admin CLI (create/reset/list)
scripts/migrate-sqlite-to-pg.mjs Migration + verification (PGlite / PostgreSQL)
scripts/e2e.mjs                 End-to-end verification suite
```
