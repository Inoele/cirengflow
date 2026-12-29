import { findInvoicesForReport } from '../repositories/report.repository.js';
import { AppError } from '../utils/AppError.js';
import { buildInvoicesCsv } from '../utils/csv.js';
import { isValidDateString } from '../utils/invoiceNumber.js';
import { getTodayDateString, mapInvoiceRow } from '../utils/invoiceStatus.js';

const validateReportQuery = (query = {}) => {
  const period = typeof query.period === 'string' && query.period.trim()
    ? query.period.trim()
    : 'all';

  if (period !== 'all' && period !== 'range') {
    throw new AppError(422, 'Parameter periode laporan tidak valid.', 'VALIDATION_ERROR', [
      { field: 'period', message: "Periode harus bernilai 'all' atau 'range'." },
    ]);
  }

  if (period === 'all') {
    return { period: 'all', start: null, end: null };
  }

  const errors = [];
  const start = typeof query.start === 'string' ? query.start.trim() : '';
  const end = typeof query.end === 'string' ? query.end.trim() : '';

  if (!isValidDateString(start)) {
    errors.push({ field: 'start', message: 'Tanggal mulai (start) wajib berformat YYYY-MM-DD.' });
  }
  if (!isValidDateString(end)) {
    errors.push({ field: 'end', message: 'Tanggal akhir (end) wajib berformat YYYY-MM-DD.' });
  }
  if (isValidDateString(start) && isValidDateString(end) && end < start) {
    errors.push({
      field: 'end',
      message: 'Tanggal akhir tidak boleh lebih awal dari tanggal mulai.',
    });
  }

  if (errors.length > 0) {
    throw new AppError(422, 'Parameter rentang tanggal laporan tidak valid.', 'VALIDATION_ERROR', errors);
  }

  return { period: 'range', start, end };
};

/**
 * Generates business report summary and invoice breakdown for the requested period.
 */
export const getReportSummary = async (query = {}) => {
  const { period, start, end } = validateReportQuery(query);
  const today = getTodayDateString();
  const rows = await findInvoicesForReport({ period, start, end });

  let totalAmount = 0;
  let totalPaid = 0;
  let overdueCount = 0;

  const invoices = rows.map((row) => {
    const mapped = mapInvoiceRow(row, today);
    totalAmount += mapped.total;
    totalPaid += mapped.paid;
    if (mapped.status === 'Terlambat') {
      overdueCount += 1;
    }

    return {
      id: mapped.id,
      customer: mapped.customer,
      date: mapped.date,
      due: mapped.due,
      total: mapped.total,
      paid: mapped.paid,
      remaining: mapped.remaining,
      status: mapped.status,
    };
  });

  return {
    period,
    start,
    end,
    summary: {
      invoiceCount: invoices.length,
      totalAmount,
      totalPaid,
      totalRemaining: Math.max(0, totalAmount - totalPaid),
      overdueCount,
    },
    invoices,
  };
};

/**
 * Generates CSV string for report export.
 */
export const generateReportCsv = async (query = {}) => {
  const report = await getReportSummary(query);
  return buildInvoicesCsv(report.invoices);
};
