import mongoose, { Document, Schema } from 'mongoose';

export interface IQuestion {
  _id?: mongoose.Types.ObjectId;
  title: string;
  options: string[];
  correctAnswer: number; // index 0-3
  explanation?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
  order: number;
}

export interface IQuiz extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  description: string;
  thumbnail?: string;
  category: string;
  tags: string[];
  difficulty: 'easy' | 'medium' | 'hard' | 'mixed';
  questions: IQuestion[];
  creator: mongoose.Types.ObjectId;
  timeLimit: number; // in minutes, 0 = no limit
  passingScore: number; // percentage
  isPublished: boolean;
  isDraft: boolean;
  totalAttempts: number;
  averageScore: number;
  rating: number;
  ratingCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const questionSchema = new Schema<IQuestion>({
  title: {
    type: String,
    required: [true, 'Question title is required'],
    trim: true,
  },
  options: {
    type: [String],
    required: true,
    validate: {
      validator: (v: string[]) => v.length === 4,
      message: 'Each question must have exactly 4 options',
    },
  },
  correctAnswer: {
    type: Number,
    required: true,
    min: 0,
    max: 3,
  },
  explanation: { type: String, default: '' },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium',
  },
  points: { type: Number, default: 1, min: 1, max: 10 },
  order: { type: Number, default: 0 },
});

const quizSchema = new Schema<IQuiz>(
  {
    title: {
      type: String,
      required: [true, 'Quiz title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    thumbnail: { type: String, default: '' },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    tags: [{ type: String, trim: true }],
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard', 'mixed'],
      default: 'medium',
    },
    questions: [questionSchema],
    creator: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    timeLimit: { type: Number, default: 0, min: 0 },
    passingScore: { type: Number, default: 60, min: 0, max: 100 },
    isPublished: { type: Boolean, default: false },
    isDraft: { type: Boolean, default: true },
    totalAttempts: { type: Number, default: 0 },
    averageScore: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Index for search
quizSchema.index({ title: 'text', description: 'text', tags: 'text' });
quizSchema.index({ category: 1, difficulty: 1, isPublished: 1 });

export default mongoose.model<IQuiz>('Quiz', quizSchema);
