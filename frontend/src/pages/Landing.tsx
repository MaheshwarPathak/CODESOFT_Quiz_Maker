import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight, Zap, Shield, Timer, Users, Star, ChevronLeft, ChevronRight,
  BarChart3, Brain, Globe, CheckCircle2, Sparkles
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Navbar } from '../components/layout/Navbar';

const STATS = [
  { label: 'Quizzes Created', value: '12,000+' },
  { label: 'Active Users', value: '48,000+' },
  { label: 'Questions Asked', value: '380,000+' },
  { label: 'Countries', value: '95+' },
];

const FEATURES = [
  {
    icon: <Brain className="w-5 h-5" />,
    title: 'Smart Question Builder',
    desc: 'Drag-and-drop interface with rich text support, difficulty tagging, and auto-scoring.',
    color: 'bg-blue-50 text-blue-600 dark:bg-blue-950/30',
  },
  {
    icon: <Timer className="w-5 h-5" />,
    title: 'Timed Challenges',
    desc: 'Set countdown timers per quiz or per question. Keep participants on their toes.',
    color: 'bg-violet-50 text-violet-600 dark:bg-violet-950/30',
  },
  {
    icon: <BarChart3 className="w-5 h-5" />,
    title: 'Deep Analytics',
    desc: 'Detailed performance breakdowns, per-question stats, and trend charts.',
    color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30',
  },
  {
    icon: <Globe className="w-5 h-5" />,
    title: 'Share Anywhere',
    desc: 'Publish to the public, share via link, or embed in your site.',
    color: 'bg-amber-50 text-amber-600 dark:bg-amber-950/30',
  },
  {
    icon: <Shield className="w-5 h-5" />,
    title: 'Secure & Private',
    desc: 'Enterprise-grade security with JWT auth and encrypted data at rest.',
    color: 'bg-rose-50 text-rose-600 dark:bg-rose-950/30',
  },
  {
    icon: <Users className="w-5 h-5" />,
    title: 'Team Ready',
    desc: 'Collaborate with teammates. Assign roles and manage quiz access.',
    color: 'bg-cyan-50 text-cyan-600 dark:bg-cyan-950/30',
  },
];

const TESTIMONIALS = [
  {
    name: 'Sarah Chen',
    role: 'Educator at MIT',
    avatar: 'SC',
    text: 'QuizMaker has completely transformed how I assess my students. The analytics alone are worth it — I can see exactly where each student struggles.',
    rating: 5,
  },
  {
    name: 'Marcus Reid',
    role: 'L&D Manager at Stripe',
    avatar: 'MR',
    text: 'We use QuizMaker for onboarding our new engineers. The drag-and-drop builder is incredibly intuitive, and the results are always insightful.',
    rating: 5,
  },
  {
    name: 'Priya Nair',
    role: 'Content Creator, 200k Followers',
    avatar: 'PN',
    text: 'My audience loves the quizzes I share. The clean UI keeps engagement high, and I can track who scores what. Absolutely love it.',
    rating: 5,
  },
];

const FloatingDot: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <div
    className="absolute w-2 h-2 rounded-full bg-blue-400/30 dark:bg-blue-500/20 animate-float"
    style={style}
  />
);

