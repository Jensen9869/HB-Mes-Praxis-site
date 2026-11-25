import type { RequestHandler } from 'express';
import type { ZodTypeAny } from 'zod';
import { ValidationError } from '../shared/errors/index.js';

export interface ValidationSources {
  body?: ZodTypeAny;
  params?: ZodTypeAny;
  query?: ZodTypeAny;
}

/**
 * Validates request inputs against Zod schemas and attaches the parsed
 * (typed) values to the request before the controller runs.
 */
export function validate(sources: ValidationSources): RequestHandler {
  return (req, _res, next) => {
    try {
      if (sources.body) {
        const parsed = sources.body.safeParse(req.body);
        if (!parsed.success) {
          throw toValidationError(parsed.error);
        }
        req.body = parsed.data;
      }

      if (sources.params) {
        const parsed = sources.params.safeParse(req.params);
        if (!parsed.success) {
          throw toValidationError(parsed.error);
        }
        req.params = parsed.data as typeof req.params;
      }

      if (sources.query) {
        const parsed = sources.query.safeParse(req.query);
        if (!parsed.success) {
          throw toValidationError(parsed.error);
        }
        req.query = parsed.data as typeof req.query;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}

function toValidationError(error: {
  issues: Array<{ path: (string | number)[]; message: string }>;
}): ValidationError {
  return new ValidationError(
    error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    })),
  );
}