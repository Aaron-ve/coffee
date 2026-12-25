import { ZodError } from 'zod';
import { HttpError } from '../lib/HttpError.js';
import { env } from '../config/env.js';

export function notFound(req, _res, next) {
  next(new HttpError(404, `No route for ${req.method} ${req.path}`));
}

// Centralised error responses. Never leaks stack traces or database internals in production.
export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({ error: 'Please check the highlighted fields.', details: err.flatten().fieldErrors });
  }
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, ...(err.details ? { details: err.details } : {}) });
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON.' });
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'The request is too large.' });
  }
  if (err?.constructor?.name === 'PrismaClientKnownRequestError') {
    switch (err.code) {
      case 'P2002':
        return res.status(409).json({ error: 'A record with this value already exists.' });
      case 'P2003':
        return res.status(400).json({ error: 'A related record does not exist.' });
      case 'P2025':
        return res.status(404).json({ error: 'The requested record was not found.' });
      default:
        break;
    }
  }
  console.error(err);
  return res.status(500).json({
    error: 'Something went wrong on our side. Please try again.',
    ...(env.isProduction ? {} : { debug: err?.message }),
  });
}
