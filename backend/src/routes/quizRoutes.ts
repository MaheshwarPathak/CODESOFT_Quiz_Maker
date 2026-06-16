import { Router } from 'express';
import {
  createQuiz,
  getQuizzes,
  getQuiz,
  updateQuiz,
  deleteQuiz,
  getMyQuizzes,
  submitAttempt,
  getCategories,
} from '../controllers/quizController';
import { protect } from '../middleware/auth';

const router = Router();

router.get('/categories', getCategories);
router.get('/my', protect, getMyQuizzes);
router.get('/', getQuizzes);
router.get('/:id', getQuiz);
router.post('/', protect, createQuiz);
router.put('/:id', protect, updateQuiz);
router.delete('/:id', protect, deleteQuiz);
router.post('/:id/attempt', protect, submitAttempt);

export default router;
