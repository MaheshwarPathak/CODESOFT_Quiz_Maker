/**
 * Seed script — populates the database with demo quizzes and a test user.
 * Run: npx ts-node src/scripts/seed.ts
 */
import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import User from '../models/User';
import Quiz from '../models/Quiz';

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/quizmaker';

const DEMO_USER = {
  name: 'Demo User',
  email: 'demo@quizmaker.app',
  password: 'Demo1234!',
};

const SEED_QUIZZES = [
  {
    title: 'JavaScript Fundamentals',
    description: 'Test your knowledge of core JavaScript concepts — variables, closures, async/await, and the event loop.',
    category: 'Technology',
    difficulty: 'medium' as const,
    tags: ['javascript', 'web', 'programming'],
    timeLimit: 10,
    passingScore: 60,
    isPublished: true,
    isDraft: false,
    questions: [
      {
        title: 'What does the typeof operator return for a function?',
        options: ['"function"', '"object"', '"callable"', '"undefined"'],
        correctAnswer: 0,
        explanation: 'Functions are a subtype of objects but typeof returns "function".',
        difficulty: 'easy' as const,
        points: 1,
        order: 0,
      },
      {
        title: 'Which method is used to create a shallow copy of an array?',
        options: ['Array.from()', 'arr.clone()', 'arr.copy()', 'arr.duplicate()'],
        correctAnswer: 0,
        explanation: 'Array.from() and spread syntax [...arr] both create shallow copies.',
        difficulty: 'easy' as const,
        points: 1,
        order: 1,
      },
      {
        title: 'What is the output of: console.log(typeof null)?',
        options: ['"object"', '"null"', '"undefined"', '"boolean"'],
        correctAnswer: 0,
        explanation: 'This is a known JavaScript quirk — null returns "object" due to a legacy bug.',
        difficulty: 'medium' as const,
        points: 2,
        order: 2,
      },
      {
        title: 'Which of the following is NOT a valid way to declare a variable in JavaScript?',
        options: ['int x = 5', 'var x = 5', 'let x = 5', 'const x = 5'],
        correctAnswer: 0,
        explanation: '"int" is not a JavaScript keyword. Use var, let, or const.',
        difficulty: 'easy' as const,
        points: 1,
        order: 3,
      },
      {
        title: 'What does Promise.all() do when one promise rejects?',
        options: [
          'Immediately rejects with that reason',
          'Waits for all promises then rejects',
          'Ignores the rejection and resolves others',
          'Returns undefined for the rejected promise',
        ],
        correctAnswer: 0,
        explanation: 'Promise.all() fast-fails — any rejection causes the entire promise to reject immediately.',
        difficulty: 'hard' as const,
        points: 3,
        order: 4,
      },
    ],
  },
  {
    title: 'World Geography Quiz',
    description: 'How well do you know the countries, capitals, and landmarks of our world?',
    category: 'Geography',
    difficulty: 'easy' as const,
    tags: ['geography', 'world', 'capitals'],
    timeLimit: 8,
    passingScore: 50,
    isPublished: true,
    isDraft: false,
    questions: [
      {
        title: 'What is the capital of Australia?',
        options: ['Canberra', 'Sydney', 'Melbourne', 'Brisbane'],
        correctAnswer: 0,
        explanation: 'Canberra is Australia\'s capital, chosen as a compromise between Sydney and Melbourne.',
        difficulty: 'easy' as const,
        points: 1,
        order: 0,
      },
      {
        title: 'Which country has the largest land area in the world?',
        options: ['Russia', 'Canada', 'China', 'United States'],
        correctAnswer: 0,
        explanation: 'Russia spans ~17 million km², making it the world\'s largest country by area.',
        difficulty: 'easy' as const,
        points: 1,
        order: 1,
      },
      {
        title: 'The Amazon River flows primarily through which country?',
        options: ['Brazil', 'Peru', 'Colombia', 'Venezuela'],
        correctAnswer: 0,
        explanation: 'About 60% of the Amazon basin lies within Brazil.',
        difficulty: 'easy' as const,
        points: 1,
        order: 2,
      },
      {
        title: 'Which is the smallest country in the world?',
        options: ['Vatican City', 'Monaco', 'San Marino', 'Liechtenstein'],
        correctAnswer: 0,
        explanation: 'Vatican City covers just 0.44 km² within Rome, Italy.',
        difficulty: 'easy' as const,
        points: 1,
        order: 3,
      },
    ],
  },
  {
    title: 'React & TypeScript Deep Dive',
    description: 'Advanced questions on React hooks, TypeScript generics, performance patterns, and component design.',
    category: 'Technology',
    difficulty: 'hard' as const,
    tags: ['react', 'typescript', 'frontend', 'hooks'],
    timeLimit: 15,
    passingScore: 70,
    isPublished: true,
    isDraft: false,
    questions: [
      {
        title: 'Which hook should you use to avoid recalculating expensive values on every render?',
        options: ['useMemo', 'useCallback', 'useRef', 'useEffect'],
        correctAnswer: 0,
        explanation: 'useMemo memoizes the result of a computation, recomputing only when dependencies change.',
        difficulty: 'medium' as const,
        points: 2,
        order: 0,
      },
      {
        title: 'What TypeScript utility type makes all properties of a type optional?',
        options: ['Partial<T>', 'Optional<T>', 'Nullable<T>', 'Maybe<T>'],
        correctAnswer: 0,
        explanation: 'Partial<T> constructs a type with all properties set to optional.',
        difficulty: 'medium' as const,
        points: 2,
        order: 1,
      },
      {
        title: 'What is the key difference between useCallback and useMemo?',
        options: [
          'useCallback memoizes a function; useMemo memoizes a value',
          'useCallback memoizes a value; useMemo memoizes a function',
          'They are identical in behavior',
          'useCallback works only with async functions',
        ],
        correctAnswer: 0,
        explanation: 'useCallback returns a memoized callback function. useMemo returns a memoized computed value.',
        difficulty: 'hard' as const,
        points: 3,
        order: 2,
      },
      {
        title: 'In React 18, what does startTransition do?',
        options: [
          'Marks state updates as non-urgent, keeping the UI responsive',
          'Starts a CSS transition animation',
          'Batches multiple setState calls',
          'Lazy-loads a component',
        ],
        correctAnswer: 0,
        explanation: 'startTransition lets you deprioritize state updates, allowing React to keep rendering urgent updates.',
        difficulty: 'hard' as const,
        points: 3,
        order: 3,
      },
      {
        title: 'Which TypeScript keyword is used to assert that a value is not null or undefined?',
        options: ['Non-null assertion (!)', 'as keyword', 'is keyword', 'satisfies keyword'],
        correctAnswer: 0,
        explanation: 'The non-null assertion operator (!) tells TypeScript a value will never be null/undefined.',
        difficulty: 'medium' as const,
        points: 2,
        order: 4,
      },
    ],
  },
  {
    title: 'General Knowledge Challenge',
    description: 'A mixed bag of trivia covering science, history, pop culture, and more.',
    category: 'General Knowledge',
    difficulty: 'mixed' as const,
    tags: ['trivia', 'general', 'mixed'],
    timeLimit: 12,
    passingScore: 55,
    isPublished: true,
    isDraft: false,
    questions: [
      {
        title: 'What is the chemical symbol for gold?',
        options: ['Au', 'Ag', 'Fe', 'Go'],
        correctAnswer: 0,
        explanation: 'Au comes from the Latin word "Aurum", meaning gold.',
        difficulty: 'easy' as const,
        points: 1,
        order: 0,
      },
      {
        title: 'Who painted the Sistine Chapel ceiling?',
        options: ['Michelangelo', 'Leonardo da Vinci', 'Raphael', 'Donatello'],
        correctAnswer: 0,
        explanation: 'Michelangelo painted the Sistine Chapel ceiling between 1508 and 1512.',
        difficulty: 'easy' as const,
        points: 1,
        order: 1,
      },
      {
        title: 'In what year did the Berlin Wall fall?',
        options: ['1989', '1991', '1987', '1993'],
        correctAnswer: 0,
        explanation: 'The Berlin Wall fell on November 9, 1989, symbolizing the end of the Cold War.',
        difficulty: 'medium' as const,
        points: 2,
        order: 2,
      },
      {
        title: 'What is the speed of light in a vacuum (approximately)?',
        options: ['300,000 km/s', '150,000 km/s', '450,000 km/s', '200,000 km/s'],
        correctAnswer: 0,
        explanation: 'Light travels at approximately 299,792 km/s in a vacuum.',
        difficulty: 'medium' as const,
        points: 2,
        order: 3,
      },
      {
        title: 'Which planet has the most moons in our solar system?',
        options: ['Saturn', 'Jupiter', 'Uranus', 'Neptune'],
        correctAnswer: 0,
        explanation: 'Saturn overtook Jupiter in moon count — it now has 146 confirmed moons (as of 2023).',
        difficulty: 'hard' as const,
        points: 3,
        order: 4,
      },
    ],
  },
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing demo data
    await User.deleteMany({ email: DEMO_USER.email });
    const existingTitles = SEED_QUIZZES.map((q) => q.title);
    await Quiz.deleteMany({ title: { $in: existingTitles } });

    // Create demo user
    const user = await User.create(DEMO_USER);
    console.log(`✅ Demo user created: ${DEMO_USER.email} / ${DEMO_USER.password}`);

    // Create quizzes
    for (const quizData of SEED_QUIZZES) {
      const quiz = await Quiz.create({ ...quizData, creator: user._id });
      await User.findByIdAndUpdate(user._id, { $push: { quizzesCreated: quiz._id } });
      console.log(`✅ Quiz created: "${quiz.title}"`);
    }

    console.log('\n🎉 Seed complete!');
    console.log('   Login: demo@quizmaker.app / Demo1234!');
  } catch (err) {
    console.error('❌ Seed failed:', err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();
