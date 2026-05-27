# Supabase migrations

SQL files that define and evolve the database schema for the contact
backend.

## Workflow

1. Every schema change ships as a new `.sql` file in this folder.
2. Files are named with a sortable timestamp prefix so order is
   unambiguous, e.g. `20260601_000000_initial_contact_submissions.sql`.
3. Each file is **append-only history** — once committed, never edit.
   To change something, add a new migration that alters it.
4. **Never edit the schema via the Supabase dashboard UI in production.**
   UI edits go un-versioned and create drift between environments.
5. Run new migrations against the dev project first. Promote to
   production only after verifying.

## Applying a migration

Either:
- Paste the SQL into the Supabase dashboard's SQL editor and run, or
- Use the Supabase CLI (`supabase db push`) once the CLI is set up.

The CLI is recommended once we have more than 2–3 migrations.

## Two-project setup

We run two Supabase projects:
- **Dev** — used by `vercel dev` and Vercel preview deployments.
- **Prod** — used only by the production deployment.

Apply each migration to **both** projects on every release. The
production deploy must always be ahead of code that depends on the
migration, never behind.
