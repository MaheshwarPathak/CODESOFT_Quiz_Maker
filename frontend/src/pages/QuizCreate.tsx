import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, useFieldArray, type UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor,
  useSensor, useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import {
  SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  PlusCircle, Trash2, GripVertical, ChevronDown, ChevronUp,
  Save, Eye, Tag, X, AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Badge } from '../components/ui/Badge';
import api from '../lib/api';
import { CATEGORIES, generateId, cn } from '../lib/utils';

// ─── Schema ───────────────────────────────────────────────────────────────────
const questionSchema = z.object({
  id: z.string(),
  title: z.string().min(5, 'Question must be at least 5 characters'),
  options: z.tuple([
    z.string().min(1, 'Option A required'),
    z.string().min(1, 'Option B required'),
    z.string().min(1, 'Option C required'),
    z.string().min(1, 'Option D required'),
  ]),
  correctAnswer: z.number().min(0).max(3),
  explanation: z.string().optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  points: z.number().min(1).max(10),
});

const quizSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 chars').max(150),
  description: z.string().min(20, 'Description must be at least 20 chars').max(500),
  category: z.string().min(1, 'Select a category'),
  difficulty: z.enum(['easy', 'medium', 'hard', 'mixed']),
  timeLimit: z.number().min(0),
  passingScore: z.number().min(1).max(100),
  isPublished: z.boolean(),
  questions: z.array(questionSchema).min(1, 'Add at least one question'),
});

type QuizFormValues = z.infer<typeof quizSchema>;

function createEmptyQuestion() {
  return {
    id: generateId(),
    title: '',
    options: ['', '', '', ''] as [string, string, string, string],
    correctAnswer: 0,
    explanation: '',
    difficulty: 'medium' as const,
    points: 1,
  };
}

// ─── Sortable Question Card ───────────────────────────────────────────────────
interface SortableQuestionProps {
  id: string;
  index: number;
  form: UseFormReturn<QuizFormValues>;
  onRemove: () => void;
}

