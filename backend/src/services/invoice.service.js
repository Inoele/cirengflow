import { pool } from '../config/database.js';
import { getConfigs } from './config.service.js';
import {
  findAllInvoices,
  findCustomerSnapshotById,
  findInvoiceByNumber,
  findPaymentsByInvoiceId,
  getInvoicePrefixConfig,
  insertInvoice,
  lockInvoiceNumbersByPrefix,
} from '../repositories/invoice.repository.js';
import { AppError } from '../utils/AppError.js';
import { formatDateID, formatIDR, normalizePhone } from '../utils/formatters.js';
import {
  buildMonthlyInvoicePrefix,
  generateNextInvoiceNumber,
  isValidDateString,
} from '../utils/invoiceNumber.js';
import { getTodayDateString, mapInvoiceRow } from '../utils/invoiceStatus.js';

const ALLOWED_STATUS_FILTERS = new Set([
  'Semua status',
  'Belum dibayar',
  'Dibayar sebagian',
  'Lunas',
  'Terlambat',
]);

const DEFAULT_WHATSAPP_TEMPLATE =
  'Halo {{customer}}, berikut tagihan Rujak Cireng.\nNomor: {{id}}\nTotal: {{total}}\nSisa tagihan: {{remaining}}\nJatuh tempo: {{due}}.\nTerima kasih!';

const validateCreateInvoicePayload = (payload) => {
  const errors = [];
  const rawCustomerId = payload?.customerId;
  const hasCustomerId =
    rawCustomerId !== null && rawCustomerId !== undefined && String(rawCustomerId).trim() !== '';

  let customerId = null;
  if (hasCustomerId) {
    if (!/^\d+$/.test(String(rawCustomerId)) || Number(rawCustomerId) <= 0) {
      errors.push({ field: 'customerId', message: 'ID pelanggan tidak valid.' });
    } else {
      customerId = Number(rawCustomerId);
    }
  }

  const manualCustomerName =
    typeof payload?.customer === 'string' ? payload.customer.trim() : '';
  const manualCustomerPhone = normalizePhone(payload?.phone);

  if (!hasCustomerId && !manualCustomerName) {
    errors.push({
      field: 'customer',
      message: 'Nama pelanggan wajib diisi jika tidak memilih pelanggan terdaftar.',
    });
  } else if (manualCustomerName.length > 120) {
    errors.push({ field: 'customer', message: 'Nama pelanggan maksimal 120 karakter.' });
  }

  if (manualCustomerPhone.length > 20) {
    errors.push({ field: 'phone', message: 'Nomor WhatsApp maksimal 20 digit.' });
  }

  const note = typeof payload?.note === 'string' ? payload.note.trim() : '';
  if (!note) {
    errors.push({ field: 'note', message: 'Keterangan pesanan wajib diisi.' });
  }

  const qty = Number(payload?.qty);
  if (!Number.isInteger(qty) || qty < 1) {
    errors.push({ field: 'qty', message: 'Jumlah pesanan minimal 1 (bilangan bulat).' });
  }

  const price = Number(payload?.price);
  if (!Number.isInteger(price) || price < 0) {
    errors.push({ field: 'price', message: 'Harga satuan harus bilangan bulat >= 0.' });
  }

  const today = getTodayDateString();
  const date = payload?.date ? String(payload.date).trim() : today;
  const due = payload?.due ? String(payload.due).trim() : date;

  if (!isValidDateString(date)) {
    errors.push({ field: 'date', message: 'Tanggal tagihan harus berformat YYYY-MM-DD.' });
  }
  if (!isValidDateString(due)) {
    errors.push({ field: 'due', message: 'Tanggal jatuh tempo harus berformat YYYY-MM-DD.' });
  }
  if (isValidDateString(date) && isValidDateString(due) && due < date) {
    errors.push({
      field: 'due',
      message: 'Tanggal jatuh tempo tidak boleh lebih awal dari tanggal tagihan.',
    });
  }

  if (errors.length > 0) {
    throw new AppError(422, 'Validasi pembuatan tagihan gagal.', 'VALIDATION_ERROR', errors);
  }

  return {
    customerId,
    manualCustomerName,
    manualCustomerPhone,
    note,
    qty,
    price,
    total: qty * price,
    date,
    due,
  };
};

/**
 * Lists invoices with search query, computed status filter, and pagination.
 */
export const listInvoices = async ({ q = '', status = 'Semua status', page = 1, limit = 20 }) => {
  const statusFilter = status || 'Semua status';
  if (!ALLOWED_STATUS_FILTERS.has(statusFilter)) {
    throw new AppError(422, 'Filter status tidak valid.', 'VALIDATION_ERROR', [
      { field: 'status', message: `Status '${statusFilter}' tidak dikenali.` },
    ]);
  }

  const parsedPage = Number.isInteger(Number(page)) && Number(page) >= 1 ? Number(page) : 1;
  const parsedLimitRaw = Number.isInteger(Number(limit)) && Number(limit) >= 1 ? Number(limit) : 20;
  const parsedLimit = Math.min(100, parsedLimitRaw);

  const today = getTodayDateString();
  const rows = await findAllInvoices(q);
  const mapped = rows.map((row) => mapInvoiceRow(row, today));

  const filtered =
    statusFilter === 'Semua status'
      ? mapped
      : mapped.filter((inv) => inv.status === statusFilter);

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / parsedLimit));
  const offset = (parsedPage - 1) * parsedLimit;
  const items = filtered.slice(offset, offset + parsedLimit);

  return {
    invoices: items,
    meta: {
      page: parsedPage,
      limit: parsedLimit,
      totalItems,
      totalPages,
    },
  };
};

