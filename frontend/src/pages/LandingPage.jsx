import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Wallet,
  GraduationCap,
  ShoppingBag,
  Bell,
  Lightbulb,
  MessageCircle,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import PublicNavbar from '../components/common/PublicNavbar';
import PublicFooter from '../components/common/PublicFooter';
import { useAuth } from '../context/AuthContext';

const FEATURE_CARDS = [
  {
    icon: Wallet,
    title: 'Budget Tracker',
    desc: 'Record pocket money, scholarships, and part-time income alongside daily expenses in INR (₹) with month-wise visual spending insights.',
    color: 'bg-teal-50 text-teal-600',
  },
  {
    icon: GraduationCap,
    title: 'Scholarship Finder',
    desc: 'Search and filter genuine Indian and international scholarships by education level, course, state, amount, and status, and bookmark favorites.',
    color: 'bg-cyan-50 text-cyan-600',
  },
  {
    icon: ShoppingBag,
    title: 'Student Marketplace',
    desc: 'Buy and sell textbooks, electronics, furniture, and notes with fellow students—with automatic budget & transaction updates on completed orders.',
    color: 'bg-emerald-50 text-emerald-600',
  },
  {
    icon: Bell,
    title: 'Personal Reminders',
    desc: 'Track upcoming interviews, exams, meetings, and assignment deadlines in Asia/Kolkata time—synced directly to your Dashboard.',
    color: 'bg-amber-50 text-amber-600',
  },
  {
    icon: Lightbulb,
    title: 'Financial Tips',
    desc: 'Learn practical money habits on your Dashboard—from emergency funds and banking to SIPs, compound interest, and avoiding scams.',
    color: 'bg-violet-50 text-violet-600',
  },
  {
    icon: MessageCircle,
    title: 'AI Chatbot',
    desc: 'Ask EduSave AI beginner-friendly questions about budgeting, saving, scholarships, mutual funds, and personal finance anytime.',
    color: 'bg-teal-50 text-teal-600',
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero Section (recreating PPT Slide 6 / PDF Fig 7.1) */}
        <section className="relative overflow-hidden bg-gradient-to-b from-white via-teal-50/30 to-slate-50 pt-14 pb-20">
          <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-4 py-1.5 text-xs font-semibold text-teal-700">
              <Sparkles className="h-3.5 w-3.5" />
              Built for college &amp; pre-university students across India
            </div>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl leading-tight">
              Your Money, Your{' '}
              <span className="block sm:inline">
                Future, <span className="text-teal-500">Simplified</span>
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base sm:text-lg text-slate-600 leading-relaxed">
              Manage your income and expenses, track your monthly budget, discover genuine
              scholarships, buy and sell study materials, remember key deadlines, and learn smart
              investing — all in one student-friendly platform.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                to={isAuthenticated ? '/dashboard' : '/register'}
                className="edusave-btn-primary px-6 py-3 text-base rounded-full shadow-md shadow-teal-500/20"
              >
                {isAuthenticated ? 'Open Dashboard' : 'Start Saving Free'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#features"
                className="edusave-btn-secondary px-6 py-3 text-base rounded-full border-teal-300 text-teal-700 hover:bg-teal-50"
              >
                See How It Works
              </a>
            </div>

            {/* Quick Feature Pills matching original screenshot */}
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 shadow-sm">
                <Wallet className="h-3.5 w-3.5 text-teal-500" />
                Budget Tracker
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 shadow-sm">
                <GraduationCap className="h-3.5 w-3.5 text-teal-500" />
                Scholarship Finder
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 shadow-sm">
                <ShoppingBag className="h-3.5 w-3.5 text-teal-500" />
                Peer Marketplace
              </span>
            </div>

            {/* Preview Mockup Card matching Slide 6 (converted to INR ₹) */}
            <div className="mx-auto mt-12 max-w-3xl rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xl shadow-slate-200/60">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
                  <p className="text-2xl font-bold text-teal-600">₹12,450</p>
                  <p className="mt-1 text-xs font-medium text-slate-500">Sample Balance</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
                  <p className="text-2xl font-bold text-amber-500">12+</p>
                  <p className="mt-1 text-xs font-medium text-slate-500">Verified Scholarships</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
                  <p className="text-2xl font-bold text-teal-600">₹0 Fees</p>
                  <p className="mt-1 text-xs font-medium text-slate-500">Peer Textbook Exchange</p>
                </div>
              </div>

              <div className="mt-6 flex items-end justify-center gap-3 h-24 px-4 pt-4 border-t border-slate-100">
                {[38, 56, 44, 72, 64, 88, 70, 92].map((h, i) => (
                  <div
                    key={i}
                    className="w-7 sm:w-9 rounded-t-lg bg-gradient-to-t from-teal-500 to-teal-300 transition-all"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
              <p className="mt-2 text-xs text-slate-400">
                Real-time monthly spending visualization powered by your EduSave transactions
              </p>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-16 sm:py-20 bg-white border-t border-slate-100">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto">
              <span className="inline-block rounded-full bg-teal-50 px-3.5 py-1 text-xs font-semibold text-teal-700">
                Everything Students Need
              </span>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Six Integrated Modules for Student Life
              </h2>
              <p className="mt-3 text-slate-600 text-sm sm:text-base">
                Stop switching between spreadsheets, bookmark folders, and messy notes. EduSave keeps
                your finances and academic deadlines connected.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {FEATURE_CARDS.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="edusave-card p-6 transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-slate-900">{card.title}</h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">{card.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* About Us Section */}
        <section id="about" className="py-16 sm:py-20 bg-slate-50 border-t border-slate-200/70">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="edusave-card p-8 sm:p-12 grid grid-cols-1 gap-10 lg:grid-cols-2 items-center">
              <div>
                <span className="inline-block rounded-full bg-teal-50 px-3.5 py-1 text-xs font-semibold text-teal-700">
                  About EduSave
                </span>
                <h2 className="mt-3 text-2xl sm:text-3xl font-bold text-slate-900">
                  Empowering Students to Build Smarter Money Habits
                </h2>
                <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                  Students face rising tuition, textbook costs, and everyday living expenses while
                  often missing out on legitimate scholarships or struggling to budget pocket money.
                  EduSave brings practical money tracking, verified scholarship discovery, peer
                  resource sharing, and financial literacy together in one secure platform.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-slate-700">
                  {[
                    'Private student accounts secured with JWT & bcrypt hashing',
                    'Real-time INR (₹) budget calculations & Asia/Kolkata deadlines',
                    'Official scholarship links—never fake deadlines or spam',
                    'Educational AI financial chatbot powered by Google Gemini',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-teal-500 to-teal-700 p-8 text-white">
                <h3 className="text-xl font-bold">Ready to take control of your student finances?</h3>
                <p className="mt-2 text-sm text-teal-50 leading-relaxed">
                  {isAuthenticated
                    ? 'Open your Dashboard to track your budget, scholarships, marketplace items, and reminders.'
                    : 'Create your free EduSave account in under a minute, or explore our Student Finance Insights articles first.'}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    to={isAuthenticated ? '/dashboard' : '/register'}
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-teal-700 hover:bg-teal-50 transition"
                  >
                    {isAuthenticated ? 'Go to Dashboard' : 'Get Started Free'}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  {!isAuthenticated && (
                    <Link
                      to="/insights"
                      className="inline-flex items-center gap-2 rounded-xl border border-teal-200/60 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-600 transition"
                    >
                      Read Finance Insights
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
