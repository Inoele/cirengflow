/**
 * Returns today's date in YYYY-MM-DD using Asia/Jakarta timezone.
 */
export const getTodayDateString = () => {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
};

/**
 * Computes derived invoice status per docs/SOT.md Section 5 precedence:
 * 1. paid >= total => 'Lunas'
 * 2. paid > 0      => 'Dibayar sebagian'
 * 3. due < today   => 'Terlambat'
 * 4. otherwise     => 'Belum dibayar'
 */
export const computeInvoiceStatus = ({ total, paid, due }, today = getTodayDateString()) => {
  const totalNum = Number(total || 0);
  const paidNum = Number(paid || 0);

  if (paidNum >= totalNum) return 'Lunas';
  if (paidNum > 0) return 'Dibayar sebagian';
  if (String(due) < String(today)) return 'Terlambat';
  return 'Belum dibayar';
};

/**
 * Maps a raw SQL row from the invoices table into the frontend-aligned JSON shape.
 */
export const mapInvoiceRow = (row, today = getTodayDateString()) => {
  const total = Number(row.total_amount);
  const paid = Number(row.paid_amount);
  const remaining = Math.max(0, total - paid);

  return {
    id: row.invoice_number,
    customerId: row.customer_id ?? null,
    customer: row.customer_name,
    phone: row.customer_phone || '',
    note: row.item_note,
    qty: Number(row.qty),
    price: Number(row.unit_price),
    total,
    paid,
    remaining,
    date: row.invoice_date,
    due: row.due_date,
    status: computeInvoiceStatus({ total, paid, due: row.due_date }, today),
  };
};