export const Landing: React.FC = () => {
  const [testimonialIndex, setTestimonialIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setTestimonialIndex((i) => (i + 1) % TESTIMONIALS.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 overflow-x-hidden">
      <Navbar />

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center pt-16 overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-violet-50/40 dark:from-slate-950 dark:via-slate-900 dark:to-violet-950/20" />
        <div className="absolute top-20 right-0 w-[600px] h-[600px] bg-gradient-radial from-blue-100/60 to-transparent dark:from-blue-900/20 rounded-full blur-3xl" />

        {/* Floating decorations */}
        <FloatingDot style={{ top: '20%', left: '8%', animationDelay: '0s' }} />
        <FloatingDot style={{ top: '60%', left: '3%', animationDelay: '1.5s' }} />
        <FloatingDot style={{ top: '30%', right: '10%', animationDelay: '0.8s' }} />
        <FloatingDot style={{ top: '75%', right: '15%', animationDelay: '2s' }} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 lg:py-0">
          <div className="grid lg:grid-cols-2 gap-12 items-center min-h-[calc(100vh-64px)]">
            {/* Left: Copy */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-xl"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900 rounded-full mb-6">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                <span className="text-xs font-semibold text-blue-700 dark:text-blue-400 tracking-wide uppercase">
                  Now in public beta
                </span>
              </div>

              <h1 className="text-5xl sm:text-6xl font-black text-slate-900 dark:text-white leading-[1.08] tracking-tight mb-6">
                Build quizzes{' '}
                <span className="relative">
                  <span className="gradient-text">that engage</span>
                  <svg className="absolute -bottom-2 left-0 w-full" height="6" viewBox="0 0 100 6" preserveAspectRatio="none">
                    <path d="M0 5 Q 50 0 100 5" stroke="#2563EB" strokeWidth="2" fill="none" strokeLinecap="round" />
                  </svg>
                </span>
              </h1>

              <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed mb-8 max-w-md">
                A premium quiz platform for educators, creators, and teams. Create
                beautiful quizzes, share them with the world, and track performance in real-time.
              </p>

              <div className="flex flex-wrap gap-3 mb-10">
                <Link to="/register">
                  <Button size="xl" rightIcon={<ArrowRight className="w-5 h-5" />}>
                    Create a quiz — free
                  </Button>
                </Link>
                <Link to="/quizzes">
                  <Button size="xl" variant="outline">
                    Explore quizzes
                  </Button>
                </Link>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {['A', 'B', 'C', 'D'].map((l) => (
                    <div
                      key={l}
                      className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-violet-500 border-2 border-white dark:border-slate-900 flex items-center justify-center text-white text-xs font-semibold"
                    >
                      {l}
                    </div>
                  ))}
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">48,000+</span> makers already here
                </p>
              </div>
            </motion.div>

            {/* Right: Animated UI mockup */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="hidden lg:block"
            >
              <div className="relative">
                {/* Main card */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 p-6 relative z-10">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Active Quiz</div>
                      <div className="text-lg font-bold text-slate-900 dark:text-white">JavaScript Fundamentals</div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-black text-blue-600">02:34</div>
                      <div className="text-xs text-slate-500">remaining</div>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full mb-6">
                    <div className="h-full w-3/5 bg-gradient-to-r from-blue-500 to-violet-500 rounded-full" />
                  </div>

                  {/* Question */}
                  <div className="mb-4">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-3 leading-snug">
                      What does the <code className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-blue-600 text-xs">typeof</code> operator return for a function?
                    </p>
                    <div className="space-y-2">
                      {['"function"', '"object"', '"undefined"', '"callable"'].map((opt, i) => (
                        <div
                          key={i}
                          className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border text-sm transition-all cursor-pointer ${
                            i === 0
                              ? 'bg-blue-600 border-blue-600 text-white'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-300'
                          }`}
                        >
                          <span className={`w-5 h-5 rounded-md flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400'}`}>
                            {String.fromCharCode(65 + i)}
                          </span>
                          <code>{opt}</code>
                          {i === 0 && <CheckCircle2 className="w-4 h-4 ml-auto" />}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-slate-400">Question 3 of 10</span>
                    <button className="px-4 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-lg">
                      Next →
                    </button>
                  </div>
                </div>

                {/* Floating score badge */}
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -top-4 -right-4 bg-emerald-500 text-white rounded-2xl px-4 py-2.5 shadow-lg shadow-emerald-500/30"
                >
                  <div className="text-xs font-medium opacity-80">Score</div>
                  <div className="text-2xl font-black">94%</div>
                </motion.div>

                {/* Floating participants badge */}
                <motion.div
                  animate={{ y: [0, 6, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                  className="absolute -bottom-4 -left-4 bg-white dark:bg-slate-800 rounded-2xl px-4 py-2.5 shadow-lg border border-slate-100 dark:border-slate-700"
                >
                  <div className="text-xs text-slate-500 font-medium">Live participants</div>
                  <div className="text-xl font-black text-slate-900 dark:text-white">1,204</div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Stats ─────────────────────────────────────────────────────────── */}
      <section className="py-16 bg-slate-900 dark:bg-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {STATS.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-4xl font-black text-white mb-1">{stat.value}</div>
                <div className="text-sm text-slate-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ──────────────────────────────────────────────────────── */}
      <section className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-xl mb-16">
            <p className="text-sm font-semibold text-blue-600 uppercase tracking-widest mb-3">
              Everything you need
            </p>
            <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-tight mb-4">
              A toolkit built for serious quiz makers
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-lg">
              From classrooms to companies — QuizMaker scales with your needs.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -4 }}
                className="group bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 hover:shadow-xl hover:shadow-slate-200/60 dark:hover:shadow-slate-900/60 transition-all duration-300"
              >
                <div className={`inline-flex p-2.5 rounded-xl mb-4 ${feature.color}`}>
                  {feature.icon}
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ──────────────────────────────────────────────────── */}
      <section className="py-24 bg-gradient-to-br from-slate-50 to-blue-50/30 dark:from-slate-900 dark:to-slate-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold text-blue-600 uppercase tracking-widest mb-3">Testimonials</p>
            <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              Loved by thousands
            </h2>
          </div>

          <div className="relative">
            <motion.div
              key={testimonialIndex}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4 }}
              className="bg-white dark:bg-slate-900 rounded-3xl p-8 sm:p-10 shadow-xl border border-slate-100 dark:border-slate-800"
            >
              <div className="flex gap-1 mb-6">
                {Array.from({ length: TESTIMONIALS[testimonialIndex].rating }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
                ))}
              </div>
              <p className="text-xl text-slate-700 dark:text-slate-300 leading-relaxed mb-8 font-medium">
                "{TESTIMONIALS[testimonialIndex].text}"
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-violet-500 rounded-xl flex items-center justify-center text-white text-sm font-bold">
                  {TESTIMONIALS[testimonialIndex].avatar}
                </div>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{TESTIMONIALS[testimonialIndex].name}</p>
                  <p className="text-sm text-slate-500">{TESTIMONIALS[testimonialIndex].role}</p>
                </div>
              </div>
            </motion.div>

            {/* Navigation */}
            <div className="flex items-center justify-center gap-3 mt-6">
              <button
                onClick={() => setTestimonialIndex((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)}
                className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex gap-2">
                {TESTIMONIALS.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setTestimonialIndex(i)}
                    className={`w-2 h-2 rounded-full transition-all ${i === testimonialIndex ? 'bg-blue-600 w-6' : 'bg-slate-300 dark:bg-slate-700'}`}
                  />
                ))}
              </div>
              <button
                onClick={() => setTestimonialIndex((i) => (i + 1) % TESTIMONIALS.length)}
                className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────────────────── */}
      <section className="py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <div className="relative bg-gradient-to-br from-blue-600 to-violet-600 rounded-3xl p-12 sm:p-16 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />
            <div className="relative">
              <h2 className="text-4xl sm:text-5xl font-black text-white mb-4 tracking-tight">
                Start building today
              </h2>
              <p className="text-blue-100 text-lg mb-8 max-w-md mx-auto">
                Free forever for individuals. No credit card required.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Link to="/register">
                  <Button size="xl" className="bg-white text-blue-700 hover:bg-blue-50 shadow-xl">
                    Create free account
                  </Button>
                </Link>
                <Link to="/quizzes">
                  <Button size="xl" className="border border-white/30 bg-white/10 text-white hover:bg-white/20">
                    Browse quizzes
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────────────────── */}
      <footer className="border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
            <div className="col-span-2 md:col-span-1">
              <Link to="/" className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 bg-gradient-to-br from-blue-600 to-violet-600 rounded-lg flex items-center justify-center">
                  <Zap className="w-3.5 h-3.5 text-white" fill="currentColor" />
                </div>
                <span className="font-bold text-slate-900 dark:text-white">QuizMaker</span>
              </Link>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Build, share, and analyze quizzes with a premium experience.
              </p>
            </div>

            {[
              { title: 'Product', links: ['Features', 'Pricing', 'Changelog', 'Roadmap'] },
              { title: 'Resources', links: ['Documentation', 'Blog', 'Community', 'Support'] },
              { title: 'Company', links: ['About', 'Careers', 'Privacy', 'Terms'] },
            ].map((col) => (
              <div key={col.title}>
                <p className="text-xs font-semibold text-slate-900 dark:text-white uppercase tracking-wider mb-3">
                  {col.title}
                </p>
                <ul className="space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link}>
                      <a href="#" className="text-sm text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-sm text-slate-400">
              © 2024 QuizMaker. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              {['Twitter', 'GitHub', 'LinkedIn'].map((social) => (
                <a key={social} href="#" className="text-sm text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors">
                  {social}
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
