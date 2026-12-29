import { findAllConfigs, upsertConfigEntries } from '../repositories/config.repository.js';
import { AppError } from '../utils/AppError.js';

const ALLOWED_CONFIG_KEYS = new Set([
  'business_name',
  'workspace_brand',
  'receipt_subtitle',
  'receipt_footer',
  'invoice_prefix',
  'currency_code',
  'whatsapp_template',
]);

/**
 * Returns workspace configuration as a key-value map.
 */
export const getConfigs = async () => {
  const rows = await findAllConfigs();
  const configMap = {};
  for (const row of rows) {
    configMap[row.config_key] = row.config_value;
  }
  return configMap;
};

/**
 * Validates whitelisted keys and updates workspace configuration.
 */
export const updateConfigs = async (payload) => {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new AppError(422, 'Payload konfigurasi harus berupa objek.', 'VALIDATION_ERROR');
  }

  const keys = Object.keys(payload);
  if (keys.length === 0) {
    throw new AppError(422, 'Minimal satu kunci konfigurasi harus dikirim.', 'VALIDATION_ERROR');
  }

  const errors = [];
  const entries = [];

  for (const key of keys) {
    if (!ALLOWED_CONFIG_KEYS.has(key)) {
      errors.push({ field: key, message: `Kunci konfigurasi '${key}' tidak diizinkan.` });
      continue;
    }

    const rawVal = payload[key];
    if (typeof rawVal !== 'string' || rawVal.trim().length === 0) {
      errors.push({ field: key, message: `Nilai '${key}' wajib berupa teks non-kosong.` });
      continue;
    }

    entries.push([key, rawVal.trim()]);
  }

  if (errors.length > 0) {
    throw new AppError(422, 'Validasi konfigurasi gagal.', 'VALIDATION_ERROR', errors);
  }

  await upsertConfigEntries(entries);

  const updated = {};
  for (const [key, value] of entries) {
    updated[key] = value;
  }
  return updated;
};
