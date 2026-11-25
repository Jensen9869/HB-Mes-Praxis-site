import type { RequestHandler } from 'express';
import { AppError, ErrorCodes } from '../shared/errors/index.js';
import { HttpStatus } from '../shared/constants/http-status.js';
import { ADMIN_ROLES, type AdminRole } from '../shared/constants/auth.js';

export interface AuthContext {
  principal: AdminRole;
  method: string;
  adminId: number;
  email: string;
  name: string;
  mustChangePassword: boolean;
}

declare module 'express-serve-static-core' {
  interface Locals {
    auth?: AuthContext;
  }
}

/**
 * Authorization guard. The authenticated principal is resolved from the
 * admin_users table by requireApiKey and must be one of the requested roles.
 */
export function requireRole(...roles: AdminRole[]): RequestHandler {
  return (_req, res, next) => {
    const auth = res.locals.auth;
    if (!auth) {
      next(
        new AppError(
          'Authentication required.',
          HttpStatus.UNAUTHORIZED,
          ErrorCodes.UNAUTHORIZED,
        ),
      );
      return;
    }
    if (!ADMIN_ROLES.includes(auth.principal)) {
      next(
        new AppError(
          'You do not have permission to perform this action.',
          HttpStatus.FORBIDDEN,
          ErrorCodes.FORBIDDEN,
        ),
      );
      return;
    }
    if (!roles.includes(auth.principal)) {
      next(
        new AppError(
          'You do not have permission to perform this action.',
          HttpStatus.FORBIDDEN,
          ErrorCodes.FORBIDDEN,
        ),
      );
      return;
    }
    next();
  };
}

export function requireAdmin(): RequestHandler {
  return requireRole('admin');
}

export function requireEditorOrAdmin(): RequestHandler {
  return requireRole('admin', 'editor');
}