import { getDashboardSummary } from '../services/dashboard.service.js';
import { sendSuccess } from '../utils/response.js';

/**
 * GET /api/v1/dashboard
 */
export const getDashboard = async (_req, res, next) => {
  try {
    const dashboard = await getDashboardSummary();
    return sendSuccess(res, 200, 'Ringkasan dashboard berhasil dimuat.', dashboard);
  } catch (err) {
    return next(err);
  }
};
