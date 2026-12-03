import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Plus,
  Wallet,
  TrendingUp,
  TrendingDown,
  GraduationCap,
  ShoppingBag,
  Lightbulb,
  RefreshCw,
  Calendar,
  Clock,
  ArrowUpRight,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import MonthlySpendingChart from '../components/dashboard/MonthlySpendingChart';
import TransactionFormModal from '../components/transactions/TransactionFormModal';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { formatINR } from '../utils/formatINR';
import { formatDateIST, formatTimeIST } from '../utils/dateIST';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshingTip, setRefreshingTip] = useState(false);
  const [txModalOpen, setTxModalOpen] = useState(false);

  const firstName = (user?.name || 'Student').trim().split(/\s+/)[0];

  const loadDashboard = useCallback(async () => {
    setError('');
    try {
      const res = await api.get('/dashboard/summary');
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleRefreshTip = async () => {
    setRefreshingTip(true);
    try {
      const res = await api.post('/tips/refresh');
      setData((prev) => (prev ? { ...prev, dailyTip: res.data.tip } : prev));
    } catch (err) {
      console.error('Tip refresh failed:', err);
    } finally {
      setRefreshingTip(false);
    }
  };

  const summary = data?.summary || {
    totalIncome: 0,
    totalExpenses: 0,
    availableBalance: 0,
    thisMonthSpending: 0,
    bookmarkedCount: 0,
    marketplaceActiveCount: 0,
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Top Greeting Row (matching PPT Slide 8) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Welcome back, {firstName}! 👋
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Here&apos;s what&apos;s happening with your finances.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setTxModalOpen(true)}
            className="edusave-btn-primary self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            Add Transaction
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Financial Summary Cards (Slide 8 4-card top row featuring Total Income, Total Expenses, Available Balance + Quick Links) */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="edusave-card p-5">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                <TrendingUp className="h-5 w-5" />
              </div>
              <Link
                to="/transactions"
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-600 hover:text-teal-700"
              >
                Income <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <p className="mt-4 text-2xl font-bold text-slate-900">
              {loading ? '...' : formatINR(summary.totalIncome)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Total Income</p>
          </div>

          <div className="edusave-card p-5">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
                <TrendingDown className="h-5 w-5" />
              </div>
              <span className="text-xs font-semibold text-amber-600">
                This month: {formatINR(summary.thisMonthSpending)}
              </span>
            </div>
            <p className="mt-4 text-2xl font-bold text-slate-900">
              {loading ? '...' : formatINR(summary.totalExpenses)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Total Expenses</p>
          </div>

          <div className="edusave-card p-5">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Wallet className="h-5 w-5" />
              </div>
              <span
                className={`text-xs font-semibold ${
                  summary.availableBalance >= 0 ? 'text-teal-600' : 'text-red-500'
                }`}
              >
                {summary.availableBalance >= 0 ? 'On track' : 'Overspent'}
              </span>
            </div>
            <p
              className={`mt-4 text-2xl font-bold ${
                summary.availableBalance >= 0 ? 'text-slate-900' : 'text-red-600'
              }`}
            >
              {loading ? '...' : formatINR(summary.availableBalance)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Available Balance</p>
          </div>

          <div className="edusave-card p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <Link
                to="/scholarships"
                className="flex items-center gap-2 text-xs font-semibold text-cyan-700 hover:underline"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-50 text-cyan-600">
                  <GraduationCap className="h-4 w-4" />
                </span>
                <span>{summary.bookmarkedCount} Saved</span>
              </Link>
              <Link
                to="/marketplace"
                className="flex items-center gap-2 text-xs font-semibold text-teal-700 hover:underline"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
                  <ShoppingBag className="h-4 w-4" />
                </span>
                <span>{summary.marketplaceActiveCount} For sale</span>
              </Link>
            </div>
            <div className="mt-4">
              <p className="text-sm font-semibold text-slate-900">Scholarships &amp; Market</p>
              <p className="mt-0.5 text-xs text-slate-500">
                Quick access to saved aid &amp; listings
              </p>
            </div>
          </div>
        </div>

        {/* Daily Financial Tip Card — DASHBOARD ONLY (matching Slide 8) */}
        <div className="edusave-card p-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-amber-500" />
              <h2 className="text-base font-bold text-slate-900">Daily Financial Tip</h2>
            </div>
            <button
              type="button"
              onClick={handleRefreshTip}
              disabled={refreshingTip}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-teal-600 transition disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshingTip ? 'animate-spin' : ''}`} />
              Refresh Tip
            </button>
          </div>

          {data?.dailyTip ? (
            <div className="mt-3 space-y-2">
              <span className="inline-block rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-600">
                {data.dailyTip.topic}
              </span>
              <p className="text-sm font-bold text-slate-900">{data.dailyTip.title}</p>
              <p className="text-sm text-slate-600 leading-relaxed">{data.dailyTip.description}</p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-500">
              {loading ? 'Loading tip...' : 'No financial tips available yet.'}
            </p>
          )}
        </div>

        {/* Bottom 2-Column Row: Monthly Spending Chart + Upcoming Deadlines (matching Slide 8) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <MonthlySpendingChart
              data={data?.monthlySpending || []}
              year={data?.year}
            />
          </div>

          <div className="lg:col-span-5">
            <div className="edusave-card p-6 flex flex-col justify-between h-full">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold text-slate-900">Upcoming Deadlines</h2>
                  <span className="text-xs text-slate-400">IST</span>
                </div>

                {loading ? (
                  <p className="py-8 text-center text-sm text-slate-500">Loading reminders...</p>
                ) : !data?.upcomingDeadlines?.length ? (
                  <div className="py-10 text-center">
                    <p className="text-sm text-slate-500">No upcoming personal reminders yet</p>
                    <p className="mt-1 text-xs text-slate-400">
                      Add interviews, exams, or assignments in Reminders.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {data.upcomingDeadlines.map((rem) => {
                      const isTodayOrTomorrow =
                        rem.dayTag === 'Today' || rem.dayTag === 'Tomorrow';
                      return (
                        <button
                          key={rem._id}
                          type="button"
                          onClick={() => navigate(`/reminders?selected=${rem._id}`)}
                          className={`w-full text-left rounded-xl border p-3.5 transition hover:border-teal-300 ${
                            isTodayOrTomorrow
                              ? 'border-amber-200 bg-amber-50/50'
                              : 'border-slate-200/80 bg-slate-50/50 hover:bg-white'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-semibold text-sm text-slate-900 truncate">
                              {rem.title}
                            </p>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {rem.dayTag && (
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                    rem.dayTag === 'Today'
                                      ? 'bg-teal-100 text-teal-800'
                                      : 'bg-amber-100 text-amber-800'
                                  }`}
                                >
                                  {rem.dayTag}
                                </span>
                              )}
                              <span className="rounded-full bg-slate-200/70 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                                {rem.type}
                              </span>
                            </div>
                          </div>

                          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5 text-teal-600" />
                              {formatDateIST(rem.remindAt)}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5 text-teal-600" />
                              {formatTimeIST(rem.remindAt)}
                            </span>
                          </div>

                          {rem.description && (
                            <p className="mt-1 text-xs text-slate-500 line-clamp-1">
                              {rem.description}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100">
                <Link to="/reminders" className="edusave-btn-secondary w-full">
                  View All Reminders
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <TransactionFormModal
        isOpen={txModalOpen}
        onClose={() => setTxModalOpen(false)}
        onSuccess={loadDashboard}
      />
    </DashboardLayout>
  );
}
