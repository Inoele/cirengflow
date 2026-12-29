import { Router } from 'express';
import { listConfigs, putConfigs } from '../controllers/config.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);
router.get('/', listConfigs);
router.put('/', putConfigs);

export default router;
