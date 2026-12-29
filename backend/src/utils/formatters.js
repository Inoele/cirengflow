/**
 * Strips all non-digit characters from a phone number string.
 * Stored format follows docs/SOT.md (international digits without '+', e.g. '62812...').
 */
export const normalizePhone = (value) => {
  return String(value ?? '').replace(/\D/g, '');
};

/**
 * Formats an integer IDR amount using Indonesian locale ('Rp 150.000').
 */
export const formatIDR = (amount) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
};

/**
 * Formats a YYYY-MM-DD string into readable Indonesian date ('27 Okt 2026').
 */
export const formatDateID = (yyyyMmDd) => {
  if (!yyyyMmDd) return '';
  return new Date(`${yyyyMmDd}T00:00:00`).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};
