import { pool } from '../config/database.js';

/**
 * Lists customers with optional search query on name or phone number, including invoice counts.
 */
export const findAllCustomers = async (searchQuery = '') => {
  const cleanQuery = typeof searchQuery === 'string' ? searchQuery.trim() : '';

  if (cleanQuery) {
    const pattern = `%${cleanQuery}%`;
    const [rows] = await pool.execute(
      `SELECT c.id, c.customer_name, c.phone_number, c.address,
              COUNT(i.id) AS invoice_count
       FROM customers c
       LEFT JOIN invoices i ON i.customer_id = c.id
       WHERE c.customer_name LIKE ? OR c.phone_number LIKE ?
       GROUP BY c.id
       ORDER BY c.id ASC`,
      [pattern, pattern]
    );
    return rows;
  }

  const [rows] = await pool.execute(
    `SELECT c.id, c.customer_name, c.phone_number, c.address,
            COUNT(i.id) AS invoice_count
     FROM customers c
     LEFT JOIN invoices i ON i.customer_id = c.id
     GROUP BY c.id
     ORDER BY c.id ASC`
  );
  return rows;
};

/**
 * Finds a single customer by numeric ID including invoice count.
 */
export const findCustomerById = async (id) => {
  const [rows] = await pool.execute(
    `SELECT c.id, c.customer_name, c.phone_number, c.address,
            COUNT(i.id) AS invoice_count
     FROM customers c
     LEFT JOIN invoices i ON i.customer_id = c.id
     WHERE c.id = ?
     GROUP BY c.id
     LIMIT 1`,
    [id]
  );
  return rows[0] || null;
};

/**
 * Inserts a new customer and returns the generated primary ID.
 */
export const insertCustomer = async ({ name, phone, address }) => {
  const [result] = await pool.execute(
    `INSERT INTO customers (customer_name, phone_number, address)
     VALUES (?, ?, ?)`,
    [name, phone, address]
  );
  return result.insertId;
};

/**
 * Updates an existing customer's name, phone, and address.
 */
export const updateCustomerById = async (id, { name, phone, address }) => {
  const [result] = await pool.execute(
    `UPDATE customers
     SET customer_name = ?, phone_number = ?, address = ?
     WHERE id = ?`,
    [name, phone, address, id]
  );
  return result.affectedRows;
};

/**
 * Lists all invoices belonging to a specific customer ID, newest first.
 */
export const findInvoicesByCustomerId = async (customerId) => {
  const [rows] = await pool.execute(
    `SELECT id, invoice_number, customer_id, customer_name, customer_phone,
            item_note, qty, unit_price, total_amount, paid_amount,
            invoice_date, due_date
     FROM invoices
     WHERE customer_id = ?
     ORDER BY invoice_date DESC, id DESC`,
    [customerId]
  );
  return rows;
};
