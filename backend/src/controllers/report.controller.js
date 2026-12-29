import { generateReportCsv, getReportSummary } from '../services/report.service.js';
import { sendSuccess } from '../utils/response.js';

/**
 * GET /api/v1/reports/summary
 */
export const getReportsSummary = async (req, res, next) => {
  try {
    const report = await getReportSummary(req.query || {});
    return sendSuccess(res, 200, 'Laporan usaha berhasil dimuat.', report);
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/v1/reports/export
 */
export const exportReportsCsv = async (req, res, next) => {
  try {
    const csv = await generateReportCsv(req.query || {});
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="laporan-tagihan.csv"');
    return res.status(200).send(csv);
  } catch (err) {
    return next(err);
  }
};
