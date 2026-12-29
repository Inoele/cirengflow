import { Router } from 'express';
import {
  getInvoiceById,
  getInvoiceReceiptData,
  getInvoices,
  postInvoice,
} from '../controllers/invoice.controller.js';
import { postInvoicePayment } from '../controllers/payment.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);
router.get('/', getInvoices);
router.post('/', postInvoice);
router.get('/:id', getInvoiceById);
router.get('/:id/receipt', getInvoiceReceiptData);
router.post('/:id/payments', postInvoicePayment);

export default router;
