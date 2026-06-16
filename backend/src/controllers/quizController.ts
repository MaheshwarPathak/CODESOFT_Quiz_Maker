import { Response, NextFunction } from 'express';
import Quiz from '../models/Quiz';
import Attempt from '../models/Attempt';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';

// @desc    Create quiz
// @route   POST /api/quizzes
// @access  Private
export const createQuiz = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const quiz = await Quiz.create({
      ...req.body,
      creator: req.user?._id,
    });

    await User.findByIdAndUpdate(req.user?._id, {
      $push: { quizzesCreated: quiz._id },
    });

    res.status(201).json({ success: true, quiz });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all published quizzes
// @route   GET /api/quizzes
// @access  Public
export const getQuizzes = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 12;
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = { isPublished: true };
    if (req.query.difficulty) filter.difficulty = req.query.difficulty;
    if (req.query.category) filter.category = req.query.category;
    if (req.query.search) {
      filter.$text = { $search: req.query.search as string };
    }

    const [quizzes, total] = await Promise.all([
      Quiz.find(filter)
        .populate('creator', 'name avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('-questions'),
      Quiz.countDocuments(filter),
    ]);

    res.json({
      success: true,
      quizzes,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single quiz (with questions for taking)
// @route   GET /api/quizzes/:id
// @access  Public
export const getQuiz = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const quiz = await Quiz.findById(req.params.id).populate(
      'creator',
      'name avatar bio'
    );
    if (!quiz) {
      res.status(404).json({ success: false, message: 'Quiz not found' });
      return;
    }

    // Remove correct answers when serving for taking (not creator/admin)
    if (
      req.user?._id?.toString() !== quiz.creator._id.toString() &&
      req.user?.role !== 'admin'
    ) {
      const safeQuiz = quiz.toObject();
      safeQuiz.questions = safeQuiz.questions.map((q) => ({
        ...q,
        correctAnswer: -1, // Hide correct answer
        explanation: '',
      }));
      res.json({ success: true, quiz: safeQuiz });
      return;
    }

    res.json({ success: true, quiz });
  } catch (error) {
    next(error);
  }
};

// @desc    Update quiz
// @route   PUT /api/quizzes/:id
// @access  Private (creator only)
export const updateQuiz = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      res.status(404).json({ success: false, message: 'Quiz not found' });
      return;
    }

    if (quiz.creator.toString() !== req.user?._id?.toString()) {
      res.status(403).json({ success: false, message: 'Not authorized' });
      return;
    }

    const updated = await Quiz.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, quiz: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete quiz
// @route   DELETE /api/quizzes/:id
// @access  Private (creator only)
export const deleteQuiz = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      res.status(404).json({ success: false, message: 'Quiz not found' });
      return;
    }

    if (quiz.creator.toString() !== req.user?._id?.toString()) {
      res.status(403).json({ success: false, message: 'Not authorized' });
      return;
    }

    await quiz.deleteOne();
    await User.findByIdAndUpdate(req.user?._id, {
      $pull: { quizzesCreated: quiz._id },
    });

    res.json({ success: true, message: 'Quiz deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get creator's own quizzes
// @route   GET /api/quizzes/my
// @access  Private
export const getMyQuizzes = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const quizzes = await Quiz.find({ creator: req.user?._id })
      .sort({ updatedAt: -1 })
      .select('-questions');

    res.json({ success: true, quizzes });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit quiz attempt
// @route   POST /api/quizzes/:id/attempt
// @access  Private
export const submitAttempt = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      res.status(404).json({ success: false, message: 'Quiz not found' });
      return;
    }

    const { answers, timeTaken } = req.body;

    let correctCount = 0;
    let incorrectCount = 0;
    let skippedCount = 0;
    let totalScore = 0;

    const processedAnswers = quiz.questions.map((question, index) => {
      const answer = answers[index];
      const selectedAnswer = answer?.selectedAnswer ?? null;
      const isCorrect = selectedAnswer === question.correctAnswer;

      if (selectedAnswer === null) {
        skippedCount++;
      } else if (isCorrect) {
        correctCount++;
        totalScore += question.points;
      } else {
        incorrectCount++;
      }

      return {
        questionId: question._id!,
        selectedAnswer,
        isCorrect: selectedAnswer !== null ? isCorrect : false,
        timeTaken: answer?.timeTaken || 0,
        markedForReview: answer?.markedForReview || false,
      };
    });

    const maxScore = quiz.questions.reduce((sum, q) => sum + q.points, 0);
    const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
    const passed = percentage >= quiz.passingScore;

    const attempt = await Attempt.create({
      quiz: quiz._id,
      user: req.user?._id,
      answers: processedAnswers,
      score: totalScore,
      percentage,
      totalQuestions: quiz.questions.length,
      correctAnswers: correctCount,
      incorrectAnswers: incorrectCount,
      skippedAnswers: skippedCount,
      timeTaken,
      passed,
    });

    // Update quiz stats
    const newTotal = quiz.totalAttempts + 1;
    const newAvg = Math.round(
      (quiz.averageScore * quiz.totalAttempts + percentage) / newTotal
    );
    await Quiz.findByIdAndUpdate(quiz._id, {
      totalAttempts: newTotal,
      averageScore: newAvg,
    });

    await User.findByIdAndUpdate(req.user?._id, {
      $push: { quizzesTaken: attempt._id },
    });

    // Return with correct answers for results
    const result = await Attempt.findById(attempt._id).populate({
      path: 'quiz',
      select: 'title questions passingScore',
    });

    res.status(201).json({ success: true, attempt: result });
  } catch (error) {
    next(error);
  }
};

// @desc    Get categories
// @route   GET /api/quizzes/categories
// @access  Public
export const getCategories = async (
  _req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const categories = await Quiz.distinct('category', { isPublished: true });
    res.json({ success: true, categories });
  } catch (error) {
    next(error);
  }
};
