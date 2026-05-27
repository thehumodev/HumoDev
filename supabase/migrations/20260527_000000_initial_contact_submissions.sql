-- Migration: Initial contact_submissions table
-- Created:   2026-05-27
-- Phase:     1 (Database schema)
--
-- Creates durable storage for contact form submissions. Server-only by
-- design: RLS is enabled with zero public policies so the anon and
-- authenticated keys cannot read or write this table. The serverless
-- `/api/contact` function uses the service_role key (bypasses RLS) for
-- inserts.
--
-- This project runs as a SINGLE Supabase project across local dev and
-- production (free-tier limit forced the consolidation). Dev / preview
-- submissions are tagged via the `is_test` boolean so real production
-- data stays cleanly separable.

-- ---------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------

-- gen_random_uuid() lives in pgcrypto. Supabase normally enables this
-- by default; make it explicit so the migration is portable to a fresh
-- project.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------------------------------------------------------------------
-- Table
-- ---------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.contact_submissions (
    -- Server-assigned identifier returned to the client on success.
    id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Required form fields ----------------------------------------------
    name            text        NOT NULL,
    email           text        NOT NULL,
    -- Empty client value is normalised to NULL on insert so "no company"
    -- is unambiguous in the data.
    company         text,

    project_type    text        NOT NULL CHECK (project_type IN (
                                    'web-dev',
                                    'branding',
                                    'product-design',
                                    'maas',
                                    'other'
                                )),
    engagement      text        NOT NULL CHECK (engagement IN (
                                    'full-equity',
                                    'hybrid',
                                    'retainer'
                                )),
    message         text        NOT NULL,

    -- Client-sent timestamp; the server clamps this to its own clock if
    -- the value drifts more than ±5 min from server time.
    submitted_at    timestamptz NOT NULL,
    -- Page path the form was opened from (e.g. "/contact" or
    -- "/services/launch" if we ever wire the form to a deep link).
    source_path     text        NOT NULL,

    -- Server-captured request metadata ----------------------------------
    -- IP from x-forwarded-for; used by Phase 3 rate limiting and for
    -- abuse triage. `inet` is purpose-built for IPs (smaller / faster
    -- to index than text).
    client_ip       inet,
    user_agent      text,

    -- Single-project tagging --------------------------------------------
    -- Dev / preview submissions set this to true. The notification
    -- fan-out (email, Notion) skips test rows so the team inbox stays
    -- clean. Default false means real production submissions don't
    -- have to pass the flag explicitly.
    is_test         boolean     NOT NULL DEFAULT false,

    -- Notification fan-out write-back -----------------------------------
    -- Populated AFTER the row is inserted, once the side effects
    -- (Phase 4 email, Phase 5 Notion) complete. NULL means "not done
    -- yet or failed" — backfill scripts use this to retry.
    notion_page_id  text,
    notified_at     timestamptz,

    -- DB-side row creation timestamp (don't trust submitted_at for
    -- ordering, since clients can lie about it).
    created_at      timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.contact_submissions IS
    'Contact form submissions. Server-only access via the service_role '
    'key. RLS is enabled with zero public policies so anon / '
    'authenticated keys cannot read or write. Dev submissions are '
    'tagged with is_test = true.';

COMMENT ON COLUMN public.contact_submissions.is_test IS
    'TRUE for submissions originating from localhost or *.vercel.app '
    'preview deploys. Real production traffic leaves this FALSE.';

COMMENT ON COLUMN public.contact_submissions.notion_page_id IS
    'Set after the Phase 5 Notion mirror succeeds. NULL means the '
    'mirror hasn''t happened yet or failed.';

COMMENT ON COLUMN public.contact_submissions.notified_at IS
    'Set after the Phase 4 notification email succeeds. NULL means the '
    'email hasn''t been sent yet or failed.';

-- ---------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------

-- "Newest first" browsing — the most common query.
CREATE INDEX IF NOT EXISTS contact_submissions_created_at_idx
    ON public.contact_submissions (created_at DESC);

-- "All submissions from this email" — repeat-contact triage.
CREATE INDEX IF NOT EXISTS contact_submissions_email_idx
    ON public.contact_submissions (email);

-- Partial index over production-only rows. Reports / Notion mirrors
-- almost always want `WHERE is_test = false` — this keeps that path
-- fast even as test rows accumulate.
CREATE INDEX IF NOT EXISTS contact_submissions_real_created_at_idx
    ON public.contact_submissions (created_at DESC)
    WHERE is_test = false;

-- ---------------------------------------------------------------------
-- Row-Level Security
-- ---------------------------------------------------------------------

-- Enable RLS. We intentionally add NO policies — the service_role key
-- bypasses RLS by design, which is exactly what the server endpoint
-- uses. Browser-side direct access via the anon key is impossible
-- without a policy, which is what we want.
ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;
