import { Router } from 'express';
import {
  getMyAttempts,
  getAttempt,
  getDashboardStats,
} from '../controllers/attemptController';
import { protect } from '../middleware/auth';

const router = Router();

router.get('/stats', protect, getDashboardStats);
router.get('/', protect, getMyAttempts);
router.get('/:id', protect, getAttempt);

export default router;
