import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Flag, ChevronLeft, ChevronRight, Send, BookOpen, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Navbar } from '../components/layout/Navbar';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import api from '../lib/api';
import type { Quiz, QuizAnswer } from '../types';
import { formatTime, cn } from '../lib/utils';

type QuestionStatus = 'unanswered' | 'answered' | 'flagged';

export const QuizTake: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [totalTime, setTotalTime] = useState(0);
  const [quizStartTime] = useState(Date.now());
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [started, setStarted] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    api.get(`/quizzes/${id}`)
      .then(({ data }) => {
        const q = data.quiz as Quiz;
        setQuiz(q);
        setAnswers(q.questions.map(() => ({
          selectedAnswer: null,
          timeTaken: 0,
          markedForReview: false,
        })));
        const secs = q.timeLimit * 60;
        setTimeLeft(secs);
        setTotalTime(secs);
      })
      .catch(() => toast.error('Failed to load quiz'))
      .finally(() => setLoading(false));
  }, [id]);

  // Timer
  useEffect(() => {
    if (!started || !quiz?.timeLimit) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          handleSubmit(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current!);
  }, [started, quiz?.timeLimit]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!started) return;
      const num = parseInt(e.key);
      if (num >= 1 && num <= 4) {
        selectAnswer(num - 1);
      } else if (e.key === 'ArrowRight' || e.key === 'n') {
        goNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'p') {
        goPrev();
      } else if (e.key === 'f') {
        toggleFlag();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [started, currentIndex, answers]);

  const selectAnswer = useCallback((answerIdx: number) => {
    setAnswers((prev) => {
      const updated = [...prev];
      updated[currentIndex] = { ...updated[currentIndex], selectedAnswer: answerIdx };
      return updated;
    });
  }, [currentIndex]);

  const toggleFlag = useCallback(() => {
    setAnswers((prev) => {
      const updated = [...prev];
      updated[currentIndex] = {
        ...updated[currentIndex],
        markedForReview: !updated[currentIndex].markedForReview,
      };
      return updated;
    });
  }, [currentIndex]);

  const recordTimeTaken = useCallback(() => {
    const elapsed = Math.floor((Date.now() - questionStartTime) / 1000);
    setAnswers((prev) => {
      const updated = [...prev];
      updated[currentIndex] = { ...updated[currentIndex], timeTaken: elapsed };
      return updated;
    });
    setQuestionStartTime(Date.now());
  }, [currentIndex, questionStartTime]);

  const goNext = useCallback(() => {
    if (!quiz || currentIndex >= quiz.questions.length - 1) return;
    recordTimeTaken();
    setCurrentIndex((i) => i + 1);
  }, [quiz, currentIndex, recordTimeTaken]);

  const goPrev = useCallback(() => {
    if (currentIndex <= 0) return;
    recordTimeTaken();
    setCurrentIndex((i) => i - 1);
  }, [currentIndex, recordTimeTaken]);

  const handleSubmit = async (autoSubmit = false) => {
    if (!quiz) return;
    if (!autoSubmit) {
      const unanswered = answers.filter((a) => a.selectedAnswer === null).length;
      if (unanswered > 0) {
        const confirmed = window.confirm(`You have ${unanswered} unanswered question(s). Submit anyway?`);
        if (!confirmed) return;
      }
    }

    recordTimeTaken();
    setSubmitting(true);
    try {
      const totalTimeTaken = Math.floor((Date.now() - quizStartTime) / 1000);
      const { data } = await api.post(`/quizzes/${quiz._id}/attempt`, {
        answers,
        timeTaken: totalTimeTaken,
      });
      toast.success('Quiz submitted!');
      navigate(`/results/${data.attempt._id}`);
    } catch {
      toast.error('Failed to submit quiz');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-slate-950">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-slate-500 text-sm">Loading quiz…</p>
        </div>
      </div>
    );
  }

  if (!quiz) return null;

  // ── Start Screen ──────────────────────────────────────────────────────────
  if (!started) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950">
        <Navbar />
        <div className="max-w-2xl mx-auto px-4 pt-28 pb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-8 sm:p-10"
          >
            <div className="flex items-center gap-2 mb-6">
              <Badge variant={quiz.difficulty === 'easy' ? 'success' : quiz.difficulty === 'hard' ? 'danger' : 'warning'}>
                {quiz.difficulty}
              </Badge>
              <Badge variant="blue">{quiz.category}</Badge>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-3">
              {quiz.title}
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
              {quiz.description}
            </p>

            <div className="grid grid-cols-3 gap-4 mb-8">
              {[
                { label: 'Questions', value: quiz.questions.length },
                { label: 'Time Limit', value: quiz.timeLimit ? `${quiz.timeLimit} min` : 'Unlimited' },
                { label: 'Passing Score', value: `${quiz.passingScore}%` },
              ].map((item) => (
                <div key={item.label} className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 text-center">
                  <div className="text-lg font-bold text-slate-900 dark:text-white">{item.value}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{item.label}</div>
                </div>
              ))}
            </div>

            <div className="bg-blue-50 dark:bg-blue-950/30 rounded-xl p-4 mb-8">
              <p className="text-sm text-blue-700 dark:text-blue-300 font-medium mb-2">Keyboard Shortcuts</p>
              <div className="grid grid-cols-2 gap-1 text-xs text-blue-600 dark:text-blue-400">
                <span>1-4: Select answer</span>
                <span>→ / N: Next question</span>
                <span>← / P: Prev question</span>
                <span>F: Flag for review</span>
              </div>
            </div>

            <Button size="xl" className="w-full" onClick={() => setStarted(true)}>
              Start Quiz
            </Button>
          </motion.div>
        </div>
      </div>
    );
  }

  // ── Quiz Interface ────────────────────────────────────────────────────────
  const question = quiz.questions[currentIndex];
  const currentAnswer = answers[currentIndex];
  const answered = answers.filter((a) => a.selectedAnswer !== null).length;
  const flagged = answers.filter((a) => a.markedForReview).length;
  const progress = (answered / quiz.questions.length) * 100;
  const timerDanger = quiz.timeLimit > 0 && timeLeft < 60;

  const getQuestionStatus = (idx: number): QuestionStatus => {
    if (answers[idx]?.markedForReview) return 'flagged';
    if (answers[idx]?.selectedAnswer !== null) return 'answered';
    return 'unanswered';
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950">
      {/* Top bar */}
      <div className="fixed top-0 left-0 right-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BookOpen className="w-4 h-4 text-slate-400" />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate max-w-[200px]">
              {quiz.title}
            </span>
          </div>

          {/* Progress */}
          <div className="flex-1 max-w-xs hidden sm:block">
            <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-violet-500 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs text-slate-400 mt-1 text-center">
              {answered}/{quiz.questions.length} answered
            </p>
          </div>

          <div className="flex items-center gap-3">
            {quiz.timeLimit > 0 && (
              <div className={cn(
                'flex items-center gap-1.5 text-sm font-mono font-semibold px-3 py-1.5 rounded-xl',
                timerDanger
                  ? 'bg-red-100 dark:bg-red-950/40 text-red-600 animate-pulse'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              )}>
                <Clock className="w-3.5 h-3.5" />
                {formatTime(timeLeft)}
              </div>
            )}
            <Button
              size="sm"
              loading={submitting}
              leftIcon={<Send className="w-3.5 h-3.5" />}
              onClick={() => handleSubmit()}
            >
              Submit
            </Button>
          </div>
        </div>
      </div>

      <div className="flex pt-14">
        {/* Left sidebar: question navigator */}
        <aside className="hidden lg:block w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 fixed left-0 top-14 bottom-0 overflow-y-auto">
          <div className="p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              Questions
            </p>
            <div className="grid grid-cols-5 gap-1.5">
              {quiz.questions.map((_, idx) => {
                const status = getQuestionStatus(idx);
                return (
                  <button
                    key={idx}
                    onClick={() => { recordTimeTaken(); setCurrentIndex(idx); }}
                    className={cn(
                      'w-8 h-8 rounded-lg text-xs font-semibold transition-all',
                      idx === currentIndex ? 'ring-2 ring-blue-500 ring-offset-1' : '',
                      status === 'answered' ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400' :
                      status === 'flagged' ? 'bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400' :
                      'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                    )}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 space-y-1.5 text-xs text-slate-500">
              {[
                { color: 'bg-emerald-100 dark:bg-emerald-950/40', label: 'Answered' },
                { color: 'bg-amber-100 dark:bg-amber-950/40', label: 'Flagged' },
                { color: 'bg-slate-100 dark:bg-slate-800', label: 'Unanswered' },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded ${item.color}`} />
                  {item.label}
                </div>
              ))}
            </div>

            <div className="mt-4 text-xs text-slate-400 space-y-0.5">
              <p>{answered} answered</p>
              {flagged > 0 && <p>{flagged} flagged</p>}
              <p>{quiz.questions.length - answered} remaining</p>
            </div>
          </div>
        </aside>

        {/* Question area */}
        <main className="flex-1 lg:pl-64 flex items-start justify-center px-4 py-8">
          <div className="w-full max-w-2xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                {/* Question card */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-6 sm:p-8 mb-4">
                  <div className="flex items-start justify-between gap-3 mb-6">
                    <div>
                      <p className="text-xs text-slate-400 mb-1">Question {currentIndex + 1} of {quiz.questions.length}</p>
                      <Badge
                        variant={question.difficulty === 'easy' ? 'success' : question.difficulty === 'hard' ? 'danger' : 'warning'}
                        size="sm"
                      >
                        {question.difficulty} · {question.points} pt{question.points !== 1 ? 's' : ''}
                      </Badge>
                    </div>
                    <button
                      onClick={toggleFlag}
                      className={cn(
                        'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all',
                        currentAnswer?.markedForReview
                          ? 'bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-amber-50 hover:text-amber-600'
                      )}
                    >
                      <Flag className="w-3.5 h-3.5" />
                      {currentAnswer?.markedForReview ? 'Flagged' : 'Flag'}
                    </button>
                  </div>

                  <p className="text-lg font-semibold text-slate-900 dark:text-white mb-6 leading-snug">
                    {question.title}
                  </p>

                  {/* Options */}
                  <div className="space-y-3">
                    {question.options.map((option, idx) => {
                      const isSelected = currentAnswer?.selectedAnswer === idx;
                      const LABELS = ['A', 'B', 'C', 'D'];
                      return (
                        <button
                          key={idx}
                          onClick={() => selectAnswer(idx)}
                          className={cn(
                            'w-full flex items-center gap-4 px-5 py-4 rounded-xl border-2 text-left transition-all duration-150',
                            isSelected
                              ? 'bg-blue-600 border-blue-600 text-white'
                              : 'bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-300 dark:hover:border-blue-700 hover:bg-blue-50/50 dark:hover:bg-blue-950/10'
                          )}
                        >
                          <span className={cn(
                            'w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold shrink-0',
                            isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                          )}>
                            {LABELS[idx]}
                          </span>
                          <span className="flex-1">{option}</span>
                          {isSelected && <CheckCircle2 className="w-5 h-5 text-white/80 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Navigation */}
                <div className="flex items-center justify-between">
                  <Button
                    variant="outline"
                    size="md"
                    disabled={currentIndex === 0}
                    onClick={goPrev}
                    leftIcon={<ChevronLeft className="w-4 h-4" />}
                  >
                    Previous
                  </Button>

                  <span className="text-sm text-slate-400">
                    {currentIndex + 1} / {quiz.questions.length}
                  </span>

                  {currentIndex < quiz.questions.length - 1 ? (
                    <Button
                      size="md"
                      onClick={goNext}
                      rightIcon={<ChevronRight className="w-4 h-4" />}
                    >
                      Next
                    </Button>
                  ) : (
                    <Button
                      size="md"
                      loading={submitting}
                      leftIcon={<Send className="w-4 h-4" />}
                      onClick={() => handleSubmit()}
                    >
                      Submit Quiz
                    </Button>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
};
