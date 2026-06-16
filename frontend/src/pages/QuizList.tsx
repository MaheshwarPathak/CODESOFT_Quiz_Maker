import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Filter, Star, Users, Clock, ChevronLeft, ChevronRight, BookOpen } from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { QuizCardSkeleton } from '../components/ui/Skeleton';
import api from '../lib/api';
import type { Quiz, Pagination } from '../types';
import { CATEGORIES, DIFFICULTY_COLORS, getThumbnailGradient, truncate } from '../lib/utils';

const DIFFICULTY_OPTIONS = [
  { value: '', label: 'All Difficulties' },
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];

const CATEGORY_OPTIONS = [
  { value: '', label: 'All Categories' },
  ...CATEGORIES.map((c) => ({ value: c, label: c })),
];

const QuizCard: React.FC<{ quiz: Quiz; index: number }> = ({ quiz, index }) => {
  const creator = typeof quiz.creator === 'object' ? quiz.creator : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className="group bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800 hover:shadow-xl hover:shadow-slate-200/50 dark:hover:shadow-black/30 hover:-translate-y-1 transition-all duration-300"
    >
      {/* Thumbnail */}
      <div className={`h-40 bg-gradient-to-br ${getThumbnailGradient(quiz._id)} relative overflow-hidden`}>
        <div className="absolute inset-0 flex items-center justify-center">
          <BookOpen className="w-12 h-12 text-white/30" />
        </div>
        <div className="absolute top-3 left-3">
          <Badge
            variant={
              quiz.difficulty === 'easy' ? 'success' :
              quiz.difficulty === 'hard' ? 'danger' :
              quiz.difficulty === 'mixed' ? 'purple' : 'warning'
            }
          >
            {quiz.difficulty}
          </Badge>
        </div>
        <div className="absolute top-3 right-3">
          <span className="bg-black/30 backdrop-blur text-white text-xs px-2 py-1 rounded-lg">
            {quiz.category}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="font-semibold text-slate-900 dark:text-white text-base mb-1.5 line-clamp-1 group-hover:text-blue-600 transition-colors">
          {quiz.title}
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 line-clamp-2 leading-relaxed">
          {truncate(quiz.description, 90)}
        </p>

        {/* Meta */}
        <div className="flex items-center justify-between text-xs text-slate-400 mb-4">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" />
              {quiz.questions?.length ?? 0} Qs
            </span>
            <span className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5" />
              {quiz.totalAttempts}
            </span>
            {quiz.timeLimit > 0 && (
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {quiz.timeLimit}m
              </span>
            )}
          </div>
          {quiz.rating > 0 && (
            <span className="flex items-center gap-1 text-amber-500">
              <Star className="w-3.5 h-3.5 fill-amber-400" />
              {quiz.rating.toFixed(1)}
            </span>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between">
          {creator && (
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 bg-gradient-to-br from-blue-400 to-violet-500 rounded-full flex items-center justify-center text-white text-[9px] font-bold">
                {creator.name?.[0]?.toUpperCase() ?? 'U'}
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">{creator.name}</span>
            </div>
          )}
          <Link to={`/quiz/${quiz._id}`}>
            <Button size="sm" variant="outline">
              Take Quiz →
            </Button>
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export const QuizList: React.FC = () => {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [category, setCategory] = useState('');
  const [searchInput, setSearchInput] = useState('');

  const fetchQuizzes = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '12' });
      if (difficulty) params.append('difficulty', difficulty);
      if (category) params.append('category', category);
      if (search) params.append('search', search);

      const { data } = await api.get(`/quizzes?${params}`);
      setQuizzes(data.quizzes);
      setPagination(data.pagination);
    } catch (err) {
      console.error('Failed to fetch quizzes:', err);
    } finally {
      setLoading(false);
    }
  }, [page, difficulty, category, search]);

  useEffect(() => {
    fetchQuizzes();
  }, [fetchQuizzes]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
            Explore Quizzes
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            {pagination?.total ?? 0} quizzes available across all categories
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-4 mb-8">
          <div className="flex flex-col sm:flex-row gap-3">
            <form onSubmit={handleSearch} className="flex gap-2 flex-1">
              <div className="flex-1">
                <Input
                  placeholder="Search quizzes…"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  leftIcon={<Search className="w-4 h-4" />}
                />
              </div>
              <Button type="submit" size="md">
                Search
              </Button>
            </form>

            <div className="flex gap-2">
              <Select
                options={DIFFICULTY_OPTIONS}
                value={difficulty}
                onChange={(e) => { setDifficulty(e.target.value); setPage(1); }}
                className="min-w-[140px]"
              />
              <Select
                options={CATEGORY_OPTIONS}
                value={category}
                onChange={(e) => { setCategory(e.target.value); setPage(1); }}
                className="min-w-[160px]"
              />
            </div>

            {(search || difficulty || category) && (
              <Button
                variant="ghost"
                size="md"
                onClick={() => { setSearch(''); setSearchInput(''); setDifficulty(''); setCategory(''); setPage(1); }}
              >
                Clear
              </Button>
            )}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => <QuizCardSkeleton key={i} />)}
          </div>
        ) : quizzes.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">No quizzes found</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-6">Try adjusting your filters or search query.</p>
            <Button variant="outline" onClick={() => { setSearch(''); setSearchInput(''); setDifficulty(''); setCategory(''); }}>
              Clear filters
            </Button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {quizzes.map((quiz, i) => (
              <QuizCard key={quiz._id} quiz={quiz} index={i} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.pages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-10">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              leftIcon={<ChevronLeft className="w-3.5 h-3.5" />}
            >
              Prev
            </Button>

            <div className="flex items-center gap-1">
              {Array.from({ length: pagination.pages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === pagination.pages || Math.abs(p - page) <= 1)
                .map((p, i, arr) => (
                  <React.Fragment key={p}>
                    {i > 0 && arr[i - 1] !== p - 1 && (
                      <span className="px-1 text-slate-400">…</span>
                    )}
                    <button
                      onClick={() => setPage(p)}
                      className={`w-8 h-8 rounded-lg text-sm font-medium transition-all ${
                        p === page
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {p}
                    </button>
                  </React.Fragment>
                ))}
            </div>

            <Button
              variant="outline"
              size="sm"
              disabled={page >= pagination.pages}
              onClick={() => setPage((p) => p + 1)}
              rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
