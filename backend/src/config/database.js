import mysql from 'mysql2/promise';
import { env } from './env.js';

export const pool = mysql.createPool({
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  allowPublicKeyRetrieval: true,
  database: env.db.database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  // Keep DATE values as 'YYYY-MM-DD' strings without JS timezone shifts
  dateStrings: true,
  // Keep integer IDR values as JS numbers rather than strings
  bigNumberStrings: false,
  charset: 'utf8mb4',
});

/**
 * Verifies MySQL pool connectivity with a lightweight parameterized ping.
 */
export const pingDatabase = async () => {
  const [rows] = await pool.execute('SELECT 1 AS db_ok');
  return rows;
};

/**
 * Gracefully closes all connections in the pool.
 */
export const closePool = async () => {
  await pool.end();
};