const SortableQuestion: React.FC<SortableQuestionProps> = ({ id, index, form, onRemove }) => {
  const [expanded, setExpanded] = useState(true);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const { register, formState: { errors }, watch, setValue } = form;
  const qErrors = errors.questions?.[index];
  const correctAnswer = watch(`questions.${index}.correctAnswer`);
  const LABELS = ['A', 'B', 'C', 'D'];

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'bg-white dark:bg-slate-900 rounded-2xl border transition-all',
        isDragging ? 'border-blue-400 shadow-xl' : 'border-slate-100 dark:border-slate-800'
      )}
    >
      {/* Question header */}
      <div className="flex items-center gap-3 px-5 py-4 cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <button
          type="button"
          className="text-slate-300 dark:text-slate-600 hover:text-slate-500 cursor-grab active:cursor-grabbing touch-none"
          {...attributes}
          {...listeners}
          onClick={(e) => e.stopPropagation()}
        >
          <GripVertical className="w-4 h-4" />
        </button>

        <div className="w-6 h-6 bg-blue-100 dark:bg-blue-950/40 rounded-lg flex items-center justify-center text-xs font-bold text-blue-600">
          {index + 1}
        </div>

        <span className="flex-1 text-sm font-medium text-slate-700 dark:text-slate-300 truncate">
          {watch(`questions.${index}.title`) || `Question ${index + 1}`}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onRemove(); }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          {expanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </div>
      </div>

      {expanded && (
        <div className="px-5 pb-5 space-y-4 border-t border-slate-50 dark:border-slate-800 pt-4">
          <Textarea
            label="Question"
            placeholder="Enter your question here..."
            rows={2}
            error={qErrors?.title?.message}
            {...register(`questions.${index}.title`)}
          />

          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Answer Options <span className="text-xs text-slate-400">(click letter to mark correct)</span>
            </p>
            <div className="space-y-2">
              {LABELS.map((label, optIdx) => (
                <div key={optIdx} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setValue(`questions.${index}.correctAnswer`, optIdx)}
                    className={cn(
                      'w-7 h-7 rounded-lg text-xs font-bold border-2 transition-all shrink-0',
                      Number(correctAnswer) === optIdx
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:border-emerald-400 hover:text-emerald-600'
                    )}
                  >
                    {label}
                  </button>
                  <input
                    type="text"
                    placeholder={`Option ${label}`}
                    className={cn(
                      'flex-1 px-3 py-2 text-sm rounded-lg border transition-all',
                      'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100',
                      'focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500',
                      qErrors?.options?.[optIdx]
                        ? 'border-red-400'
                        : Number(correctAnswer) === optIdx
                        ? 'border-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/10'
                        : 'border-slate-200 dark:border-slate-700'
                    )}
                    {...register(`questions.${index}.options.${optIdx as 0 | 1 | 2 | 3}`)}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Select
              label="Difficulty"
              options={[
                { value: 'easy', label: 'Easy' },
                { value: 'medium', label: 'Medium' },
                { value: 'hard', label: 'Hard' },
              ]}
              {...register(`questions.${index}.difficulty`)}
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Points</label>
              <input
                type="number"
                min={1}
                max={10}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                {...register(`questions.${index}.points`, { valueAsNumber: true })}
              />
            </div>
            <Input
              label="Explanation (opt.)"
              placeholder="Why correct?"
              {...register(`questions.${index}.explanation`)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
export const QuizCreate: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const isEditing = Boolean(id);

  const form = useForm<QuizFormValues>({
    resolver: zodResolver(quizSchema),
    defaultValues: {
      title: '',
      description: '',
      category: '',
      difficulty: 'medium',
      timeLimit: 0,
      passingScore: 60,
      isPublished: false,
      questions: [createEmptyQuestion()],
    },
  });

  const { control, handleSubmit, formState: { errors }, reset, watch, register } = form;
  const { fields, append, remove, move } = useFieldArray({ control, name: 'questions' });

  // Load quiz for editing
  useEffect(() => {
    if (!id) return;
    api.get(`/quizzes/${id}`)
      .then(({ data }) => {
        const q = data.quiz;
        reset({
          title: q.title,
          description: q.description,
          category: q.category,
          difficulty: q.difficulty,
          timeLimit: q.timeLimit,
          passingScore: q.passingScore,
          isPublished: q.isPublished,
          questions: q.questions.map((qs: {
            title: string; options: [string, string, string, string];
            correctAnswer: number; explanation?: string;
            difficulty: 'easy' | 'medium' | 'hard'; points: number;
          }) => ({
            id: generateId(),
            title: qs.title,
            options: qs.options,
            correctAnswer: qs.correctAnswer,
            explanation: qs.explanation || '',
            difficulty: qs.difficulty,
            points: qs.points,
          })),
        });
        setTags(q.tags || []);
      })
      .catch(() => toast.error('Failed to load quiz'));
  }, [id, reset]);

  // Auto-save draft every 30s
  const autoSave = useCallback(async () => {
    const data = form.getValues();
    if (!data.title || !isEditing || !id) return;
    try {
      await api.put(`/quizzes/${id}`, { ...data, tags, isDraft: true, isPublished: false });
      setLastSaved(new Date());
    } catch { /* silent */ }
  }, [form, tags, isEditing, id]);

  useEffect(() => {
    const interval = setInterval(autoSave, 30000);
    return () => clearInterval(interval);
  }, [autoSave]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = fields.findIndex((f) => f.id === active.id);
      const newIndex = fields.findIndex((f) => f.id === over.id);
      move(oldIndex, newIndex);
    }
  };

  const addTag = () => {
    const tag = tagInput.trim().toLowerCase();
    if (tag && !tags.includes(tag) && tags.length < 8) {
      setTags([...tags, tag]);
      setTagInput('');
    }
  };

  const onSubmit = async (data: QuizFormValues, publish: boolean) => {
    setSaving(true);
    try {
      const payload = {
        ...data,
        tags,
        isPublished: publish,
        isDraft: !publish,
        questions: data.questions.map((q, i) => ({ ...q, order: i })),
      };
      if (isEditing && id) {
        await api.put(`/quizzes/${id}`, payload);
        toast.success(publish ? 'Quiz published!' : 'Quiz saved!');
      } else {
        const { data: res } = await api.post('/quizzes', payload);
        toast.success(publish ? 'Quiz published!' : 'Quiz saved as draft!');
        navigate(`/edit/${res.quiz._id}`);
      }
      setLastSaved(new Date());
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to save quiz';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const titleValue = watch('title');

  return (
    <DashboardLayout>
      <div className="p-6 lg:p-8 max-w-4xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              {isEditing ? 'Edit Quiz' : 'Create New Quiz'}
            </h1>
            {lastSaved && (
              <p className="text-xs text-slate-400 mt-1">
                Auto-saved at {lastSaved.toLocaleTimeString()}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Save className="w-3.5 h-3.5" />}
              loading={saving}
              onClick={() => { void handleSubmit((d) => onSubmit(d, false))(); }}
            >
              Save Draft
            </Button>
            <Button
              size="sm"
              leftIcon={<Eye className="w-3.5 h-3.5" />}
              loading={saving}
              onClick={() => { void handleSubmit((d) => onSubmit(d, true))(); }}
            >
              Publish
            </Button>
          </div>
        </div>

        {/* Quiz Settings */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-6 mb-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Quiz Details</h2>

          <Input
            label="Quiz Title"
            placeholder="e.g. JavaScript Fundamentals Quiz"
            error={errors.title?.message}
            {...register('title')}
          />
          <Textarea
            label="Description"
            placeholder="Describe what this quiz covers..."
            rows={3}
            error={errors.description?.message}
            {...register('description')}
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Category"
              options={[{ value: '', label: 'Select category…' }, ...CATEGORIES.map((c) => ({ value: c, label: c }))]}
              error={errors.category?.message}
              {...register('category')}
            />
            <Select
              label="Overall Difficulty"
              options={[
                { value: 'easy', label: 'Easy' },
                { value: 'medium', label: 'Medium' },
                { value: 'hard', label: 'Hard' },
                { value: 'mixed', label: 'Mixed' },
              ]}
              {...register('difficulty')}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Time Limit (minutes, 0 = unlimited)</label>
              <input
                type="number"
                min={0}
                placeholder="0"
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                {...register('timeLimit', { valueAsNumber: true })}
              />
              {errors.timeLimit && <p className="text-xs text-red-500">{errors.timeLimit.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Passing Score (%)</label>
              <input
                type="number"
                min={1}
                max={100}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                {...register('passingScore', { valueAsNumber: true })}
              />
              {errors.passingScore && <p className="text-xs text-red-500">{errors.passingScore.message}</p>}
            </div>
          </div>

          {/* Tags */}
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Tags</p>
            <div className="flex flex-wrap gap-2 mb-2">
              {tags.map((tag) => (
                <Badge key={tag} variant="blue" className="gap-1.5 cursor-default">
                  {tag}
                  <button type="button" onClick={() => setTags(tags.filter((t) => t !== tag))} className="hover:text-red-500">
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Add a tag…"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
                leftIcon={<Tag className="w-4 h-4" />}
              />
              <Button type="button" variant="outline" size="md" onClick={addTag}>Add</Button>
            </div>
          </div>
        </div>

        {/* Questions */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Questions <span className="text-slate-400 font-normal text-sm">({fields.length})</span>
            </h2>
            <Button
              type="button"
              size="sm"
              variant="outline"
              leftIcon={<PlusCircle className="w-3.5 h-3.5" />}
              onClick={() => append(createEmptyQuestion())}
            >
              Add Question
            </Button>
          </div>

          {errors.questions?.root?.message && (
            <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 dark:bg-red-950/20 border border-red-200 rounded-xl px-4 py-3 mb-4">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {errors.questions.root.message}
            </div>
          )}

          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={fields.map((f) => f.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-4">
                {fields.map((field, index) => (
                  <SortableQuestion
                    key={field.id}
                    id={field.id}
                    index={index}
                    form={form}
                    onRemove={() => {
                      if (fields.length > 1) remove(index);
                      else toast.error('Quiz must have at least one question');
                    }}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </div>

        {/* Bottom actions */}
        <div className="flex items-center justify-between bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 px-5 py-4">
          <div className="text-sm text-slate-500">
            {fields.length} question{fields.length !== 1 ? 's' : ''} · {titleValue || 'Untitled'}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="md"
              loading={saving}
              onClick={() => { void handleSubmit((d) => onSubmit(d, false))(); }}
            >
              Save Draft
            </Button>
            <Button
              size="md"
              loading={saving}
              onClick={() => { void handleSubmit((d) => onSubmit(d, true))(); }}
            >
              Publish Quiz
            </Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
