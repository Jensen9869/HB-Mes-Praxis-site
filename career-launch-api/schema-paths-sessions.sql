-- Learning paths (Front-end / Back-end / Full-stack / HR) and course sessions.
-- Run once against the remote DB BEFORE deploying the API that uses it:
--   npx wrangler d1 execute career-launch-db --remote --file=schema-paths-sessions.sql

-- The path a student follows. Chosen by the student in the portal; changing it afterwards
-- needs admin approval (the requested path waits in path_requested until then).
ALTER TABLE enrolments ADD COLUMN path TEXT;                -- frontend | backend | fullstack | hr
ALTER TABLE enrolments ADD COLUMN path_requested TEXT;      -- change waiting for admin approval
ALTER TABLE enrolments ADD COLUMN path_requested_at TEXT;
ALTER TABLE enrolments ADD COLUMN path_request_note TEXT;   -- the student's reason, if given

-- Students who enrolled on the Human Resources track are already on the HR path.
UPDATE enrolments SET path = 'hr' WHERE track = 'hr' AND path IS NULL;

-- When each path is taught. A path is "in session" from starts_on to ends_on (both included).
CREATE TABLE IF NOT EXISTS sessions (
    id          TEXT    PRIMARY KEY,
    path        TEXT    NOT NULL,           -- frontend | backend | fullstack | hr
    title       TEXT,                       -- optional, e.g. "January 2027 intake"
    starts_on   TEXT    NOT NULL,           -- YYYY-MM-DD
    ends_on     TEXT    NOT NULL,           -- YYYY-MM-DD
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS sessions_path ON sessions(path, starts_on);
