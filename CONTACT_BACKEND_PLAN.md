# Contact Backend — Phased Implementation Plan

Backend for the multi-step contact form on `/contact`. Replaces the stub
in `src/pages/contactPage/contactSubmit.ts` with a real endpoint that
durably stores submissions, emails the team, and mirrors into Notion —
without touching the page component.

Each phase is a single focused session (~1–3 hours), independently
testable, and from **Phase 2** onwards individually shippable to
production. You can pause between phases without leaving the form in a
broken state.

---

## Stack (locked)

| Concern | Choice |
| --- | --- |
| Runtime | Vercel serverless function (`/api/contact`) |
| Database | Supabase Postgres — **single project** for both dev and prod (free-tier project cap), dev rows tagged with `is_test = true` |
| Email | Resend (deferred until `humodev.com` is registered — see Phase 4) |
| Team-visible mirror | Notion API |
| Rate limit store | Upstash Redis |
| Anti-spam | Honeypot field + per-IP rate limit |
| Viewing UI | Email + Notion table (no admin UI in v1) |

---

## Phase index

| # | Phase | Effort | Ships? |
| --- | --- | --- | --- |
| 0 | Lead-time setup (DNS + accounts) | ~30 min hands-on, ~24h wait | – |
| 1 | Database schema | ~1–2 hr | No (no endpoint yet) |
| 2 | API endpoint — storage only | ~2–3 hr | ✅ |
| 3 | Spam protection (honeypot + rate limit) | ~1–2 hr | ✅ |
| 4 | Email notifications (Resend) | ~1–2 hr | ✅ |
| 5 | Notion mirror | ~1–2 hr | ✅ |
| 6 | Hardening & production cutover | ~1–2 hr | ✅ (this is the launch) |

After Phase 2 the form actually saves data and beats the current stub.
Phases 3–5 each add one independent layer.

---

## Phase 0 — Lead-time setup

> Do this first because DNS verification can take up to 24 hours. The
> rest of the work waits on nothing.

### Goal
Get the slow / external steps started so they're ready by the time
code-writing phases need them.

### Prerequisites
- Access to the `humodev.com` DNS registrar.
- Access to the team Vercel project.
- Decide the sending email address (e.g. `notifications@humodev.com`).
- Decide the team recipient address (e.g. `hello@humodev.com`).

### Tasks
1. **Resend account & domain verification (slow).**
   - Create a Resend account.
   - Add `humodev.com` as a sending domain.
   - Add the SPF, DKIM, and (optional) DMARC DNS records Resend gives
     you to the registrar. **This is the slow step** — propagation can
     take minutes to hours.
   - Wait for Resend to mark the domain "Verified" before considering
     Phase 4 unblocked.
2. **Supabase project.**
   - Create a new project on the free tier.
   - Pick a region close to the Vercel deploy region (note both).
   - Copy the project URL and the `service_role` key into a temporary
     secure note.
3. **Vercel project sanity check.**
   - Confirm the project deploys cleanly today.
   - Note the production domain (will be needed for the `ALLOWED_ORIGIN`
     env var later).

### Definition of done
- Resend dashboard shows `humodev.com` as verified.
- Supabase dashboard shows the new project as healthy.
- Vercel deploys still go green.

### Gotchas
- Use a domain you actually own — Resend rejects test domains for
  sending to addresses outside your own.
- Keep the `service_role` key out of the frontend repo. It bypasses RLS;
  never let it ship to the browser.

---

## Phase 1 — Database schema

### Goal
Create the `contact_submissions` table with the right columns,
constraints, and indexes. Lock down access via RLS so even an `anon`
key leak can't read or write it.

### Prerequisites
- Phase 0 complete (Supabase **prod** project exists).
- Note: the free-tier project cap forced a single-project setup
  instead of dev + prod. The `is_test` column tags dev / preview
  submissions so they don't pollute production reports.

### Tasks
1. **Decide schema migration workflow.**
   - Commit SQL to `supabase/migrations/` in this repo.
   - Each future schema change goes through the same folder. No UI
     edits to production — those drift undetected.
