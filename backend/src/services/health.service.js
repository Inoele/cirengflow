import { checkDatabase } from '../repositories/health.repository.js';
import { AppError } from '../utils/AppError.js';

/**
 * Checks application uptime and live MySQL pool connectivity.
 */
export const getHealthStatus = async () => {
  try {
    const isConnected = await checkDatabase();
    if (!isConnected) {
      throw new Error('Database ping returned unexpected result');
    }

    return {
      status: 'ok',
      database: 'connected',
      uptimeSeconds: Number(process.uptime().toFixed(2)),
      timestamp: new Date().toISOString(),
    };
  } catch (_error) {
    throw new AppError(
      503,
      'Koneksi database gagal.',
      'DB_UNAVAILABLE',
      null,
      {
        status: 'error',
        database: 'disconnected',
      }
    );
  }
};
