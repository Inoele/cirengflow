import { pool } from '../config/database.js';

/**
 * Lists all recorded payments joined with invoice number and customer name, newest first.
 */
export const findAllPaymentHistory = async () => {
  const [rows] = await pool.execute(
    `SELECT p.id, p.amount, p.payment_date, p.payment_method,
            i.invoice_number, i.customer_name
     FROM payments p
     INNER JOIN invoices i ON i.id = p.invoice_id
     ORDER BY p.payment_date DESC, p.id DESC`
  );
  return rows;
};

/**
 * Lists invoices that still have an unpaid remaining balance.
 */
export const findUnpaidInvoices = async () => {
  const [rows] = await pool.execute(
    `SELECT id, invoice_number, customer_id, customer_name, customer_phone,
            item_note, qty, unit_price, total_amount, paid_amount,
            invoice_date, due_date
     FROM invoices
     WHERE paid_amount < total_amount
     ORDER BY due_date ASC, id ASC`
  );
  return rows;
};

/**
 * Locks a single invoice row by invoice_number for atomic payment recording.
 */
export const lockInvoiceByNumberForUpdate = async (connection, invoiceNumber) => {
  const [rows] = await connection.execute(
    `SELECT id, invoice_number, customer_id, customer_name, customer_phone,
            item_note, qty, unit_price, total_amount, paid_amount,
            invoice_date, due_date
     FROM invoices
     WHERE invoice_number = ?
     LIMIT 1
     FOR UPDATE`,
    [invoiceNumber]
  );
  return rows[0] || null;
};

/**
 * Inserts a new payment row inside an active transaction.
 */
export const insertPayment = async (
  connection,
  { internalInvoiceId, amount, paymentDate, paymentMethod, createdBy }
) => {
  const [result] = await connection.execute(
    `INSERT INTO payments (invoice_id, amount, payment_date, payment_method, created_by)
     VALUES (?, ?, ?, ?, ?)`,
    [internalInvoiceId, amount, paymentDate, paymentMethod, createdBy]
  );
  return result.insertId;
};

/**
 * Updates paid_amount on an invoice inside an active transaction.
 */
export const updateInvoicePaidAmount = async (connection, internalInvoiceId, nextPaidAmount) => {
  await connection.execute(
    `UPDATE invoices
     SET paid_amount = ?
     WHERE id = ?`,
    [nextPaidAmount, internalInvoiceId]
  );
};