2. **Define the table** with these columns:

   | Column | Type | Constraint |
   | --- | --- | --- |
   | `id` | `uuid` | PK, default `gen_random_uuid()` |
   | `name` | `text` | NOT NULL |
   | `email` | `text` | NOT NULL |
   | `company` | `text` | nullable |
   | `project_type` | `text` | NOT NULL, CHECK in `('web-dev','branding','product-design','maas','other')` |
   | `engagement` | `text` | NOT NULL, CHECK in `('full-equity','hybrid','retainer')` |
   | `message` | `text` | NOT NULL |
   | `submitted_at` | `timestamptz` | NOT NULL (client-sent, server-clamped) |
   | `source_path` | `text` | NOT NULL |
   | `client_ip` | `inet` | nullable |
   | `user_agent` | `text` | nullable |
   | `is_test` | `boolean` | NOT NULL, default `false` — `true` for dev / preview submissions so the fan-out can skip them and so prod reports filter them out |
   | `notion_page_id` | `text` | nullable (set after mirror succeeds) |
   | `notified_at` | `timestamptz` | nullable (set after email succeeds) |
   | `created_at` | `timestamptz` | default `now()` |

3. **Indexes:**
   - `created_at DESC` — for "newest first" browsing.
   - `email` — for "all submissions from this person".
   - `created_at DESC WHERE is_test = false` — partial index that
     keeps the common "production-only, newest first" query fast even
     as test rows accumulate.
4. **Row-level security.**
   - Enable RLS on the table.
   - Add **zero** public policies. Server-side writes use the
     `service_role` key (bypasses RLS by design); browser-side direct
     access is intentionally impossible.
5. **Apply the migration** against the Supabase project.

### Definition of done
- Running a test `INSERT` via the SQL editor produces a row.
- Browser-side query via the `anon` key returns "no rows" / "permission
  denied" — confirming RLS works.
- Schema SQL is committed to the repo at
  `supabase/migrations/<timestamp>_initial_contact_submissions.sql`.

### Gotchas
- `gen_random_uuid()` requires the `pgcrypto` extension — Supabase
  enables it by default but the migration calls
  `CREATE EXTENSION IF NOT EXISTS pgcrypto;` to be safe.
- `inet` is a Postgres type purpose-built for IP addresses; cheaper to
  index than a string column.
- Clean up dev test rows whenever they pile up:
  `DELETE FROM public.contact_submissions WHERE is_test;`

---

## Phase 2 — API endpoint (storage only)

> First shippable phase. Form starts actually saving data after this.

### Goal
Stand up `/api/contact` as a Vercel serverless function. Validate the
payload, write it to Supabase, return a clean response. Email and
Notion come later — for now a successful response = a row in the DB.

### Prerequisites
- Phase 1 complete.
- `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` added to Vercel env
  vars (Production / Preview / Development).
- Local `.env.local` populated with the same.

### Tasks
1. **Create the function file** at `/api/contact.ts` (Vercel routes
   `/api/*.ts` to serverless functions automatically with the existing
   Vite setup — confirm via a smoke test before assuming).
2. **Method + origin guards:**
   - Reject non-POST with 405 and an `Allow: POST` header.
   - Reject requests whose `Origin` header is not in
     `ALLOWED_ORIGIN` (env var, comma-separated: production domain +
     `localhost:5173`).
3. **Server-side validation** — repeats every client check:

   | Field | Rule |
   | --- | --- |
   | `name` | non-empty trimmed; max 200 |
   | `email` | basic regex; max 320 |
   | `company` | optional; max 200; empty → stored as `NULL` |
   | `projectType` | one of the 5 enum values |
   | `engagement` | one of the 3 enum values |
   | `message` | non-empty trimmed; max 5000 |
   | `submittedAt` | parseable ISO; clamp to server time if >5 min off |
   | `source` | string; max 500 |

4. **Insert the row** via the Supabase JS client using the
   `service_role` key. Also capture from the request:
   - `client_ip` from `x-forwarded-for` (Vercel populates this).
   - `user_agent` from the request headers.
5. **Response shape:**
   - Success: 200, `{ ok: true, id: <uuid> }`.
   - Validation error: 400, `{ ok: false, error: 'validation', fields: { … } }`.
   - DB error: 500, `{ ok: false, error: 'server' }`.
6. **Replace the client stub** in `contactSubmit.ts`:
   - Real `fetch('/api/contact', …)`.
   - On non-2xx, throw a `ContactSubmitError` with a user-facing
     message — the page already handles this.
   - The page component does not need to change.

