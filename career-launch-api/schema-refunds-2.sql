-- Partial refunds (upfront payers who withdraw part-way are refunded part of their payment by hand in PayPal).
-- Run once against the remote DB BEFORE deploying the API that uses it, and AFTER schema-refunds.sql:
--   npx wrangler d1 execute career-launch-db --remote --file=schema-refunds-2.sql
--
-- payments.status values after this change:
--   paid                money received
--   partially_refunded  part of the payment has been refunded (refunded_amount < amount)
--   refunded            refunded in full
--   refund_failed       a refund was attempted and PayPal refused it → refund by hand in PayPal
--
-- payments.refund_id now holds every PayPal refund id applied to the payment, comma-separated.

ALTER TABLE payments ADD COLUMN refunded_amount INTEGER NOT NULL DEFAULT 0;  -- cents refunded so far
UPDATE payments SET refunded_amount = amount WHERE status = 'refunded';
