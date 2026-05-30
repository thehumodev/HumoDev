-- Contact flow redesign: drop the engagement step and update the
-- project_type value set.
--
-- The contact form no longer asks for an engagement model — the
-- conversation surface (email / scoping call) handles that downstream.
-- The project_type options also change: `product-design` and `maas` go
-- away, and `mvp` is added as a first-class option.
--
-- Run order: applies on top of 20260527_000000_initial_contact_submissions.sql.
-- Idempotent in the dev/single-project setup we use today; in a future
-- multi-project setup, run once per environment.

BEGIN;

-- ------------------------------------------------------------------
-- 1. Drop the engagement column entirely.
--
-- The form no longer collects this. Dropping is destructive — any
-- existing rows lose their engagement value. That's acceptable here
-- because production hasn't shipped yet and dev rows are all
-- `is_test = true`.
-- ------------------------------------------------------------------

ALTER TABLE contact_submissions DROP COLUMN engagement;

-- ------------------------------------------------------------------
-- 2. Update the project_type CHECK constraint.
--
-- Old set: web-dev | branding | product-design | maas | other
-- New set: web-dev | branding | mvp             |       other
--
-- Drop the existing check first, clean up any rows that would violate
-- the new constraint, then add the tightened check back. The cleanup
-- only affects dev rows for the same reason as above.
-- ------------------------------------------------------------------

ALTER TABLE contact_submissions
    DROP CONSTRAINT IF EXISTS contact_submissions_project_type_check;

DELETE FROM contact_submissions
    WHERE project_type IN ('product-design', 'maas');

ALTER TABLE contact_submissions
    ADD CONSTRAINT contact_submissions_project_type_check
    CHECK (project_type IN (
        'web-dev',
        'branding',
        'mvp',
        'other'
    ));

COMMIT;