### Definition of done
- Submitting the form locally with `vercel dev` produces a real row in
  the dev Supabase project.
- Submitting the form on a Vercel preview deploy produces a real row
  in the prod Supabase project (or a separate preview DB, see
  recommendation below).
- Validation errors come back as 400 with field-level messages.
- Wrong method → 405. Wrong origin → 403. Schema-violating payload →
  400.
- No email, no Notion yet — this is intentional.

### Local dev recommendation
- Use `vercel dev` instead of `vite` so functions run the same way
  they will in prod.
- Consider a separate "dev" Supabase project so test submissions don't
  pollute production data.

### Gotchas
- `ContactPayload` lives in `contactSubmit.ts`. Export the same type
  for the server to import, so client and server share one source of
  truth. (Hint: move it into a shared location if importing across
  Vercel function boundaries gets awkward.)
- The Supabase JS client treats empty strings differently from `NULL`
  for nullable columns — explicitly normalise empty `company` to `null`
  before insert.
- Vercel function logs are accessible from the project dashboard. Lean
  on `console.log` / `console.error` for v1 instead of pulling in a
  logger.

---

## Phase 3 — Spam protection

> Bots hammer contact forms within hours of going live. Land this
> before you announce the URL anywhere.

### Goal
Silently drop obvious bot traffic via a honeypot. Limit each IP to a
sane request rate so a determined script can't dump thousands of rows.

### Prerequisites
- Phase 2 complete.
- Upstash account created. Project created. Note the REST URL and
  REST token.
- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` added to
  Vercel env vars.

### Tasks
1. **Honeypot on the client.**
   - Add a hidden input to the form (`position: absolute; left:
     -9999px; opacity: 0; pointer-events: none`).
   - Attributes: `autocomplete="off"`, `tabindex="-1"`, innocuous name
     like `website` or `url`.
   - Add the field to `ContactPayload` (always empty for real users).
2. **Honeypot on the server.**
   - First check after parsing JSON.
   - If the honeypot is anything other than `""`: return **200 with
     `{ ok: true }`** and do **nothing else**. Bots must not learn they
     were caught.
3. **Per-IP rate limit.**
   - Storage: Upstash Redis (an in-memory counter on the function
     would reset on every cold start).
   - Rule: 5 submissions per IP per hour.
   - On exceed: 429 with a `Retry-After` header pointing at the reset
     time.
4. **Burst protection.**
   - Track the timestamp of the previous submission per IP.
   - If the new submission arrives within 2 seconds of the previous:
     429. Humans cannot fill out a multi-step form that quickly.

### Definition of done
- Submitting with a non-empty honeypot value (curl test) returns 200
  but no row appears in Supabase.
- Curling six submissions from the same IP in quick succession: first
  five succeed, sixth returns 429 with `Retry-After`.
- Two submissions from the same IP within 2 seconds: second returns
  429.
- Normal one-at-a-time submissions still work.

### Gotchas
- `x-forwarded-for` may contain multiple comma-separated IPs. Use the
  first one (the client) — not the last (the closest proxy).
- The dev environment will see your single IP for every test — bump
  the limit temporarily, or test rate limiting against a preview deploy
  from two devices.
- Upstash has its own rate limits on its free tier — they're far
  higher than realistic contact-form traffic but mention it in the
  runbook for future ops.

---

## Phase 4 — Email notifications

### Goal
Every successful submission triggers an email to the team inbox with
all submitted fields and a `reply-to` set to the submitter — one click
to reply.

### Prerequisites
- Phase 0's domain verification complete (Resend shows "Verified").
- `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and
  `CONTACT_NOTIFICATION_EMAIL` added to Vercel env vars.

### Tasks
1. **Compose the email.**
   - Subject: `New contact: <Name> (<Project type label>)`.
   - From: the verified sender (e.g. `notifications@humodev.com`).
   - Reply-To: the submitter's email (so replies bypass the
     notifications inbox).
   - Plain-text + HTML version. Layout the fields cleanly: Name,
     Email, Company (or em-dash if empty), Project type, Engagement,
     Message (preserve newlines), Submitted at, Source.
   - Include the Supabase row UUID at the bottom for traceability when
     re-issuing or correlating failures.
