-- Roscoe Wrapped: a once-a-year recap.
--
-- A Vercel cron (/api/cron/wrapped) runs just after midnight Chicago time on
-- Jan 1, computes the year that just ended, stores it here, and emails both
-- users. The stats are frozen at that moment on purpose: later edits to old
-- walks do not change a published Wrapped.

CREATE TABLE wrapped (
  year INTEGER PRIMARY KEY,
  stats JSONB NOT NULL,
  computed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE wrapped ENABLE ROW LEVEL SECURITY;

-- Same audience as walks and profiles: anyone can view. Only the service
-- role (the cron) writes, so there are no insert/update policies.
CREATE POLICY "Wrapped is publicly readable"
  ON wrapped FOR SELECT
  USING (true);

-- One row per (year, user) once their "Wrapped is ready" email has gone out,
-- so a retried or duplicate cron run never emails anyone twice.
CREATE TABLE wrapped_emails (
  year INTEGER NOT NULL REFERENCES wrapped(year) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (year, user_id)
);

-- Service role only: RLS on with no policies.
ALTER TABLE wrapped_emails ENABLE ROW LEVEL SECURITY;

-- Whether a visitor has already watched a year's Wrapped is tracked in a
-- browser cookie (roscoe_wrapped_<year>), not here: most visitors never log
-- in, so the cookie is the one mechanism that works for everyone.
