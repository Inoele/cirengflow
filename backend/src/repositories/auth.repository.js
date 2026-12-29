import { pool } from '../config/database.js';

/**
 * Finds a user record (including password_hash for login verification) by username or email.
 */
export const findUserByIdentifier = async (identifier) => {
  const [rows] = await pool.execute(
    `SELECT id, username, email, password_hash, full_name, role_title, user_role, is_active
     FROM users
     WHERE username = ? OR email = ?
     LIMIT 1`,
    [identifier, identifier]
  );
  return rows[0] || null;
};

/**
 * Finds a user profile by primary id without returning password_hash.
 */
export const findUserById = async (id) => {
  const [rows] = await pool.execute(
    `SELECT id, username, email, full_name, role_title, user_role, is_active
     FROM users
     WHERE id = ?
     LIMIT 1`,
    [id]
  );
  return rows[0] || null;
};
