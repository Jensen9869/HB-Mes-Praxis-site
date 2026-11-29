-- Newsletter subscribers collected by the ConvertBox pop-up on the public site.
-- Run once against the remote DB BEFORE deploying the API that uses it:
--   npx wrangler d1 execute career-launch-db --remote --file=schema-subscribers.sql

CREATE TABLE IF NOT EXISTS subscribers (
    id                  TEXT    PRIMARY KEY,
    email               TEXT    UNIQUE NOT NULL,            -- stored in lower case
    first_name          TEXT,
    last_name           TEXT,
    status              TEXT    NOT NULL DEFAULT 'subscribed',  -- subscribed | unsubscribed
    source              TEXT,                               -- name of the pop-up they signed up on
    page                TEXT,                               -- page they were on
    token               TEXT    UNIQUE NOT NULL,            -- secret in their personal unsubscribe link
    created_at          TEXT    NOT NULL DEFAULT (datetime('now')),
    unsubscribed_at     TEXT,
    unsubscribed_by     TEXT                                -- subscriber | admin
);
CREATE INDEX IF NOT EXISTS subscribers_status ON subscribers(status);
