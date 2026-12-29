import {
  findAllCustomers,
  findCustomerById,
  findInvoicesByCustomerId,
  insertCustomer,
  updateCustomerById,
} from '../repositories/customer.repository.js';
import { AppError } from '../utils/AppError.js';
import { normalizePhone } from '../utils/formatters.js';
import { getTodayDateString, mapInvoiceRow } from '../utils/invoiceStatus.js';

const parseCustomerId = (rawId) => {
  if (!/^\d+$/.test(String(rawId ?? ''))) {
    throw new AppError(400, 'ID pelanggan tidak valid.', 'INVALID_CUSTOMER_ID');
  }
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new AppError(400, 'ID pelanggan tidak valid.', 'INVALID_CUSTOMER_ID');
  }
  return id;
};

const validateCustomerPayload = (payload) => {
  const errors = [];
  const name = typeof payload?.name === 'string' ? payload.name.trim() : '';
  const phone = normalizePhone(payload?.phone);
  const address = typeof payload?.address === 'string' ? payload.address.trim() : '';

  if (!name) {
    errors.push({ field: 'name', message: 'Nama pelanggan wajib diisi.' });
  } else if (name.length > 120) {
    errors.push({ field: 'name', message: 'Nama pelanggan maksimal 120 karakter.' });
  }

  if (!phone) {
    errors.push({ field: 'phone', message: 'Nomor WhatsApp wajib diisi.' });
  } else if (phone.length < 8 || phone.length > 20) {
    errors.push({
      field: 'phone',
      message: 'Nomor WhatsApp harus terdiri dari 8 hingga 20 digit angka.',
    });
  }

  if (address.length > 255) {
    errors.push({ field: 'address', message: 'Alamat maksimal 255 karakter.' });
  }

  if (errors.length > 0) {
    throw new AppError(422, 'Validasi data pelanggan gagal.', 'VALIDATION_ERROR', errors);
  }

  return { name, phone, address };
};

const mapCustomerRow = (row) => ({
  id: Number(row.id),
  name: row.customer_name,
  phone: row.phone_number,
  address: row.address || '',
  invoiceCount: Number(row.invoice_count || 0),
});

/**
 * Lists customers with optional search query on name or phone.
 */
export const listCustomers = async (searchQuery = '') => {
  const rows = await findAllCustomers(searchQuery);
  const customers = rows.map(mapCustomerRow);
  return {
    customers,
    meta: { totalItems: customers.length },
  };
};

/**
 * Retrieves a single customer profile.
 */
export const getCustomerDetail = async (rawId) => {
  const id = parseCustomerId(rawId);
  const row = await findCustomerById(id);
  if (!row) {
    throw new AppError(404, 'Pelanggan tidak ditemukan.', 'CUSTOMER_NOT_FOUND');
  }
  return mapCustomerRow(row);
};

/**
 * Creates a new customer record.
 */
export const createCustomer = async (payload) => {
  const clean = validateCustomerPayload(payload);
  const id = await insertCustomer(clean);
  return {
    id,
    name: clean.name,
    phone: clean.phone,
    address: clean.address,
    invoiceCount: 0,
  };
};

/**
 * Updates an existing customer record.
 */
export const updateCustomer = async (rawId, payload) => {
  const id = parseCustomerId(rawId);
  const existing = await findCustomerById(id);
  if (!existing) {
    throw new AppError(404, 'Pelanggan tidak ditemukan.', 'CUSTOMER_NOT_FOUND');
  }

  const clean = validateCustomerPayload(payload);
  await updateCustomerById(id, clean);

  return {
    id,
    name: clean.name,
    phone: clean.phone,
    address: clean.address,
  };
};

/**
 * Retrieves a customer's profile, transaction summary, and invoice history.
 */
export const getCustomerInvoiceHistory = async (rawId) => {
  const id = parseCustomerId(rawId);
  const customerRow = await findCustomerById(id);
  if (!customerRow) {
    throw new AppError(404, 'Pelanggan tidak ditemukan.', 'CUSTOMER_NOT_FOUND');
  }

  const today = getTodayDateString();
  const invoiceRows = await findInvoicesByCustomerId(id);
  const invoices = invoiceRows.map((row) => mapInvoiceRow(row, today));
  const totalTransaction = invoices.reduce((sum, inv) => sum + inv.total, 0);

  return {
    customer: {
      id: Number(customerRow.id),
      name: customerRow.customer_name,
      phone: customerRow.phone_number,
      address: customerRow.address || '',
    },
    summary: {
      invoiceCount: invoices.length,
      totalTransaction,
    },
    invoices,
  };
};
