import mongoose, { Document, Schema } from 'mongoose';

export interface IAnswerRecord {
  questionId: mongoose.Types.ObjectId;
  selectedAnswer: number | null; // null = skipped
  isCorrect: boolean;
  timeTaken: number; // seconds
  markedForReview: boolean;
}

export interface IAttempt extends Document {
  _id: mongoose.Types.ObjectId;
  quiz: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  answers: IAnswerRecord[];
  score: number; // raw score
  percentage: number; // percentage score
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  skippedAnswers: number;
  timeTaken: number; // total seconds
  passed: boolean;
  completedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const answerRecordSchema = new Schema<IAnswerRecord>({
  questionId: { type: Schema.Types.ObjectId, required: true },
  selectedAnswer: { type: Number, default: null },
  isCorrect: { type: Boolean, default: false },
  timeTaken: { type: Number, default: 0 },
  markedForReview: { type: Boolean, default: false },
});

const attemptSchema = new Schema<IAttempt>(
  {
    quiz: {
      type: Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    answers: [answerRecordSchema],
    score: { type: Number, default: 0 },
    percentage: { type: Number, default: 0 },
    totalQuestions: { type: Number, required: true },
    correctAnswers: { type: Number, default: 0 },
    incorrectAnswers: { type: Number, default: 0 },
    skippedAnswers: { type: Number, default: 0 },
    timeTaken: { type: Number, default: 0 },
    passed: { type: Boolean, default: false },
    completedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

attemptSchema.index({ user: 1, quiz: 1, createdAt: -1 });

export default mongoose.model<IAttempt>('Attempt', attemptSchema);
