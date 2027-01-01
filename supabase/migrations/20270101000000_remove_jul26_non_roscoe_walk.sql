-- Remove a Strava activity that was not a walk with Roscoe: Keaton's
-- "Lunch Walk" on Jul 26, 2026, 4.5 mi (Strava activity 19476906601).
-- It was solo (no session_id), so no partner walk is linked to it.
-- Matched on both id and external_id so this can only ever hit that row.
DELETE FROM walks
WHERE id = '907821a0-822d-4806-be47-3d621c27e426'
  AND external_id = '19476906601'
  AND miles = 4.5;

-- user_stats is refreshed by the statement trigger on walks.
