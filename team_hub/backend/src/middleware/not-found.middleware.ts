import type { RequestHandler } from 'express';
import { AppError, ErrorCodes } from '../shared/errors/index.js';
import { HttpStatus } from '../shared/constants/http-status.js';

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(
    new AppError(
      `Route not found: ${req.method} ${req.originalUrl}`,
      HttpStatus.NOT_FOUND,
      ErrorCodes.NOT_FOUND,
    ),
  );
};