/**
 * Creates a new invoice within an atomic transaction (including sequential INV-YYMM-XXX generation).
 */
export const createInvoice = async (payload, createdByUserId = null) => {
  const clean = validateCreateInvoicePayload(payload);
  const today = getTodayDateString();

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    let customerName = clean.manualCustomerName;
    let customerPhone = clean.manualCustomerPhone;

    if (clean.customerId !== null) {
      const customerRow = await findCustomerSnapshotById(connection, clean.customerId);
      if (!customerRow) {
        throw new AppError(404, 'Pelanggan tidak ditemukan.', 'CUSTOMER_NOT_FOUND');
      }
      customerName = customerRow.customer_name;
      customerPhone = customerRow.phone_number || '';
    }

    const prefix = await getInvoicePrefixConfig(connection);
    const monthlyPrefix = buildMonthlyInvoicePrefix(prefix, clean.date);
    const existingNumbers = await lockInvoiceNumbersByPrefix(connection, monthlyPrefix);
    const invoiceNumber = generateNextInvoiceNumber(monthlyPrefix, existingNumbers);

    await insertInvoice(connection, {
      invoiceNumber,
      customerId: clean.customerId,
      customerName,
      customerPhone,
      note: clean.note,
      qty: clean.qty,
      price: clean.price,
      total: clean.total,
      date: clean.date,
      due: clean.due,
      createdBy: createdByUserId,
    });

    await connection.commit();

    return {
      ...mapInvoiceRow(
        {
          invoice_number: invoiceNumber,
          customer_id: clean.customerId,
          customer_name: customerName,
          customer_phone: customerPhone,
          item_note: clean.note,
          qty: clean.qty,
          unit_price: clean.price,
          total_amount: clean.total,
          paid_amount: 0,
          invoice_date: clean.date,
          due_date: clean.due,
        },
        today
      ),
      payments: [],
    };
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
};

/**
 * Fetches full invoice details including payment history array.
 */
export const getInvoiceDetail = async (invoiceNumber) => {
  const cleanNumber = String(invoiceNumber ?? '').trim();
  if (!cleanNumber) {
    throw new AppError(400, 'Nomor tagihan tidak valid.', 'INVALID_INVOICE_ID');
  }

  const row = await findInvoiceByNumber(cleanNumber);
  if (!row) {
    throw new AppError(404, 'Tagihan tidak ditemukan.', 'INVOICE_NOT_FOUND');
  }

  const today = getTodayDateString();
  const paymentRows = await findPaymentsByInvoiceId(row.id);

  return {
    ...mapInvoiceRow(row, today),
    payments: paymentRows.map((p) => ({
      id: Number(p.id),
      amount: Number(p.amount),
      date: p.payment_date,
      method: p.payment_method,
    })),
  };
};

/**
 * Builds structured digital receipt data and manual-attachment WhatsApp click-to-chat URL.
 */
export const getInvoiceReceipt = async (invoiceNumber) => {
  const cleanNumber = String(invoiceNumber ?? '').trim();
  if (!cleanNumber) {
    throw new AppError(400, 'Nomor tagihan tidak valid.', 'INVALID_INVOICE_ID');
  }

  const row = await findInvoiceByNumber(cleanNumber);
  if (!row) {
    throw new AppError(404, 'Tagihan tidak ditemukan.', 'INVOICE_NOT_FOUND');
  }

  const today = getTodayDateString();
  const invoice = mapInvoiceRow(row, today);
  const configs = await getConfigs();

  const template = String(configs.whatsapp_template || DEFAULT_WHATSAPP_TEMPLATE).replace(
    /\\n/g,
    '\n'
  );
  const whatsappText = template
    .replaceAll('{{customer}}', invoice.customer)
    .replaceAll('{{id}}', invoice.id)
    .replaceAll('{{total}}', formatIDR(invoice.total))
    .replaceAll('{{remaining}}', formatIDR(invoice.remaining))
    .replaceAll('{{due}}', formatDateID(invoice.due));

  const cleanPhone = normalizePhone(invoice.phone);
  const waMeUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(whatsappText)}`;

  return {
    business: {
      name: configs.business_name || 'RUJAK CIRENG',
      subtitle: configs.receipt_subtitle || 'INVOICE DIGITAL',
      footer:
        configs.receipt_footer ||
        'Terima kasih telah berbelanja di Rujak Cireng. Simpan struk ini sebagai bukti tagihan Anda.',
    },
    invoice: {
      id: invoice.id,
      customer: invoice.customer,
      phone: invoice.phone,
      note: invoice.note,
      qty: invoice.qty,
      price: invoice.price,
      total: invoice.total,
      paid: invoice.paid,
      remaining: invoice.remaining,
      date: invoice.date,
      due: invoice.due,
      status: invoice.status,
    },
    whatsapp: {
      phone: cleanPhone,
      text: whatsappText,
      waMeUrl,
      manualAttachmentRequired: true,
    },
  };
};
