import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { sendError } from '../utils/response.js';

/**
 * Centralized Express error handler returning the standard error envelope.
 */
export const errorMiddleware = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.message, err.code, err.errors, err.data);
  }

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return sendError(res, 400, 'Format JSON pada request body tidak valid.', 'INVALID_JSON');
  }

  if (err?.code === 'ER_DUP_ENTRY') {
    return sendError(res, 409, 'Data duplikat melanggar batasan unik.', 'DUPLICATE_ENTRY');
  }

  if (err?.code === 'ER_NO_REFERENCED_ROW_2' || err?.code === 'ER_ROW_IS_REFERENCED_2') {
    return sendError(res, 422, 'Referensi data tidak valid.', 'INVALID_REFERENCE');
  }

  if (env.nodeEnv !== 'production') {
    console.error('[ErrorMiddleware]', err);
  }

  const message =
    env.nodeEnv === 'production'
      ? 'Terjadi kesalahan internal pada server.'
      : err?.message || 'Terjadi kesalahan internal pada server.';

  return sendError(res, 500, message, 'INTERNAL_ERROR');
};
