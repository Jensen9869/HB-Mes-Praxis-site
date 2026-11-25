import type { ErrorRequestHandler } from 'express';
import { MulterError } from 'multer';
import { ZodError } from 'zod';
import {
  AppError,
  ErrorCodes,
  ValidationError,
} from '../shared/errors/index.js';
import { apiError } from '../shared/http/api-response.js';
import { getLogger } from '../shared/utils/logger.js';
import { HttpStatus } from '../shared/constants/http-status.js';

const logger = getLogger();

export const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  let statusCode: number = HttpStatus.INTERNAL_SERVER_ERROR;
  let code: string = ErrorCodes.INTERNAL_ERROR;
  let message = 'An unexpected error occurred.';
  let details: unknown;

  if (error instanceof ValidationError) {
    statusCode = error.statusCode;
    code = error.code;
    message = error.message;
    details = error.issues;
  } else if (error instanceof AppError) {
    statusCode = error.statusCode;
    code = error.code;
    message = error.message;
    details = error.details;
  } else if (error instanceof ZodError) {
    statusCode = HttpStatus.UNPROCESSABLE_ENTITY;
    code = ErrorCodes.VALIDATION_ERROR;
    message = 'Validation failed.';
    details = error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));
  } else if (error instanceof MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      statusCode = HttpStatus.PAYLOAD_TOO_LARGE;
      code = ErrorCodes.PAYLOAD_TOO_LARGE;
      message = 'File is too large.';
    } else if (error.code === 'LIMIT_FILE_COUNT') {
      statusCode = HttpStatus.BAD_REQUEST;
      code = ErrorCodes.BAD_REQUEST;
      message = 'Only one file may be uploaded at a time.';
    } else {
      statusCode = HttpStatus.BAD_REQUEST;
      code = ErrorCodes.BAD_REQUEST;
      message = error.message;
    }
  } else {
    statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
  }

  if (statusCode >= 500) {
    message = 'An unexpected error occurred.';
    logger.error(
      {
        err: error instanceof Error ? { name: error.name, message: error.message, stack: error.stack } : error,
        method: req.method,
        path: req.path,
        requestId: req.header('x-request-id'),
      },
      'Unhandled error',
    );
  } else {
    logger.warn(
      {
        code,
        method: req.method,
        path: req.path,
      },
      'Request failed',
    );
  }

  res.status(statusCode).json(apiError(code, message, details));
};