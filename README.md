# QuizMaker — Online Quiz Platform

A production-grade full-stack quiz application built with React, TypeScript, Node.js, Express, and MongoDB.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 · TypeScript · Vite · Tailwind CSS v4 |
| State | Zustand + Persist |
| Forms | React Hook Form + Zod |
| Animations | Framer Motion |
| Charts | Recharts |
| Drag & Drop | @dnd-kit |
| Backend | Node.js · Express · TypeScript |
| Database | MongoDB · Mongoose |
| Auth | JWT (bcryptjs) |
| Security | Helmet · CORS · Rate Limiting |

---

## Project Structure

```
Quiz_Maker/
├── frontend/               # Vite + React app
│   └── src/
│       ├── components/
│       │   ├── ui/         # Button, Input, Badge, Select, Modal, Skeleton
│       │   └── layout/     # Navbar, DashboardLayout
│       ├── pages/
│       │   ├── auth/       # Login, Register
│       │   ├── Landing.tsx
│       │   ├── Dashboard.tsx
│       │   ├── QuizList.tsx
│       │   ├── QuizDetail.tsx
│       │   ├── QuizCreate.tsx
│       │   ├── QuizTake.tsx
│       │   ├── Results.tsx
│       │   ├── MyQuizzes.tsx
│       │   └── Profile.tsx
│       ├── store/          # authStore, themeStore (Zustand)
│       ├── lib/            # api.ts (axios), utils.ts
│       └── types/          # All TypeScript interfaces
│
└── backend/                # Express API
    └── src/
        ├── config/         # database.ts
        ├── controllers/    # authController, quizController, attemptController
        ├── middleware/      # auth.ts (JWT), errorHandler.ts
        ├── models/         # User, Quiz, Attempt (Mongoose)
        ├── routes/         # authRoutes, quizRoutes, attemptRoutes
        ├── utils/          # generateToken.ts
        └── scripts/        # seed.ts
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB running locally (`mongod`) or a MongoDB Atlas URI

---

### 1. Install dependencies

```bash
# From the project root
npm run install:all
```

### 2. Configure backend

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` and set:

```env
MONGODB_URI=mongodb://localhost:27017/quizmaker
JWT_SECRET=your_super_secret_key_here
```

### 3. Seed the database (optional)

```bash
cd backend
npm run seed
```

This creates:
- Demo user: `demo@quizmaker.app` / `Demo1234!`
- 4 sample quizzes across different categories

### 4. Start the backend

```bash
cd backend
npm run dev
# Runs on http://localhost:5000
```

### 5. Start the frontend

```bash
cd frontend
npm run dev
# Runs on http://localhost:5173
```

---

## API Reference

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user (auth) |
| PUT | `/api/auth/profile` | Update profile (auth) |

### Quizzes
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/quizzes` | List published quizzes (filterable) |
| GET | `/api/quizzes/my` | My quizzes (auth) |
| GET | `/api/quizzes/categories` | All categories |
| GET | `/api/quizzes/:id` | Single quiz |
| POST | `/api/quizzes` | Create quiz (auth) |
| PUT | `/api/quizzes/:id` | Update quiz (auth) |
| DELETE | `/api/quizzes/:id` | Delete quiz (auth) |
| POST | `/api/quizzes/:id/attempt` | Submit attempt (auth) |

### Attempts
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/attempts` | My attempts (auth) |
| GET | `/api/attempts/stats` | Dashboard stats (auth) |
| GET | `/api/attempts/:id` | Single attempt detail (auth) |

---

## Features

### Frontend
- **Landing page** — animated hero, stats, features grid, testimonials carousel, CTA
- **Auth** — login/register with form validation, password strength meter, remember me
- **Dashboard** — personalized greeting, stats cards, recent activity, my quizzes list
- **Quiz Creator** — drag-and-drop question reordering, auto-save draft, tag system, publish toggle
- **Quiz Browser** — grid layout, search, difficulty/category filters, pagination
- **Quiz Detail** — preview page with stats before taking
- **Quiz Taking** — one question at a time, sidebar navigator, countdown timer, keyboard shortcuts, flag for review
- **Results** — animated circular score, pie chart breakdown, per-question review with explanations
- **Dark mode** — class-based, persisted to localStorage
- **Responsive** — works on all screen sizes

### Backend
- MVC architecture with clean separation
- JWT middleware protecting all authenticated routes
- Rate limiting (100 req/15min general, 20 req/15min on auth)
- Helmet for security headers
- Proper error handling with typed error middleware
- MongoDB text search indexing on quizzes

---

## Design System

| Token | Value |
|-------|-------|
| Primary | `#2563EB` (blue-600) |
| Secondary | `#0F172A` (slate-900) |
| Accent | `#7C3AED` (violet-600) |
| Background | `#F8FAFC` |
| Font | Inter |

---

## Production Build

```bash
# Frontend
cd frontend && npm run build
# Output: frontend/dist/

# Backend
cd backend && npm run build
# Output: backend/dist/
# Start: node backend/dist/server.js
```
