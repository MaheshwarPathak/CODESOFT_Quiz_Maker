import { Response, NextFunction } from 'express';
import Attempt from '../models/Attempt';
import Quiz from '../models/Quiz';
import { AuthRequest } from '../middleware/auth';

// @desc    Get user's attempts
// @route   GET /api/attempts
// @access  Private
export const getMyAttempts = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const attempts = await Attempt.find({ user: req.user?._id })
      .populate('quiz', 'title category difficulty thumbnail')
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({ success: true, attempts });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single attempt details
// @route   GET /api/attempts/:id
// @access  Private
export const getAttempt = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const attempt = await Attempt.findById(req.params.id).populate({
      path: 'quiz',
      select: 'title questions passingScore category difficulty',
    });

    if (!attempt) {
      res.status(404).json({ success: false, message: 'Attempt not found' });
      return;
    }

    if (attempt.user.toString() !== req.user?._id?.toString()) {
      res.status(403).json({ success: false, message: 'Not authorized' });
      return;
    }

    res.json({ success: true, attempt });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard stats
// @route   GET /api/attempts/stats
// @access  Private
export const getDashboardStats = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user?._id;

    const [attempts, quizzesCreated, recentAttempts] = await Promise.all([
      Attempt.find({ user: userId }),
      Quiz.countDocuments({ creator: userId }),
      Attempt.find({ user: userId })
        .populate('quiz', 'title category difficulty thumbnail')
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    const totalAttempts = attempts.length;
    const highestScore = attempts.reduce(
      (max, a) => Math.max(max, a.percentage),
      0
    );
    const avgScore =
      totalAttempts > 0
        ? Math.round(
            attempts.reduce((sum, a) => sum + a.percentage, 0) / totalAttempts
          )
        : 0;

    res.json({
      success: true,
      stats: {
        totalQuizzes: quizzesCreated,
        totalAttempts,
        highestScore,
        avgScore,
        recentAttempts,
      },
    });
  } catch (error) {
    next(error);
  }
};
