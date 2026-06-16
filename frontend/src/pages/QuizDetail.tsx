import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BookOpen, Clock, Users, Star, Award, ChevronRight,
  Tag, BarChart2, Play, ArrowLeft
} from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import api from '../lib/api';
import type { Quiz } from '../types';
import { useAuthStore } from '../store/authStore';
import { formatDate, DIFFICULTY_COLORS, getThumbnailGradient } from '../lib/utils';

export const QuizDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    api.get(`/quizzes/${id}`)
      .then(({ data }) => setQuiz(data.quiz))
      .catch(() => navigate('/quizzes'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleStartQuiz = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/quiz/${id}` } });
      return;
    }
    navigate(`/take/${id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 pt-24 pb-16 space-y-6">
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
    );
  }

  if (!quiz) return null;

  const creator = typeof quiz.creator === 'object' ? quiz.creator : null;
  const difficultyClass = DIFFICULTY_COLORS[quiz.difficulty] || DIFFICULTY_COLORS['medium'];

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 pt-24 pb-16">
        {/* Back */}
        <Link
          to="/quizzes"
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to quizzes
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Hero thumbnail */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className={`h-52 rounded-3xl bg-gradient-to-br ${getThumbnailGradient(quiz._id)} relative overflow-hidden flex items-center justify-center`}
            >
              <BookOpen className="w-20 h-20 text-white/20" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
              <div className="absolute bottom-4 left-5 flex gap-2">
                <Badge variant={quiz.difficulty === 'easy' ? 'success' : quiz.difficulty === 'hard' ? 'danger' : quiz.difficulty === 'mixed' ? 'purple' : 'warning'}>
                  {quiz.difficulty}
                </Badge>
                <span className="bg-black/30 text-white text-xs px-2 py-0.5 rounded-lg backdrop-blur">
                  {quiz.category}
                </span>
              </div>
            </motion.div>

            {/* Title & description */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-3 leading-tight">
                {quiz.title}
              </h1>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-base">
                {quiz.description}
              </p>
            </motion.div>

            {/* Tags */}
            {quiz.tags.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.15 }}
                className="flex flex-wrap gap-2"
              >
                <Tag className="w-4 h-4 text-slate-400 mt-0.5" />
                {quiz.tags.map((tag) => (
                  <Badge key={tag} variant="default">{tag}</Badge>
                ))}
              </motion.div>
            )}

            {/* Question preview */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-6"
            >
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-slate-400" />
                Quiz Details
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {[
                  { icon: <BookOpen className="w-4 h-4" />, label: 'Questions', value: quiz.questions?.length ?? 0 },
                  { icon: <Clock className="w-4 h-4" />, label: 'Time Limit', value: quiz.timeLimit ? `${quiz.timeLimit} min` : 'Unlimited' },
                  { icon: <Award className="w-4 h-4" />, label: 'Passing Score', value: `${quiz.passingScore}%` },
                  { icon: <Users className="w-4 h-4" />, label: 'Attempts', value: quiz.totalAttempts.toLocaleString() },
                  { icon: <BarChart2 className="w-4 h-4" />, label: 'Avg Score', value: quiz.averageScore ? `${quiz.averageScore}%` : 'N/A' },
                  ...(quiz.rating > 0 ? [{ icon: <Star className="w-4 h-4" />, label: 'Rating', value: `${quiz.rating.toFixed(1)} / 5` }] : []),
                ].map((item) => (
                  <div key={item.label} className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3">
                    <div className="flex items-center gap-1.5 text-slate-400 text-xs mb-1">
                      {item.icon}
                      {item.label}
                    </div>
                    <div className="font-semibold text-slate-900 dark:text-white text-sm">{item.value}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Start card */}
            <motion.div
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 }}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-6 sticky top-24"
            >
              <Button
                size="lg"
                className="w-full mb-3"
                leftIcon={<Play className="w-4 h-4" />}
                onClick={handleStartQuiz}
              >
                Start Quiz
              </Button>

              {!isAuthenticated && (
                <p className="text-xs text-slate-400 text-center">
                  You'll be asked to sign in
                </p>
              )}

              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Difficulty</span>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-md border ${difficultyClass}`}>
                    {quiz.difficulty}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Category</span>
                  <span className="text-slate-900 dark:text-white font-medium text-xs">{quiz.category}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Created</span>
                  <span className="text-slate-900 dark:text-white font-medium text-xs">
                    {formatDate(quiz.createdAt)}
                  </span>
                </div>
              </div>

              {/* Creator */}
              {creator && (
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <p className="text-xs text-slate-500 mb-2">Created by</p>
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-violet-500 rounded-lg flex items-center justify-center text-white text-xs font-bold">
                      {creator.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">{creator.name}</p>
                      {creator.bio && (
                        <p className="text-xs text-slate-400 truncate max-w-[140px]">{creator.bio}</p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>

            {/* More quizzes CTA */}
            <Link
              to="/quizzes"
              className="flex items-center justify-between bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-4 hover:shadow-sm transition-all group"
            >
              <span className="text-sm font-medium text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                Browse more quizzes
              </span>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
