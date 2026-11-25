import { Router } from 'express';
import type { DbClient } from '../../database/client.js';
import { asyncHandler } from '../../shared/utils/async-handler.js';
import { createAuditLogger } from '../../shared/utils/audit.js';
import { createEmailService } from '../../shared/utils/email.js';
import { requireApiKey } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validation.middleware.js';
import { createWriteRateLimiter } from '../../middleware/rate-limit.middleware.js';
import { createAuthController } from './auth.controller.js';
import { createAuthService } from './auth.service.js';
import {
  changePasswordSchema,
  emailConfirmSchema,
  forgotPasswordSchema,
  loginSchema,
  mfaDisableSchema,
  mfaEnableSchema,
  mfaLoginSchema,
  resetPasswordSchema,
} from './auth.schemas.js';

export function createAuthRoutes(db: DbClient): Router {
  const router = Router();
  const audit = createAuditLogger(db);
  const email = createEmailService();
  const service = createAuthService(db, audit, email);
  const controller = createAuthController(service);
  const writeLimiter = createWriteRateLimiter();

  router.post(
    '/login',
    writeLimiter,
    validate({ body: loginSchema }),
    asyncHandler(controller.login),
  );

  // Public endpoints - no auth required by design. The responses are
  // deliberately identical for unknown addresses (anti-enumeration).
  router.post(
    '/forgot-password',
    writeLimiter,
    validate({ body: forgotPasswordSchema }),
    asyncHandler(controller.forgotPassword),
  );

  router.post(
    '/reset-password',
    writeLimiter,
    validate({ body: resetPasswordSchema }),
    asyncHandler(controller.resetPassword),
  );

  router.post(
    '/mfa',
    writeLimiter,
    validate({ body: mfaLoginSchema }),
    asyncHandler(controller.verifyMfa),
  );

  router.get('/me', requireApiKey(db), asyncHandler(controller.me));

  router.post(
    '/change-password',
    writeLimiter,
    requireApiKey(db),
    validate({ body: changePasswordSchema }),
    asyncHandler(controller.changePassword),
  );

  router.post(
    '/mfa/setup',
    writeLimiter,
    requireApiKey(db),
    asyncHandler(controller.setupMfa),
  );

  router.post(
    '/mfa/enable',
    writeLimiter,
    requireApiKey(db),
    validate({ body: mfaEnableSchema }),
    asyncHandler(controller.enableMfa),
  );

  router.post(
    '/mfa/disable',
    writeLimiter,
    requireApiKey(db),
    validate({ body: mfaDisableSchema }),
    asyncHandler(controller.disableMfa),
  );

  router.post(
    '/email/confirm',
    writeLimiter,
    requireApiKey(db),
    validate({ body: emailConfirmSchema }),
    asyncHandler(controller.confirmEmail),
  );

  router.post('/logout', asyncHandler(controller.logout));

  router.post(
    '/logout-all',
    writeLimiter,
    requireApiKey(db),
    asyncHandler(controller.logoutAll),
  );

  return router;
}