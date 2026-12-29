import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { getActiveProfile } from '../services/auth.service.js';
import { AppError } from '../utils/AppError.js';

/**
 * Verifies Bearer JWT token and attaches active admin profile to req.user.
 */
export const authenticate = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const [scheme, token] = authHeader.split(' ');

    if (scheme !== 'Bearer' || !token) {
      throw new AppError(401, 'Token autentikasi diperlukan.', 'UNAUTHORIZED');
    }

    let decoded;
    try {
      decoded = jwt.verify(token, env.jwt.secret);
    } catch (jwtErr) {
      const message =
        jwtErr.name === 'TokenExpiredError'
          ? 'Sesi login telah berakhir. Silakan login kembali.'
          : 'Token autentikasi tidak valid.';
      throw new AppError(401, message, 'UNAUTHORIZED');
    }

    const userId = Number(decoded.sub);
    if (!Number.isInteger(userId) || userId <= 0) {
      throw new AppError(401, 'Payload token tidak valid.', 'UNAUTHORIZED');
    }

    const user = await getActiveProfile(userId);
    if (user.role !== 'admin') {
      throw new AppError(403, 'Akses ditolak.', 'FORBIDDEN');
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
};
