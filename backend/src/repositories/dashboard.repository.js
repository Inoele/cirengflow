import { pool } from '../config/database.js';

/**
 * Retrieves all invoice rows ordered newest-first for dashboard aggregation.
 */
export const findAllInvoicesForDashboard = async () => {
  const [rows] = await pool.execute(
    `SELECT id, invoice_number, customer_id, customer_name, customer_phone,
            item_note, qty, unit_price, total_amount, paid_amount,
            invoice_date, due_date
     FROM invoices
     ORDER BY invoice_date DESC, id DESC`
  );
  return rows;
};
