import { getPaymentsOverview, recordInvoicePayment } from '../services/payment.service.js';
import { sendSuccess } from '../utils/response.js';

/**
 * GET /api/v1/payments
 */
export const getPayments = async (_req, res, next) => {
  try {
    const overview = await getPaymentsOverview();
    return sendSuccess(res, 200, 'Data pembayaran berhasil dimuat.', overview);
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/v1/invoices/:id/payments
 */
export const postInvoicePayment = async (req, res, next) => {
  try {
    const result = await recordInvoicePayment(
      req.params.id,
      req.body || {},
      req.user?.id ?? null
    );
    return sendSuccess(res, 201, 'Pembayaran berhasil dicatat.', result);
  } catch (err) {
    return next(err);
  }
};
