import { pool } from '../config/database.js';
import {
  findAllPaymentHistory,
  findUnpaidInvoices,
  insertPayment,
  lockInvoiceByNumberForUpdate,
  updateInvoicePaidAmount,
} from '../repositories/payment.repository.js';
import { AppError } from '../utils/AppError.js';
import { isValidDateString } from '../utils/invoiceNumber.js';
import { getTodayDateString, mapInvoiceRow } from '../utils/invoiceStatus.js';

export const ALLOWED_PAYMENT_METHODS = new Set([
  'Transfer bank',
  'QRIS',
  'Tunai',
  'E-wallet',
  'Lainnya',
]);

const validatePaymentPayload = (payload) => {
  const errors = [];

  const amount = Number(payload?.amount);
  if (!Number.isInteger(amount) || amount < 1) {
    errors.push({
      field: 'amount',
      message: 'Nominal pembayaran harus bilangan bulat minimal 1.',
    });
  }

  const today = getTodayDateString();
  const date = payload?.date ? String(payload.date).trim() : today;
  if (!isValidDateString(date)) {
    errors.push({
      field: 'date',
      message: 'Tanggal pembayaran harus berformat YYYY-MM-DD.',
    });
  }

  const method = typeof payload?.method === 'string' ? payload.method.trim() : '';
  if (!ALLOWED_PAYMENT_METHODS.has(method)) {
    errors.push({
      field: 'method',
      message:
        'Metode pembayaran harus salah satu dari: Transfer bank, QRIS, Tunai, E-wallet, Lainnya.',
    });
  }

  if (errors.length > 0) {
    throw new AppError(422, 'Validasi data pembayaran gagal.', 'VALIDATION_ERROR', errors);
  }

  return { amount, date, method };
};

/**
 * Returns payment summary metrics, unpaid invoices list, and payment history entries.
 */
export const getPaymentsOverview = async () => {
  const today = getTodayDateString();
  const [historyRows, unpaidRows] = await Promise.all([
    findAllPaymentHistory(),
    findUnpaidInvoices(),
  ]);

  const history = historyRows.map((row) => ({
    id: Number(row.id),
    invoiceId: row.invoice_number,
    customer: row.customer_name,
    date: row.payment_date,
    method: row.payment_method,
    amount: Number(row.amount),
  }));

  const unpaidInvoices = unpaidRows.map((row) => {
    const mapped = mapInvoiceRow(row, today);
    return {
      id: mapped.id,
      customer: mapped.customer,
      total: mapped.total,
      paid: mapped.paid,
      remaining: mapped.remaining,
      due: mapped.due,
      status: mapped.status,
    };
  });

  const totalReceived = history.reduce((sum, item) => sum + item.amount, 0);

  return {
    summary: {
      totalTransactions: history.length,
      totalReceived,
      pendingInvoicesCount: unpaidInvoices.length,
    },
    unpaidInvoices,
    history,
  };
};

/**
 * Records a partial or full payment atomically using FOR UPDATE row locking.
 */
export const recordInvoicePayment = async (invoiceNumber, payload, createdByUserId = null) => {
  const cleanNumber = String(invoiceNumber ?? '').trim();
  if (!cleanNumber) {
    throw new AppError(400, 'Nomor tagihan tidak valid.', 'INVALID_INVOICE_ID');
  }

  const clean = validatePaymentPayload(payload);
  const today = getTodayDateString();

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const invoiceRow = await lockInvoiceByNumberForUpdate(connection, cleanNumber);
    if (!invoiceRow) {
      throw new AppError(404, 'Tagihan tidak ditemukan.', 'INVOICE_NOT_FOUND');
    }

    const total = Number(invoiceRow.total_amount);
    const currentPaid = Number(invoiceRow.paid_amount);
    const remaining = Math.max(0, total - currentPaid);

    if (remaining <= 0) {
      throw new AppError(422, 'Tagihan ini sudah lunas.', 'INVOICE_ALREADY_PAID');
    }

    if (clean.amount > remaining) {
      throw new AppError(
        422,
        'Nominal pembayaran melebihi sisa tagihan.',
        'PAYMENT_EXCEEDS_REMAINING',
        [
          {
            field: 'amount',
            message: `Maksimal pembayaran yang dapat dicatat adalah ${remaining}`,
          },
        ]
      );
    }

    const paymentId = await insertPayment(connection, {
      internalInvoiceId: invoiceRow.id,
      amount: clean.amount,
      paymentDate: clean.date,
      paymentMethod: clean.method,
      createdBy: createdByUserId,
    });

    const nextPaid = currentPaid + clean.amount;
    await updateInvoicePaidAmount(connection, invoiceRow.id, nextPaid);

    await connection.commit();

    const updatedInvoice = mapInvoiceRow(
      {
        ...invoiceRow,
        paid_amount: nextPaid,
      },
      today
    );

    return {
      payment: {
        id: paymentId,
        invoiceId: invoiceRow.invoice_number,
        amount: clean.amount,
        date: clean.date,
        method: clean.method,
      },
      invoice: updatedInvoice,
    };
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
};
