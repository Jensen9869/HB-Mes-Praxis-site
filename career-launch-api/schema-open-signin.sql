-- Sign-in for people who have not enrolled yet.
-- Run once against the remote DB BEFORE deploying the API that uses it:
--   npx wrangler d1 execute career-launch-db --remote --file=schema-open-signin.sql
--
-- A sign-in link requested for an email we do not know is kept here. The account itself is only
-- created when the link is clicked, so mistyped or made-up addresses never become accounts.

CREATE TABLE IF NOT EXISTS signup_tokens (
    token           TEXT    PRIMARY KEY,
    email           TEXT    NOT NULL,           -- lower case
    expires_at      TEXT    NOT NULL,
    used            INTEGER DEFAULT 0
);
