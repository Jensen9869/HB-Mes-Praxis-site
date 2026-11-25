import { createHmac, timingSafeEqual } from 'node:crypto';
import type { RequestHandler } from 'express';
import { getEnv } from '../config/env.js';
import { AppError, ErrorCodes } from '../shared/errors/index.js';
import { HttpStatus } from '../shared/constants/http-status.js';

export interface RawBodyRequest {
  rawBody?: Buffer;
}

/**
 * Verifies the HMAC-SHA256 signature of a webhook payload.
 *
 * Expects the raw request body to be signed with WEBHOOK_SECRET and sent in
 * the `x-webhook-signature` header (hex digest). The app must enable raw body
 * capture (see app.ts) for this to work.
 */
export function verifyWebhookSignature(): RequestHandler {
  return (req, _res, next) => {
    try {
      const signature = req.header('x-webhook-signature');
      const rawBody = (req as unknown as RawBodyRequest).rawBody;

      if (!signature) {
        throw new AppError(
          'Missing webhook signature header.',
          HttpStatus.UNAUTHORIZED,
          ErrorCodes.WEBHOOK_SIGNATURE_INVALID,
        );
      }

      if (!rawBody || rawBody.length === 0) {
        throw new AppError(
          'Webhook body is required to verify the signature.',
          HttpStatus.BAD_REQUEST,
          ErrorCodes.WEBHOOK_SIGNATURE_INVALID,
        );
      }

      const expected = createHmac('sha256', getEnv().WEBHOOK_SECRET)
        .update(rawBody)
        .digest('hex');

      const received = Buffer.from(signature, 'utf-8');
      const expectedBuf = Buffer.from(expected, 'utf-8');

      if (
        received.length !== expectedBuf.length ||
        !timingSafeEqual(received, expectedBuf)
      ) {
        throw new AppError(
          'Invalid webhook signature.',
          HttpStatus.UNAUTHORIZED,
          ErrorCodes.WEBHOOK_SIGNATURE_INVALID,
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}