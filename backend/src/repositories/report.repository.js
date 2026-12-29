import { pool } from '../config/database.js';

/**
 * Retrieves invoices for reporting either across all dates or within an inclusive date range.
 */
export const findInvoicesForReport = async ({ period = 'all', start = null, end = null }) => {
  if (period === 'range') {
    const [rows] = await pool.execute(
      `SELECT id, invoice_number, customer_id, customer_name, customer_phone,
              item_note, qty, unit_price, total_amount, paid_amount,
              invoice_date, due_date
       FROM invoices
       WHERE invoice_date >= ? AND invoice_date <= ?
       ORDER BY invoice_date DESC, id DESC`,
      [start, end]
    );
    return rows;
  }

  const [rows] = await pool.execute(
    `SELECT id, invoice_number, customer_id, customer_name, customer_phone,
            item_note, qty, unit_price, total_amount, paid_amount,
            invoice_date, due_date
     FROM invoices
     ORDER BY invoice_date DESC, id DESC`
  );
  return rows;
};
