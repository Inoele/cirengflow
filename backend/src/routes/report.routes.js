import { Router } from 'express';
import { exportReportsCsv, getReportsSummary } from '../controllers/report.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);
router.get('/summary', getReportsSummary);
router.get('/export', exportReportsCsv);

export default router;
