import {
  createInvoice,
  getInvoiceDetail,
  getInvoiceReceipt,
  listInvoices,
} from '../services/invoice.service.js';
import { sendSuccess } from '../utils/response.js';

/**
 * GET /api/v1/invoices
 */
export const getInvoices = async (req, res, next) => {
  try {
    const { q = '', status = 'Semua status', page = 1, limit = 20 } = req.query;
    const { invoices, meta } = await listInvoices({ q, status, page, limit });
    return sendSuccess(res, 200, 'Daftar tagihan berhasil dimuat.', invoices, meta);
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/v1/invoices
 */
export const postInvoice = async (req, res, next) => {
  try {
    const invoice = await createInvoice(req.body || {}, req.user?.id ?? null);
    return sendSuccess(res, 201, 'Tagihan berhasil dibuat.', invoice);
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/v1/invoices/:id
 */
export const getInvoiceById = async (req, res, next) => {
  try {
    const invoice = await getInvoiceDetail(req.params.id);
    return sendSuccess(res, 200, 'Detail tagihan berhasil dimuat.', invoice);
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/v1/invoices/:id/receipt
 */
export const getInvoiceReceiptData = async (req, res, next) => {
  try {
    const receipt = await getInvoiceReceipt(req.params.id);
    return sendSuccess(res, 200, 'Data struk digital berhasil disiapkan.', receipt);
  } catch (err) {
    return next(err);
  }
};
