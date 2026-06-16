import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useEffect, lazy, Suspense } from 'react';

import { ProtectedRoute } from './components/ProtectedRoute';
import { ErrorBoundary } from './components/ErrorBoundary';
import { initTheme } from './store/themeStore';
import { useAuthStore } from './store/authStore';

// ── Lazy-loaded pages ─────────────────────────────────────────────────────────
const Landing    = lazy(() => import('./pages/Landing').then((m) => ({ default: m.Landing })));
const Login      = lazy(() => import('./pages/auth/Login').then((m) => ({ default: m.Login })));
const Register   = lazy(() => import('./pages/auth/Register').then((m) => ({ default: m.Register })));
const Dashboard  = lazy(() => import('./pages/Dashboard').then((m) => ({ default: m.Dashboard })));
const QuizList   = lazy(() => import('./pages/QuizList').then((m) => ({ default: m.QuizList })));
const QuizDetail = lazy(() => import('./pages/QuizDetail').then((m) => ({ default: m.QuizDetail })));
const QuizCreate = lazy(() => import('./pages/QuizCreate').then((m) => ({ default: m.QuizCreate })));
const QuizTake   = lazy(() => import('./pages/QuizTake').then((m) => ({ default: m.QuizTake })));
const Results    = lazy(() => import('./pages/Results').then((m) => ({ default: m.Results })));
const MyQuizzes  = lazy(() => import('./pages/MyQuizzes').then((m) => ({ default: m.MyQuizzes })));
const Profile    = lazy(() => import('./pages/Profile').then((m) => ({ default: m.Profile })));
const NotFound   = lazy(() => import('./pages/NotFound').then((m) => ({ default: m.NotFound })));

// Full-screen loading fallback
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-slate-950">
    <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
  </div>
);

function App() {
  const { fetchMe } = useAuthStore();

  useEffect(() => {
    initTheme();
    void fetchMe();

    // Handle forced logout from axios interceptor
    const handleLogout = () => { window.location.href = '/login'; };
    window.addEventListener('auth:logout', handleLogout);
    return () => window.removeEventListener('auth:logout', handleLogout);
  }, []);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
          {/* Public */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/quizzes" element={<QuizList />} />
          <Route path="/quiz/:id" element={<QuizDetail />} />

          {/* Taking a quiz requires auth */}
          <Route path="/take/:id" element={<ProtectedRoute><QuizTake /></ProtectedRoute>} />

          {/* Protected */}
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/create" element={<ProtectedRoute><QuizCreate /></ProtectedRoute>} />
          <Route path="/edit/:id" element={<ProtectedRoute><QuizCreate /></ProtectedRoute>} />
          <Route path="/my-quizzes" element={<ProtectedRoute><MyQuizzes /></ProtectedRoute>} />
          <Route path="/results/:id" element={<ProtectedRoute><Results /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

          {/* 404 */}
          <Route path="/404" element={<NotFound />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
          </Routes>
        </Suspense>

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#ffffff',
              color: '#0f172a',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              fontSize: '14px',
              fontFamily: 'Inter, sans-serif',
              boxShadow: '0 10px 40px -10px rgba(0,0,0,0.12)',
            },
            success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
            error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
