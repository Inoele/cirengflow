import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { login, logout, me } from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { sendError } from '../utils/response.js';

const router = Router();

const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (_req, res) => {
    return sendError(
      res,
      429,
      'Terlalu banyak percobaan login. Silakan coba lagi beberapa menit lagi.',
      'RATE_LIMIT_EXCEEDED'
    );
  },
});

router.post('/login', loginRateLimiter, login);
router.get('/me', authenticate, me);
router.post('/logout', authenticate, logout);

export default router;
