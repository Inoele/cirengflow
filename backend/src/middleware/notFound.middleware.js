import { AppError } from '../utils/AppError.js';

/**
 * Forwards unmatched routes as a standardized 404 AppError.
 */
export const notFoundMiddleware = (req, _res, next) => {
  next(
    new AppError(
      404,
      `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`,
      'NOT_FOUND'
    )
  );
};
