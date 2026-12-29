/**
 * Escapes a single CSV cell per RFC 4180 and guards against spreadsheet formula injection.
 */
export const escapeCsvCell = (value) => {
  if (value === null || value === undefined) return '';
  let str = String(value);

  // Guard string cells starting with spreadsheet formula trigger characters
  if (/^[=+\-@]/.test(str)) {
    str = `'${str}`;
  }

  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

/**
 * Generates CSV content matching frontend Reports export columns.
 */
export const buildInvoicesCsv = (invoices = []) => {
  const headers = [
    'Nomor Invoice',
    'Pelanggan',
    'Tanggal',
    'Jatuh Tempo',
    'Total',
    'Dibayar',
    'Sisa',
    'Status',
  ];

  const lines = [headers.map(escapeCsvCell).join(',')];

  for (const inv of invoices) {
    lines.push(
      [
        inv.id,
        inv.customer,
        inv.date,
        inv.due,
        inv.total,
        inv.paid,
        inv.remaining,
        inv.status,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  return lines.join('\n');
};
