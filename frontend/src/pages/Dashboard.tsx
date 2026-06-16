import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BarChart3, BookOpen, PlusCircle, TrendingUp, Clock, ChevronRight, Award } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { StatCardSkeleton } from '../components/ui/Skeleton';
import api from '../lib/api';
import type { DashboardStats, Attempt, Quiz } from '../types';
import { formatDate, DIFFICULTY_COLORS, getThumbnailGradient } from '../lib/utils';

const StatCard: React.FC<{
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  trend?: string;
  delay?: number;
}> = ({ label, value, icon, color, trend, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-100 dark:border-slate-800 hover:shadow-md transition-shadow"
  >
    <div className="flex items-start justify-between mb-4">
      <div className={`p-2.5 rounded-xl ${color}`}>{icon}</div>
      {trend && (
        <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
          {trend}
        </span>
      )}
    </div>
    <div className="text-2xl font-black text-slate-900 dark:text-white mb-0.5">{value}</div>
    <div className="text-sm text-slate-500 dark:text-slate-400">{label}</div>
  </motion.div>
);

export const Dashboard: React.FC = () => {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [myQuizzes, setMyQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, quizzesRes] = await Promise.all([
          api.get('/attempts/stats'),
          api.get('/quizzes/my'),
        ]);
        setStats(statsRes.data.stats);
        setMyQuizzes(quizzesRes.data.quizzes.slice(0, 4));
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <DashboardLayout>
      <div className="p-6 lg:p-8 max-w-6xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">{greeting} 👋</p>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              {user?.name?.split(' ')[0]}'s Workspace
            </h1>
          </div>
          <Link to="/create">
            <Button leftIcon={<PlusCircle className="w-4 h-4" />}>
              New Quiz
            </Button>
          </Link>
        </div>

        {/* Stats */}
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard
              label="Quizzes Created"
              value={stats?.totalQuizzes ?? 0}
              icon={<BookOpen className="w-5 h-5 text-blue-600" />}
              color="bg-blue-50 dark:bg-blue-950/30"
              trend="+2 this week"
              delay={0}
            />
            <StatCard
              label="Total Attempts"
              value={stats?.totalAttempts ?? 0}
              icon={<BarChart3 className="w-5 h-5 text-violet-600" />}
              color="bg-violet-50 dark:bg-violet-950/30"
              delay={0.05}
            />
            <StatCard
              label="Highest Score"
              value={`${stats?.highestScore ?? 0}%`}
              icon={<Award className="w-5 h-5 text-amber-600" />}
              color="bg-amber-50 dark:bg-amber-950/30"
              delay={0.1}
            />
            <StatCard
              label="Avg Score"
              value={`${stats?.avgScore ?? 0}%`}
              icon={<TrendingUp className="w-5 h-5 text-emerald-600" />}
              color="bg-emerald-50 dark:bg-emerald-950/30"
              trend="↑ 4%"
              delay={0.15}
            />
          </div>
        )}

        <div className="grid lg:grid-cols-5 gap-6">
          {/* My Quizzes */}
          <div className="lg:col-span-3">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">My Quizzes</h2>
              <Link to="/my-quizzes" className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium">
                View all <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {myQuizzes.length === 0 && !loading ? (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 p-10 text-center">
                <BookOpen className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                <p className="text-slate-500 dark:text-slate-400 text-sm mb-4">No quizzes yet. Create your first one!</p>
                <Link to="/create">
                  <Button size="sm" leftIcon={<PlusCircle className="w-3.5 h-3.5" />}>
                    Create Quiz
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {myQuizzes.map((quiz, i) => (
                  <motion.div
                    key={quiz._id}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-4 flex items-center gap-4 hover:shadow-sm transition-all group"
                  >
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${getThumbnailGradient(quiz._id)} shrink-0`} />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-900 dark:text-white text-sm truncate">{quiz.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-slate-400">{quiz.questions?.length ?? 0} questions</span>
                        <span className="text-slate-200 dark:text-slate-700">·</span>
                        <Badge
                          variant={quiz.difficulty === 'easy' ? 'success' : quiz.difficulty === 'hard' ? 'danger' : 'warning'}
                          size="sm"
                        >
                          {quiz.difficulty}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {quiz.isPublished ? (
                        <Badge variant="success" size="sm">Published</Badge>
                      ) : (
                        <Badge variant="default" size="sm">Draft</Badge>
                      )}
                      <Link
                        to={`/edit/${quiz._id}`}
                        className="opacity-0 group-hover:opacity-100 transition-opacity px-2.5 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/30 rounded-lg"
                      >
                        Edit
                      </Link>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Activity */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">Recent Activity</h2>
            </div>

            {!stats?.recentAttempts?.length ? (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-6 text-center">
                <Clock className="w-7 h-7 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                <p className="text-sm text-slate-400">No activity yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {stats.recentAttempts.map((attempt: Attempt, i: number) => {
                  const quiz = attempt.quiz as Quiz;
                  return (
                    <motion.div
                      key={attempt._id}
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.06 }}
                    >
                      <Link
                        to={`/results/${attempt._id}`}
                        className="block bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-4 hover:shadow-sm transition-all"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                              {typeof quiz === 'object' ? quiz.title : 'Quiz'}
                            </p>
                            <p className="text-xs text-slate-400 mt-0.5">
                              {formatDate(attempt.createdAt)}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <div
                              className={`text-lg font-black ${
                                attempt.percentage >= 80
                                  ? 'text-emerald-600'
                                  : attempt.percentage >= 60
                                  ? 'text-amber-600'
                                  : 'text-red-500'
                              }`}
                            >
                              {attempt.percentage}%
                            </div>
                            <Badge
                              variant={attempt.passed ? 'success' : 'danger'}
                              size="sm"
                            >
                              {attempt.passed ? 'Passed' : 'Failed'}
                            </Badge>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
