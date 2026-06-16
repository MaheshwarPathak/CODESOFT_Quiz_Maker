import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { RadialBarChart, RadialBar, PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import {
  CheckCircle2, XCircle, MinusCircle, Clock, Share2,
  RotateCcw, Trophy, ChevronDown, ChevronUp, Home
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Navbar } from '../components/layout/Navbar';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import api from '../lib/api';
import type { Attempt, Quiz, Question } from '../types';
import { formatTime, cn } from '../lib/utils';

// Animated circular progress
const CircularScore: React.FC<{ percentage: number; passed: boolean }> = ({ percentage, passed }) => {
  const [current, setCurrent] = useState(0);
  const r = 70;
  const circumference = 2 * Math.PI * r;

  useEffect(() => {
    const timer = setTimeout(() => {
      let start = 0;
      const increment = percentage / 60;
      const id = setInterval(() => {
        start += increment;
        if (start >= percentage) { setCurrent(percentage); clearInterval(id); }
        else setCurrent(Math.floor(start));
      }, 16);
      return () => clearInterval(id);
    }, 400);
    return () => clearTimeout(timer);
  }, [percentage]);

  const strokeDashoffset = circumference - (current / 100) * circumference;
  const color = passed ? '#10b981' : percentage >= 50 ? '#f59e0b' : '#ef4444';

  return (
    <div className="relative w-40 h-40 mx-auto">
      <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
        <circle cx="80" cy="80" r={r} fill="none" stroke="#f1f5f9" strokeWidth="12" />
        <circle
          cx="80" cy="80" r={r}
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-100 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-black" style={{ color }}>{current}%</span>
        <span className="text-xs text-slate-400 font-medium">score</span>
      </div>
    </div>
  );
};

export const Results: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedQuestion, setExpandedQuestion] = useState<number | null>(null);

  useEffect(() => {
    api.get(`/attempts/${id}`)
      .then(({ data }) => setAttempt(data.attempt))
      .catch(() => toast.error('Failed to load results'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-slate-950">
        <div className="w-10 h-10 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!attempt) return null;

  const quiz = attempt.quiz as Quiz;
  const pieData = [
    { name: 'Correct', value: attempt.correctAnswers, color: '#10b981' },
    { name: 'Incorrect', value: attempt.incorrectAnswers, color: '#ef4444' },
    { name: 'Skipped', value: attempt.skippedAnswers, color: '#94a3b8' },
  ].filter((d) => d.value > 0);

  const handleShare = async () => {
    const text = `I scored ${attempt.percentage}% on "${quiz.title}" on QuizMaker!`;
    if (navigator.share) {
      await navigator.share({ title: 'My Quiz Result', text });
    } else {
      await navigator.clipboard.writeText(text);
      toast.success('Result copied to clipboard!');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 pt-24 pb-16">
        {/* Result header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-8 mb-6 text-center"
        >
          {attempt.passed ? (
            <div className="inline-flex p-3 bg-emerald-100 dark:bg-emerald-950/30 rounded-2xl mb-4">
              <Trophy className="w-8 h-8 text-emerald-600" />
            </div>
          ) : (
            <div className="inline-flex p-3 bg-red-100 dark:bg-red-950/30 rounded-2xl mb-4">
              <XCircle className="w-8 h-8 text-red-500" />
            </div>
          )}

          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">
            {attempt.passed ? 'Congratulations!' : 'Keep practicing!'}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mb-6">
            You completed <strong className="text-slate-700 dark:text-slate-300">{quiz.title}</strong>
          </p>

          <CircularScore percentage={attempt.percentage} passed={attempt.passed} />

          <div className="mt-4">
            <Badge
              variant={attempt.passed ? 'success' : 'danger'}
              className="text-sm px-4 py-1.5"
            >
              {attempt.passed ? '✓ Passed' : '✗ Failed'} — Passing score: {quiz.passingScore}%
            </Badge>
          </div>

          {/* Quick stats */}
          <div className="grid grid-cols-4 gap-3 mt-8">
            {[
              { label: 'Correct', value: attempt.correctAnswers, color: 'text-emerald-600' },
              { label: 'Incorrect', value: attempt.incorrectAnswers, color: 'text-red-500' },
              { label: 'Skipped', value: attempt.skippedAnswers, color: 'text-slate-400' },
              { label: 'Time Taken', value: formatTime(attempt.timeTaken), color: 'text-blue-600' },
            ].map((stat) => (
              <div key={stat.label} className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3">
                <div className={`text-xl font-black ${stat.color}`}>{stat.value}</div>
                <div className="text-xs text-slate-500 mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex flex-wrap justify-center gap-3 mt-6">
            <Link to={`/quiz/${typeof quiz === 'object' ? quiz._id : quiz}`}>
              <Button variant="outline" leftIcon={<RotateCcw className="w-4 h-4" />}>
                Retake Quiz
              </Button>
            </Link>
            <Button
              variant="outline"
              leftIcon={<Share2 className="w-4 h-4" />}
              onClick={handleShare}
            >
              Share Result
            </Button>
            <Link to="/dashboard">
              <Button variant="ghost" leftIcon={<Home className="w-4 h-4" />}>
                Dashboard
              </Button>
            </Link>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-5 gap-6 mb-6">
          {/* Pie Chart */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-6"
          >
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Performance Breakdown</h2>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
                  {pieData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value, name) => [`${value} questions`, name]} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-col gap-2 mt-2">
              {pieData.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-slate-600 dark:text-slate-400">{item.name}</span>
                  </div>
                  <span className="font-semibold text-slate-900 dark:text-white">{item.value}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Score bar */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-6"
          >
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Score Overview</h2>
            <div className="space-y-4">
              {[
                { label: 'Your Score', value: attempt.percentage, color: attempt.passed ? '#10b981' : '#ef4444', max: 100 },
                { label: 'Passing Score', value: quiz.passingScore, color: '#3b82f6', max: 100 },
                { label: 'Accuracy', value: Math.round((attempt.correctAnswers / attempt.totalQuestions) * 100), color: '#8b5cf6', max: 100 },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-slate-600 dark:text-slate-400">{item.label}</span>
                    <span className="font-semibold text-slate-900 dark:text-white">{item.value}%</span>
                  </div>
                  <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.value}%` }}
                      transition={{ delay: 0.4, duration: 0.8, ease: 'easeOut' }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Detailed Answer Review */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800"
        >
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Answer Review</h2>
            <p className="text-sm text-slate-500 mt-0.5">Click any question to see details</p>
          </div>

          <div className="divide-y divide-slate-50 dark:divide-slate-800">
            {quiz.questions?.map((question: Question, idx: number) => {
              const answer = attempt.answers[idx];
              const isCorrect = answer?.isCorrect;
              const isSkipped = answer?.selectedAnswer === null;
              const isExpanded = expandedQuestion === idx;
              const LABELS = ['A', 'B', 'C', 'D'];

              return (
                <div key={idx} className="overflow-hidden">
                  <button
                    onClick={() => setExpandedQuestion(isExpanded ? null : idx)}
                    className="w-full flex items-center gap-4 px-6 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-left"
                  >
                    <div className={cn(
                      'w-7 h-7 rounded-full flex items-center justify-center shrink-0',
                      isSkipped ? 'bg-slate-100 dark:bg-slate-800' : isCorrect ? 'bg-emerald-100 dark:bg-emerald-950/30' : 'bg-red-100 dark:bg-red-950/30'
                    )}>
                      {isSkipped ? (
                        <MinusCircle className="w-4 h-4 text-slate-400" />
                      ) : isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-500" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                        {idx + 1}. {question.title}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {answer?.timeTaken > 0 && (
                        <span className="flex items-center gap-1 text-xs text-slate-400">
                          <Clock className="w-3 h-3" />
                          {formatTime(answer.timeTaken)}
                        </span>
                      )}
                      <Badge variant={isSkipped ? 'default' : isCorrect ? 'success' : 'danger'} size="sm">
                        {isSkipped ? 'Skipped' : isCorrect ? '+' + question.points : '0'}
                      </Badge>
                      {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                    </div>
                  </button>

                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      className="px-6 pb-5 border-t border-slate-50 dark:border-slate-800"
                    >
                      <div className="pt-4 space-y-2">
                        {question.options.map((option, optIdx) => {
                          const isSelected = answer?.selectedAnswer === optIdx;
                          const isCorrectOpt = question.correctAnswer === optIdx;
                          return (
                            <div
                              key={optIdx}
                              className={cn(
                                'flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm border',
                                isCorrectOpt ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300' :
                                isSelected && !isCorrectOpt ? 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900 text-red-800 dark:text-red-300' :
                                'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                              )}
                            >
                              <span className="w-5 h-5 rounded-md bg-current/10 flex items-center justify-center text-xs font-bold shrink-0">
                                {LABELS[optIdx]}
                              </span>
                              <span className="flex-1">{option}</span>
                              {isCorrectOpt && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                              {isSelected && !isCorrectOpt && <XCircle className="w-4 h-4 text-red-500 shrink-0" />}
                            </div>
                          );
                        })}

                        {question.explanation && (
                          <div className="mt-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900 rounded-xl p-3">
                            <p className="text-xs font-semibold text-blue-700 dark:text-blue-400 mb-1">Explanation</p>
                            <p className="text-sm text-blue-600 dark:text-blue-300">{question.explanation}</p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
};
