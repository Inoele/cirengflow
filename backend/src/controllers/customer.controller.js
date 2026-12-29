import {
  createCustomer,
  getCustomerDetail,
  getCustomerInvoiceHistory,
  listCustomers,
  updateCustomer,
} from '../services/customer.service.js';
import { sendSuccess } from '../utils/response.js';

/**
 * GET /api/v1/customers
 */
export const getCustomers = async (req, res, next) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const { customers, meta } = await listCustomers(q);
    return sendSuccess(res, 200, 'Daftar pelanggan berhasil dimuat.', customers, meta);
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/v1/customers
 */
export const postCustomer = async (req, res, next) => {
  try {
    const customer = await createCustomer(req.body || {});
    return sendSuccess(res, 201, 'Data pelanggan berhasil disimpan.', customer);
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/v1/customers/:id
 */
export const getCustomerById = async (req, res, next) => {
  try {
    const customer = await getCustomerDetail(req.params.id);
    return sendSuccess(res, 200, 'Detail pelanggan berhasil dimuat.', customer);
  } catch (err) {
    return next(err);
  }
};

/**
 * PUT /api/v1/customers/:id
 */
export const putCustomerById = async (req, res, next) => {
  try {
    const customer = await updateCustomer(req.params.id, req.body || {});
    return sendSuccess(res, 200, 'Data pelanggan berhasil diperbarui.', customer);
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/v1/customers/:id/invoices
 */
export const getCustomerInvoices = async (req, res, next) => {
  try {
    const history = await getCustomerInvoiceHistory(req.params.id);
    return sendSuccess(res, 200, 'Riwayat tagihan pelanggan berhasil dimuat.', history);
  } catch (err) {
    return next(err);
  }
};
