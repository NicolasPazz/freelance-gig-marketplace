import type { ErrorRequestHandler } from 'express';
import { AppError } from '../errors/app-error';

export const errorLogger: ErrorRequestHandler = (err: Error, _req, _res, next) => {
  if (err instanceof AppError) {
    console.error(`[AppError] ${err.statusCode}: ${err.message}`);
  } else {
    console.error('[Unexpected]', err);
  }
  next(err);
};
