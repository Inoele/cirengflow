import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { findUserById, findUserByIdentifier } from '../repositories/auth.repository.js';
import { AppError } from '../utils/AppError.js';

const mapUserProfile = (row) => ({
  id: row.id,
  username: row.username,
  email: row.email,
  name: row.full_name,
  roleTitle: row.role_title,
  role: row.user_role,
});

/**
 * Authenticates admin credentials and issues a signed Bearer JWT.
 */
export const loginAdmin = async ({ identifier, password }) => {
  const errors = [];
  const cleanIdentifier = typeof identifier === 'string' ? identifier.trim() : '';
  const cleanPassword = typeof password === 'string' ? password : '';

  if (!cleanIdentifier) {
    errors.push({ field: 'identifier', message: 'Username atau email wajib diisi.' });
  }
  if (!cleanPassword) {
    errors.push({ field: 'password', message: 'Password wajib diisi.' });
  }
  if (errors.length > 0) {
    throw new AppError(422, 'Data login tidak lengkap.', 'VALIDATION_ERROR', errors);
  }

  const user = await findUserByIdentifier(cleanIdentifier);
  if (!user) {
    throw new AppError(401, 'Username/email atau password salah.', 'INVALID_CREDENTIALS');
  }

  const isPasswordValid = await bcrypt.compare(cleanPassword, user.password_hash);
  if (!isPasswordValid) {
    throw new AppError(401, 'Username/email atau password salah.', 'INVALID_CREDENTIALS');
  }

  if (Number(user.is_active) !== 1) {
    throw new AppError(403, 'Akun pengguna tidak aktif.', 'ACCOUNT_INACTIVE');
  }

  if (user.user_role !== 'admin') {
    throw new AppError(403, 'Akses ditolak untuk peran ini.', 'FORBIDDEN');
  }

  const token = jwt.sign(
    {
      sub: user.id,
      username: user.username,
      role: user.user_role,
    },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn }
  );

  return {
    token,
    tokenType: 'Bearer',
    expiresIn: env.jwt.expiresIn,
    user: mapUserProfile(user),
  };
};

/**
 * Loads the active authenticated admin profile.
 */
export const getActiveProfile = async (userId) => {
  const user = await findUserById(userId);
  if (!user) {
    throw new AppError(401, 'Sesi pengguna tidak valid.', 'UNAUTHORIZED');
  }
  if (Number(user.is_active) !== 1) {
    throw new AppError(403, 'Akun pengguna tidak aktif.', 'ACCOUNT_INACTIVE');
  }
  return mapUserProfile(user);
};
