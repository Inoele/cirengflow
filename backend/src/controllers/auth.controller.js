import { getActiveProfile, loginAdmin } from '../services/auth.service.js';
import { sendSuccess } from '../utils/response.js';

/**
 * POST /api/v1/auth/login
 */
export const login = async (req, res, next) => {
  try {
    const result = await loginAdmin(req.body || {});
    return sendSuccess(res, 200, 'Login berhasil.', result);
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/v1/auth/me
 */
export const me = async (req, res, next) => {
  try {
    const profile = await getActiveProfile(req.user.id);
    return sendSuccess(res, 200, 'Profil pengguna aktif.', profile);
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/v1/auth/logout
 */
export const logout = (_req, res) => {
  return sendSuccess(res, 200, 'Logout berhasil. Hapus token pada sisi klien.', null);
};
