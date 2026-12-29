import { getConfigs, updateConfigs } from '../services/config.service.js';
import { sendSuccess } from '../utils/response.js';

/**
 * GET /api/v1/configs
 */
export const listConfigs = async (_req, res, next) => {
  try {
    const configs = await getConfigs();
    return sendSuccess(res, 200, 'Konfigurasi workspace berhasil dimuat.', configs);
  } catch (err) {
    return next(err);
  }
};

/**
 * PUT /api/v1/configs
 */
export const putConfigs = async (req, res, next) => {
  try {
    const updated = await updateConfigs(req.body);
    return sendSuccess(res, 200, 'Konfigurasi workspace berhasil diperbarui.', updated);
  } catch (err) {
    return next(err);
  }
};
