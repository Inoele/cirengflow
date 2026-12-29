import { Router } from 'express';
import { getPayments } from '../controllers/payment.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);
router.get('/', getPayments);

export default router;
