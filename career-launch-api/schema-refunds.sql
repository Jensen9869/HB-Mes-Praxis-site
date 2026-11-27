-- Refund tracking on payments (admin "Reject + refund").
-- Run once against the remote DB BEFORE deploying the API that uses it:
--   npx wrangler d1 execute career-launch-db --remote --file=schema-refunds.sql
--
-- payments.status values after this change:
--   paid           money received (unchanged)
--   refunded       refunded through PayPal
--   refund_failed  a refund was attempted and PayPal refused it → refund by hand in PayPal

ALTER TABLE payments ADD COLUMN refunded_at TEXT;   -- when the refund went through
ALTER TABLE payments ADD COLUMN refund_id TEXT;     -- PayPal's id for the refund
ALTER TABLE payments ADD COLUMN refund_error TEXT;  -- why the last refund attempt failed
