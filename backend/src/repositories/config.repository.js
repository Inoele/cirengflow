import { pool } from '../config/database.js';

/**
 * Fetches all workspace configuration rows.
 */
export const findAllConfigs = async () => {
  const [rows] = await pool.execute(
    `SELECT config_key, config_value
     FROM app_configs
     ORDER BY id ASC`
  );
  return rows;
};

/**
 * Updates or inserts configuration entries atomically within a transaction.
 */
export const upsertConfigEntries = async (entries) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    for (const [key, value] of entries) {
      await connection.execute(
        `INSERT INTO app_configs (config_key, config_value)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE config_value = VALUES(config_value)`,
        [key, value]
      );
    }

    await connection.commit();
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
};
