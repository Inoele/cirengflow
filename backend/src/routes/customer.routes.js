import { Router } from 'express';
import {
  getCustomerById,
  getCustomerInvoices,
  getCustomers,
  postCustomer,
  putCustomerById,
} from '../controllers/customer.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);
router.get('/', getCustomers);
router.post('/', postCustomer);
router.get('/:id', getCustomerById);
router.put('/:id', putCustomerById);
router.get('/:id/invoices', getCustomerInvoices);

export default router;
