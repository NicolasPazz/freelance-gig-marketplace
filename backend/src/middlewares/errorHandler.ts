import type { ErrorRequestHandler } from 'express';
import { AppError } from '../errors/app-error';

export const errorHandler: ErrorRequestHandler = (err: Error, _req, res, _next) => {
  const status = (err as { status?: unknown }).status;
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
  } else if ((err as { type?: unknown }).type === 'entity.parse.failed') {
    res.status(400).json({ error: 'El cuerpo de la solicitud no es un JSON válido' });
  } else if (typeof status === 'number' && status >= 400 && status < 500) {
    res.status(status).json({ error: err.message });
  } else {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};
