import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PlusCircle, Edit2, Trash2, Eye, BookOpen, BarChart2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { QuizCardSkeleton } from '../components/ui/Skeleton';
import api from '../lib/api';
import type { Quiz } from '../types';
import { formatDate, getThumbnailGradient } from '../lib/utils';

export const MyQuizzes: React.FC = () => {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState<Quiz | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    api.get('/quizzes/my')
      .then(({ data }) => setQuizzes(data.quizzes))
      .catch(() => toast.error('Failed to load quizzes'))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async () => {
    if (!deleteModal) return;
    setDeleting(true);
    try {
      await api.delete(`/quizzes/${deleteModal._id}`);
      setQuizzes((prev) => prev.filter((q) => q._id !== deleteModal._id));
      toast.success('Quiz deleted');
      setDeleteModal(null);
    } catch {
      toast.error('Failed to delete quiz');
    } finally {
      setDeleting(false);
    }
  };

  const togglePublish = async (quiz: Quiz) => {
    try {
      await api.put(`/quizzes/${quiz._id}`, { isPublished: !quiz.isPublished, isDraft: quiz.isPublished });
      setQuizzes((prev) => prev.map((q) => q._id === quiz._id ? { ...q, isPublished: !q.isPublished } : q));
      toast.success(quiz.isPublished ? 'Quiz unpublished' : 'Quiz published!');
    } catch {
      toast.error('Failed to update quiz');
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6 lg:p-8 max-w-5xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Quizzes</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
              {quizzes.length} quiz{quizzes.length !== 1 ? 'zes' : ''}
            </p>
          </div>
          <Link to="/create">
            <Button leftIcon={<PlusCircle className="w-4 h-4" />}>New Quiz</Button>
          </Link>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => <QuizCardSkeleton key={i} />)}
          </div>
        ) : quizzes.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
            <BookOpen className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">No quizzes yet</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-xs mx-auto">
              Create your first quiz and share it with the world.
            </p>
            <Link to="/create">
              <Button leftIcon={<PlusCircle className="w-4 h-4" />}>Create your first quiz</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {quizzes.map((quiz, i) => (
              <motion.div
                key={quiz._id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-5 flex items-center gap-4 hover:shadow-sm transition-all group"
              >
                {/* Thumbnail */}
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getThumbnailGradient(quiz._id)} shrink-0 flex items-center justify-center`}>
                  <BookOpen className="w-5 h-5 text-white/60" />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-slate-900 dark:text-white text-sm truncate">{quiz.title}</h3>
                    {quiz.isPublished ? (
                      <Badge variant="success" size="sm">Published</Badge>
                    ) : (
                      <Badge variant="default" size="sm">Draft</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                    <span>{quiz.questions?.length ?? 0} questions</span>
                    <span>·</span>
                    <span className="capitalize">{quiz.difficulty}</span>
                    <span>·</span>
                    <span>{quiz.category}</span>
                    <span>·</span>
                    <span>{quiz.totalAttempts} attempts</span>
                    <span>·</span>
                    <span>Updated {formatDate(quiz.updatedAt)}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => togglePublish(quiz)}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    {quiz.isPublished ? 'Unpublish' : 'Publish'}
                  </button>
                  {quiz.isPublished && (
                    <Link
                      to={`/quiz/${quiz._id}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/20 transition-colors"
                      title="Preview"
                    >
                      <Eye className="w-4 h-4" />
                    </Link>
                  )}
                  <Link
                    to={`/edit/${quiz._id}`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    title="Edit"
                  >
                    <Edit2 className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => setDeleteModal(quiz)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Stats - always visible on larger screens */}
                <div className="hidden xl:flex items-center gap-4 shrink-0 text-center">
                  <div>
                    <div className="text-lg font-bold text-slate-900 dark:text-white">{quiz.totalAttempts}</div>
                    <div className="text-xs text-slate-400">Attempts</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-slate-900 dark:text-white">{quiz.averageScore}%</div>
                    <div className="text-xs text-slate-400">Avg Score</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Delete confirmation modal */}
      <Modal
        isOpen={Boolean(deleteModal)}
        onClose={() => setDeleteModal(null)}
        title="Delete Quiz"
        size="sm"
      >
        <p className="text-slate-600 dark:text-slate-400 mb-6">
          Are you sure you want to delete{' '}
          <strong className="text-slate-900 dark:text-white">"{deleteModal?.title}"</strong>?
          This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <Button variant="outline" size="md" className="flex-1" onClick={() => setDeleteModal(null)}>
            Cancel
          </Button>
          <Button variant="danger" size="md" className="flex-1" loading={deleting} onClick={handleDelete}>
            Delete Quiz
          </Button>
        </div>
      </Modal>
    </DashboardLayout>
  );
};
