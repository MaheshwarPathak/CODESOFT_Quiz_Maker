import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Search } from 'lucide-react';
import { Button } from '../components/ui/Button';

export const NotFound: React.FC = () => (
  <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 flex items-center justify-center p-4">
    <div className="text-center max-w-md">
      <div className="text-8xl font-black text-slate-200 dark:text-slate-800 mb-4 select-none">404</div>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Page not found</h1>
      <p className="text-slate-500 dark:text-slate-400 mb-8">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <div className="flex justify-center gap-3">
        <Link to="/">
          <Button leftIcon={<Home className="w-4 h-4" />}>Go home</Button>
        </Link>
        <Link to="/quizzes">
          <Button variant="outline" leftIcon={<Search className="w-4 h-4" />}>Browse quizzes</Button>
        </Link>
      </div>
    </div>
  </div>
);
