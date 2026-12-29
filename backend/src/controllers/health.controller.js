import { getHealthStatus } from '../services/health.service.js';
import { sendSuccess } from '../utils/response.js';

/**
 * GET /api/v1/health
 */
export const getHealth = async (_req, res, next) => {
  try {
    const health = await getHealthStatus();
    return sendSuccess(res, 200, 'Service sehat dan terhubung ke database.', health);
  } catch (err) {
    return next(err);
  }
};
