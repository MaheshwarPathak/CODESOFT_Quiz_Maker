// ─── User ────────────────────────────────────────────────────────────────────
export interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  bio?: string;
  role: 'user' | 'admin';
  createdAt?: string;
}

// ─── Quiz ────────────────────────────────────────────────────────────────────
export type Difficulty = 'easy' | 'medium' | 'hard' | 'mixed';

export interface Question {
  _id?: string;
  title: string;
  options: [string, string, string, string];
  correctAnswer: number; // 0-3
  explanation?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
  order: number;
}

export interface Quiz {
  _id: string;
  title: string;
  description: string;
  thumbnail?: string;
  category: string;
  tags: string[];
  difficulty: Difficulty;
  questions: Question[];
  creator: User | string;
  timeLimit: number;
  passingScore: number;
  isPublished: boolean;
  isDraft: boolean;
  totalAttempts: number;
  averageScore: number;
  rating: number;
  ratingCount: number;
  createdAt: string;
  updatedAt: string;
}

// ─── Attempt ─────────────────────────────────────────────────────────────────
export interface AnswerRecord {
  questionId: string;
  selectedAnswer: number | null;
  isCorrect: boolean;
  timeTaken: number;
  markedForReview: boolean;
}

export interface Attempt {
  _id: string;
  quiz: Quiz | string;
  user: string;
  answers: AnswerRecord[];
  score: number;
  percentage: number;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  skippedAnswers: number;
  timeTaken: number;
  passed: boolean;
  completedAt: string;
  createdAt: string;
}

// ─── API Responses ────────────────────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

export interface AuthResponse {
  success: boolean;
  token: string;
  user: User;
  message?: string;
}

export interface Pagination {
  total: number;
  page: number;
  pages: number;
  limit: number;
}

export interface QuizzesResponse {
  success: boolean;
  quizzes: Quiz[];
  pagination: Pagination;
}

// ─── Dashboard Stats ──────────────────────────────────────────────────────────
export interface DashboardStats {
  totalQuizzes: number;
  totalAttempts: number;
  highestScore: number;
  avgScore: number;
  recentAttempts: Attempt[];
}

// ─── Quiz Form ────────────────────────────────────────────────────────────────
export interface QuizFormData {
  title: string;
  description: string;
  category: string;
  difficulty: Difficulty;
  tags: string[];
  timeLimit: number;
  passingScore: number;
  isPublished: boolean;
  questions: QuestionFormData[];
}

export interface QuestionFormData {
  id: string; // local id for drag & drop
  title: string;
  options: [string, string, string, string];
  correctAnswer: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
}

// ─── Quiz Taking ──────────────────────────────────────────────────────────────
export interface QuizAnswer {
  selectedAnswer: number | null;
  timeTaken: number;
  markedForReview: boolean;
}
