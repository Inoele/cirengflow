import { pool } from '../config/database.js';

/**
 * Lists invoices filtered optionally by invoice_number or customer_name substring.
 */
export const findAllInvoices = async (searchQuery = '') => {
  const cleanQuery = typeof searchQuery === 'string' ? searchQuery.trim() : '';

  if (cleanQuery) {
    const pattern = `%${cleanQuery}%`;
    const [rows] = await pool.execute(
      `SELECT id, invoice_number, customer_id, customer_name, customer_phone,
              item_note, qty, unit_price, total_amount, paid_amount,
              invoice_date, due_date
       FROM invoices
       WHERE invoice_number LIKE ? OR customer_name LIKE ?
       ORDER BY invoice_date DESC, id DESC`,
      [pattern, pattern]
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

/**
 * Finds a single invoice by its public invoice_number.
 */
export const findInvoiceByNumber = async (invoiceNumber) => {
  const [rows] = await pool.execute(
    `SELECT id, invoice_number, customer_id, customer_name, customer_phone,
            item_note, qty, unit_price, total_amount, paid_amount,
            invoice_date, due_date
     FROM invoices
     WHERE invoice_number = ?
     LIMIT 1`,
    [invoiceNumber]
  );
  return rows[0] || null;
};

/**
 * Finds all payments linked to an internal numeric invoice id.
 */
export const findPaymentsByInvoiceId = async (internalInvoiceId) => {
  const [rows] = await pool.execute(
    `SELECT id, amount, payment_date, payment_method
     FROM payments
     WHERE invoice_id = ?
     ORDER BY payment_date ASC, id ASC`,
    [internalInvoiceId]
  );
  return rows;
};

/**
 * Fetches invoice_prefix config value (or default 'INV') using a transaction connection.
 */
export const getInvoicePrefixConfig = async (connection) => {
  const [rows] = await connection.execute(
    `SELECT config_value
     FROM app_configs
     WHERE config_key = ?
     LIMIT 1`,
    ['invoice_prefix']
  );
  return rows[0]?.config_value || 'INV';
};

/**
 * Finds customer snapshot info by id inside an active transaction.
 */
export const findCustomerSnapshotById = async (connection, customerId) => {
  const [rows] = await connection.execute(
    `SELECT id, customer_name, phone_number
     FROM customers
     WHERE id = ?
     LIMIT 1`,
    [customerId]
  );
  return rows[0] || null;
};

/**
 * Locks existing invoice numbers matching a monthly prefix for safe sequential generation.
 */
export const lockInvoiceNumbersByPrefix = async (connection, monthlyPrefix) => {
  const [rows] = await connection.execute(
    `SELECT invoice_number
     FROM invoices
     WHERE invoice_number LIKE ?
     FOR UPDATE`,
    [`${monthlyPrefix}%`]
  );
  return rows.map((r) => r.invoice_number);
};

/**
 * Inserts a new invoice record inside an active transaction.
 */
export const insertInvoice = async (connection, payload) => {
  const [result] = await connection.execute(
    `INSERT INTO invoices (
       invoice_number, customer_id, customer_name, customer_phone,
       item_note, qty, unit_price, total_amount, paid_amount,
       invoice_date, due_date, created_by
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)`,
    [
      payload.invoiceNumber,
      payload.customerId,
      payload.customerName,
      payload.customerPhone,
      payload.note,
      payload.qty,
      payload.price,
      payload.total,
      payload.date,
      payload.due,
      payload.createdBy,
    ]
  );
  return result.insertId;
};
