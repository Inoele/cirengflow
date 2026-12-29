import { pingDatabase } from '../config/database.js';

/**
 * Executes a lightweight ping query against the MySQL pool.
 */
export const checkDatabase = async () => {
  const rows = await pingDatabase();
  return Array.isArray(rows) && rows.length > 0 && rows[0].db_ok === 1;
};