2. **Wire the send** after the Supabase insert in the endpoint.
   - Fire-and-forget: don't await the email before responding to the
     client. The row in Supabase is the source of truth; if the email
     fails, the row is recoverable.
   - On success, update the row's `notified_at` column. (One follow-up
     `UPDATE` is cheap.)
   - On failure, log the error with the row UUID. Manual resend is one
     SQL query away.

### Definition of done
- A real submission produces an email in the team inbox within ~30
  seconds.
- The email's `reply-to` is the submitter's address — pressing reply
  in the inbox starts a draft to them.
- The Supabase row has its `notified_at` column populated after the
  email is accepted by Resend.
- Killing the Resend API key (rotate it temporarily) → submission
  still succeeds (DB row present), email failure shows up in the
  function logs.

### Gotchas
- Resend's free tier is 100 emails/day. More than enough for v1; flag
  when traffic approaches it.
- If the team's `hello@humodev.com` inbox treats the notification
  email as spam, add the from-address to the safe-sender list and/or
  tighten DMARC.
- HTML emails render unpredictably across clients. Keep the layout
  simple: one column, no images, inline styles only.

---

## Phase 5 — Notion mirror

### Goal
Every successful submission also creates a row in a Notion database so
the team can triage / annotate / set status without checking Supabase.

### Prerequisites
- Notion internal integration created.
- Notion database created with the properties listed below.
- Database **shared with the integration** (this is the step most
  people miss — without it the API returns "object not found").
- `NOTION_API_TOKEN` and `NOTION_DATABASE_ID` added to Vercel env vars.

### Tasks
1. **Create the Notion database** in the team workspace with these
   properties:

   | Property | Type | Notes |
   | --- | --- | --- |
   | Name | Title | Submitter's name |
   | Email | Email | |
   | Company | Rich text | Empty when not provided |
   | Project type | Select | Options: Web / Product Development, Branding & Strategy, Product Design, MaaS, Something else |
   | Engagement | Select | Options: Full Equity, Hybrid, Retainer |
   | Message | Rich text | |
   | Submitted at | Date | ISO timestamp |
   | Source | URL | The page path or full URL the form was opened from |
   | Status | Status | Default "New" — moves to "Contacted" / "Closed" manually |
   | DB ID | Rich text | The Supabase row UUID — for cross-referencing |

2. **Wire the page creation** after the Supabase insert.
   - Fire-and-forget, like the email.
   - On success, update the Supabase row's `notion_page_id`.
   - On failure, log the error with the row UUID. A future backfill
     script can replay any rows where `notion_page_id IS NULL`.
3. **Run email + Notion in parallel** (e.g. `Promise.allSettled`) so
   one slow third party doesn't delay the other.

### Definition of done
- A real submission produces a new page in the Notion database within
  ~30 seconds.
- The Supabase row's `notion_page_id` is back-filled.
- Revoking the Notion token → submission still succeeds, Notion
  failure logged with the row UUID.

### Gotchas
- The Notion API is much slower than Resend (often 1–3 seconds per
  page create). Fire-and-forget keeps the client response fast.
- Rich text in Notion has a hard ~2000-character limit per "rich text
  block". Long messages need to be chunked into multiple blocks; for
  v1 just truncate at 1900 chars and add a footer line saying so.
- Select options must exist on the database before the API can set
  them. If a select value comes through that isn't pre-created,
  Notion's API can either error or auto-create depending on settings —
  set them up by hand to avoid surprises.

---

## Phase 6 — Hardening & production cutover

### Goal
Move the form from "stub" to "live in production" with confidence.
Everything above already runs on preview deploys; this phase is the
final verification + flip.

### Prerequisites
- Phases 1–5 complete and tested individually on a preview deploy.

### Tasks
1. **Full manual test pass** on the preview deploy — every item in
   the checklist below.
2. **Update the client** (`contactSubmit.ts`) — already done in Phase
   2, but verify nothing else is still calling the stub.
3. **Production env vars** — confirm every variable from §A is set
   for the Production environment specifically, not just Preview /
   Development.
4. **Privacy line** — add a short consent statement near the submit
   button: "By submitting you agree to be contacted at the email
   provided." Update the privacy policy page if one exists.
