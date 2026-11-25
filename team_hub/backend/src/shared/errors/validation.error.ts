import { ErrorCodes } from './error-codes.js';
import { AppError } from './app.error.js';

export class ValidationError extends AppError {
  public readonly issues: Array<{ path: string; message: string }>;

  constructor(issues: Array<{ path: string; message: string }>) {
    super('Validation failed', 422, ErrorCodes.VALIDATION_ERROR, {
      details: issues,
    });
    this.name = 'ValidationError';
    this.issues = issues;
  }
}