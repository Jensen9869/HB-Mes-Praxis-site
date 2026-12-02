-- Full current schema of career-launch-db, for a NEW or LOCAL database only:
--   npx wrangler d1 execute career-launch-db --local --file=schema.sql
-- The live database already has all of this (it was built up from the schema-*.sql files,
-- which are kept for the record). Do NOT run this file with --remote.
-- When a new schema-*.sql migration is added, add the same change here too.

CREATE TABLE IF NOT EXISTS users (
    id                  TEXT    PRIMARY KEY,
    email               TEXT    UNIQUE  NOT NULL,
    full_name           TEXT            NOT NULL,
    institution         TEXT,
    graduation_year     INTEGER,
    created_at          TEXT    DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS enrolments (
    id                          TEXT    PRIMARY KEY,
    user_id                     TEXT    NOT NULL    REFERENCES users(id),
    programme                   TEXT    NOT NULL,   -- apprenticeship | mentorship-6mo | mentorship-3mo
    track                       TEXT,               -- swe | hr | undecided
    status                      TEXT    NOT NULL    DEFAULT 'awaiting_payment',
    billing                     TEXT    NOT NULL    DEFAULT 'monthly',  -- monthly | upfront
    provider                    TEXT,
    provider_customer_id        TEXT,
    provider_subscription_id    TEXT,
    created_at                  TEXT    DEFAULT (datetime('now')),
    approved_at                 TEXT,
    mentor_id                   TEXT    REFERENCES mentors(id),
    path                        TEXT,               -- frontend | backend | fullstack | hr
    path_requested              TEXT,               -- change waiting for admin approval
    path_requested_at           TEXT,
    path_request_note           TEXT
);
CREATE INDEX IF NOT EXISTS enrolments_mentor ON enrolments(mentor_id);

CREATE TABLE IF NOT EXISTS payments (
    id                      TEXT    PRIMARY KEY,    -- PayPal sale id
    enrolment_id            TEXT    NOT NULL    REFERENCES  enrolments(id),
    provider_invoice_id     TEXT,
    amount                  INTEGER NOT NULL,       -- cents
    currency                TEXT    NOT NULL,
    status                  TEXT    NOT NULL,       -- paid | partially_refunded | refunded | refund_failed
    paid_at                 TEXT,
    refunded_at             TEXT,
    refund_id               TEXT,                   -- PayPal refund ids, comma-separated
    refund_error            TEXT,
    refunded_amount         INTEGER NOT NULL DEFAULT 0  -- cents refunded so far
);

CREATE TABLE IF NOT EXISTS admins (
    id              TEXT    PRIMARY KEY,
    email           TEXT    UNIQUE  NOT NULL,
    password_hash   TEXT    NOT NULL,
    created_at      TEXT    DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS login_tokens (
    token           TEXT    PRIMARY KEY,
    user_id         TEXT    NOT NULL    REFERENCES users(id),
    expires_at      TEXT    NOT NULL,
    used            INTEGER DEFAULT 0
);

-- Sign-in links for emails that do not have an account yet (the account is created on click).
CREATE TABLE IF NOT EXISTS signup_tokens (
    token           TEXT    PRIMARY KEY,
    email           TEXT    NOT NULL,
    expires_at      TEXT    NOT NULL,
    used            INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS notes (
    id                  TEXT    PRIMARY KEY,
    enrolment_id        TEXT    NOT NULL REFERENCES enrolments(id),
    body                TEXT    NOT NULL,
    visible_to_student  INTEGER NOT NULL DEFAULT 0,
    created_at          TEXT    NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS notes_enrolment ON notes(enrolment_id);

CREATE TABLE IF NOT EXISTS status_log (
    id              TEXT    PRIMARY KEY,
    enrolment_id    TEXT    NOT NULL REFERENCES enrolments(id),
    from_status     TEXT,
    to_status       TEXT    NOT NULL,
    reason          TEXT,
    actor           TEXT    NOT NULL DEFAULT 'admin',
    created_at      TEXT    NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS status_log_enrolment ON status_log(enrolment_id);

CREATE TABLE IF NOT EXISTS emails_sent (
    id              TEXT    PRIMARY KEY,
    enrolment_id    TEXT    REFERENCES enrolments(id),
    to_email        TEXT    NOT NULL,
    subject         TEXT    NOT NULL,
    body            TEXT    NOT NULL,
    created_at      TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS mentors (
    id              TEXT    PRIMARY KEY,
    full_name       TEXT    NOT NULL,
    email           TEXT    NOT NULL,
    kind            TEXT    NOT NULL DEFAULT 'staff',       -- staff | student
    enrolment_id    TEXT    REFERENCES enrolments(id),
    user_id         TEXT    REFERENCES users(id),
    active          INTEGER NOT NULL DEFAULT 1,
    created_at      TEXT    NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS mentors_user ON mentors(user_id);

CREATE TABLE IF NOT EXISTS subscribers (
    id                  TEXT    PRIMARY KEY,
    email               TEXT    UNIQUE NOT NULL,
    first_name          TEXT,
    last_name           TEXT,
    status              TEXT    NOT NULL DEFAULT 'subscribed',  -- subscribed | unsubscribed
    source              TEXT,
    page                TEXT,
    token               TEXT    UNIQUE NOT NULL,
    created_at          TEXT    NOT NULL DEFAULT (datetime('now')),
    unsubscribed_at     TEXT,
    unsubscribed_by     TEXT
);
CREATE INDEX IF NOT EXISTS subscribers_status ON subscribers(status);

CREATE TABLE IF NOT EXISTS sessions (
    id          TEXT    PRIMARY KEY,
    path        TEXT    NOT NULL,           -- frontend | backend | fullstack | hr
    title       TEXT,
    starts_on   TEXT    NOT NULL,           -- YYYY-MM-DD
    ends_on     TEXT    NOT NULL,           -- YYYY-MM-DD
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS sessions_path ON sessions(path, starts_on);
