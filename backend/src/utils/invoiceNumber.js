/**
 * Validates that a string is a real calendar date in YYYY-MM-DD format.
 */
export const isValidDateString = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
};

/**
 * Builds the monthly invoice prefix e.g. 'INV-2610-' from prefix 'INV' and '2026-10-31'.
 */
export const buildMonthlyInvoicePrefix = (prefix = 'INV', dateStr) => {
  const cleanPrefix = String(prefix || 'INV').trim().toUpperCase() || 'INV';
  const yy = dateStr.slice(2, 4);
  const mm = dateStr.slice(5, 7);
  return `${cleanPrefix}-${yy}${mm}-`;
};

/**
 * Computes the next 3-digit (or wider) sequence invoice number given existing numbers sharing the prefix.
 */
export const generateNextInvoiceNumber = (monthlyPrefix, existingNumbers = []) => {
  let maxSeq = 0;
  for (const num of existingNumbers) {
    if (typeof num !== 'string' || !num.startsWith(monthlyPrefix)) continue;
    const suffix = num.slice(monthlyPrefix.length);
    if (/^\d+$/.test(suffix)) {
      const seq = Number(suffix);
      if (seq > maxSeq) maxSeq = seq;
    }
  }
  const nextSeq = maxSeq + 1;
  return `${monthlyPrefix}${String(nextSeq).padStart(3, '0')}`;
};