5. **Promote to production.**
6. **Smoke test** against the live URL with one real submission.
   Verify all three destinations: Supabase row, email arrives, Notion
   page created.
7. **Document the runbook** — short doc covering:
   - Where to find logs (Vercel dashboard).
   - How to manually resend a notification (SQL + Resend re-send by
     ID).
   - How to back-fill a missed Notion page.
   - How to revoke / rotate any of the API keys.
   - Where each secret lives (Vercel env vars).

### Manual test checklist
- [ ] Valid submission → row in Supabase with all fields correct.
- [ ] Same submission → email in team inbox within 30s, reply-to set
      to submitter.
- [ ] Same submission → Notion page in the database within 30s.
- [ ] Supabase row's `notion_page_id` and `notified_at` are back-filled
      after the fan-out succeeds.
- [ ] Empty name / invalid email / wrong project type → 400, no row,
      no email, no Notion.
- [ ] Honeypot non-empty → 200, no row, no email, no Notion.
- [ ] 6th submission from the same IP in 1 hour → 429 with
      `Retry-After`.
- [ ] Two submissions within 2s from the same IP → second returns
      429.
- [ ] `GET /api/contact` → 405.
- [ ] Cross-origin request → rejected by `ALLOWED_ORIGIN` guard.
- [ ] Resend key revoked → submission still saves to DB, email failure
      in logs.
- [ ] Notion token revoked → submission still saves to DB, Notion
      failure in logs.
- [ ] Removing `SUPABASE_SERVICE_ROLE_KEY` → endpoint refuses to start
      (do not silently fall back to noop).

### Rollback plan
- The frontend can revert to the stub `submitContactForm` in a single
  commit if the endpoint goes wrong.
- The Vercel function itself can be rolled back to the previous
  deployment from the dashboard with one click.

---

## Appendix A — Environment variables

All set in Vercel project settings → Environment Variables for
Production, Preview, and Development. Mirror in a local `.env.local`
(git-ignored) for `vercel dev`.

| Variable | Phase introduced | Notes |
| --- | --- | --- |
| `SUPABASE_URL` | 2 | Project URL from Supabase dashboard |
| `SUPABASE_SERVICE_ROLE_KEY` | 2 | **Never** expose to the browser |
| `ALLOWED_ORIGIN` | 2 | Comma-separated production domain + `http://localhost:5173` |
| `UPSTASH_REDIS_REST_URL` | 3 | From Upstash dashboard |
| `UPSTASH_REDIS_REST_TOKEN` | 3 | Pairs with the URL |
| `RESEND_API_KEY` | 4 | From Resend dashboard |
| `RESEND_FROM_EMAIL` | 4 | Verified domain sender |
| `CONTACT_NOTIFICATION_EMAIL` | 4 | Team inbox receiving notifications |
| `NOTION_API_TOKEN` | 5 | Internal integration secret |
| `NOTION_DATABASE_ID` | 5 | 32-char ID of the Notion database |

---

## Appendix B — Privacy & data retention

- Personal data: name + email + company + free-text message. Treat
  accordingly.
- Add a one-line consent statement near the submit button.
- Default retention: indefinite (leads are valuable). Allow on-request
  deletion via direct DB query.
- If GDPR / CCPA applies, link the privacy policy and document the
  legal basis (legitimate interest / consent).
- Never log the message body to third-party log aggregators without
  redaction.

---

## Appendix C — Future extensions (not in v1)

- Auto-reply email to the submitter ("Thanks, we'll reach out within a
  day").
- Admin dashboard on the site (`/admin/contacts`) — needs auth.
- Slack / Discord webhook in addition to email.
- Submission analytics (volume per project type, conversion to deals).
- Cloudflare Turnstile / hCaptcha layered on top of the honeypot if
  bot traffic escalates.
- CRM webhook (HubSpot, Pipedrive) on each new submission.
- File attachments via Supabase Storage + presigned upload URLs.

---

## Appendix D — Open questions

- Final sending domain — confirm `notifications@humodev.com` vs
  `hello@humodev.com` vs another address.
- Notification recipient — single address or a distribution list?
- Initial rate-limit numbers — 5/hour is a placeholder; revisit once
  real traffic patterns emerge.
- Privacy policy copy — needs legal sign-off if GDPR / CCPA apply.
