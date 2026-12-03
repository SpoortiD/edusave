import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Plus,
  TrendingUp,
  TrendingDown,
  Wallet,
  Search,
  Pencil,
  Trash2,
  Filter,
  ShoppingBag,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import TransactionFormModal from '../components/transactions/TransactionFormModal';
import api from '../services/api';
import { formatINR } from '../utils/formatINR';
import { formatShortDateIST } from '../utils/dateIST';

const ALL_CATEGORIES = [
  'All',
  'Pocket Money',
  'Scholarship',
  'Part-time Job',
  'Marketplace Sale',
  'Marketplace Refund',
  'Food',
  'Travel',
  'Education',
  'Books',
  'Shopping',
  'Bills',
  'Marketplace Purchase',
  'Marketplace Refund Reversal',
  'Other',
];

export default function TransactionsPage() {
  const [searchParams] = useSearchParams();
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    availableBalance: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    type: 'all',
    category: 'All',
    date: '',
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (filters.search.trim()) params.search = filters.search.trim();
      if (filters.type !== 'all') params.type = filters.type;
      if (filters.category !== 'All') params.category = filters.category;
      if (filters.date) params.date = filters.date;

      const res = await api.get('/transactions', { params });
      setTransactions(res.data.transactions || []);
      setSummary(
        res.data.summary || { totalIncome: 0, totalExpenses: 0, availableBalance: 0 }
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load transactions.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const handleDelete = async (tx) => {
    if (tx.source === 'marketplace') {
      alert('Marketplace transactions are linked to orders and cannot be deleted directly.');
      return;
    }
    if (!window.confirm(`Delete "${tx.description}" (${formatINR(tx.amount)})?`)) return;

    try {
      await api.delete(`/transactions/${tx._id}`);
      fetchTransactions();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not delete transaction.');
    }
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      type: 'all',
      category: 'All',
      date: '',
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header (matching PDF Fig 7.5 / PPT Slide 10) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Transactions 💰</h1>
            <p className="mt-1 text-sm text-slate-500">Track your income and expenses</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingTx(null);
              setModalOpen(true);
            }}
            className="edusave-btn-primary"
          >
            <Plus className="h-4 w-4" />
            Add Transaction
          </button>
        </div>

        {/* 3 Financial Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="edusave-card p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Total Income</p>
              <p className="mt-1.5 text-2xl font-bold text-teal-600">
                +{formatINR(summary.totalIncome)}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>

          <div className="edusave-card p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Total Expenses</p>
              <p className="mt-1.5 text-2xl font-bold text-red-500">
                -{formatINR(summary.totalExpenses)}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-500">
              <TrendingDown className="h-5 w-5" />
            </div>
          </div>

          <div className="edusave-card p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Balance</p>
              <p
                className={`mt-1.5 text-2xl font-bold ${
                  summary.availableBalance >= 0 ? 'text-teal-600' : 'text-red-600'
                }`}
              >
                {formatINR(summary.availableBalance)}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
              <Wallet className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="edusave-card p-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12 items-center">
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                placeholder="Search description or category..."
                className="edusave-input pl-10"
              />
            </div>

            <div className="md:col-span-2">
              <select
                value={filters.type}
                onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                className="edusave-input"
              >
                <option value="all">All Types</option>
                <option value="income">Income Only</option>
                <option value="expense">Expense Only</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={filters.category}
                onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                className="edusave-input"
              >
                {ALL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'All Categories' : cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3 flex gap-2">
              <input
                type="date"
                aria-label="Filter by date"
                value={filters.date}
                onChange={(e) => setFilters({ ...filters, date: e.target.value })}
                title="Filter by date"
                className="edusave-input"
              />
              {(filters.search ||
                filters.type !== 'all' ||
                filters.category !== 'All' ||
                filters.date) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  title="Clear filters"
                  className="edusave-btn-secondary px-3 shrink-0"
                >
                  <Filter className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* All Transactions List */}
        <div className="edusave-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">All Transactions</h2>
            <span className="text-xs text-slate-500">{transactions.length} records</span>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-12 text-center text-sm text-slate-500">Loading transactions...</div>
          ) : transactions.length === 0 ? (
            <div className="py-14 text-center">
              <p className="text-sm text-slate-500">No transactions yet</p>
              <button
                type="button"
                onClick={() => {
                  setEditingTx(null);
                  setModalOpen(true);
                }}
                className="edusave-btn-primary mt-4"
              >
                <Plus className="h-4 w-4" />
                Add your first transaction
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {transactions.map((tx) => {
                const isIncome = tx.type === 'income';
                return (
                  <div
                    key={tx._id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div
                        className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          isIncome ? 'bg-teal-50 text-teal-600' : 'bg-red-50 text-red-500'
                        }`}
                      >
                        {tx.source === 'marketplace' ? (
                          <ShoppingBag className="h-4 w-4" />
                        ) : isIncome ? (
                          <TrendingUp className="h-4 w-4" />
                        ) : (
                          <TrendingDown className="h-4 w-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-slate-900 truncate">
                          {tx.description}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">
                            {tx.category}
                          </span>
                          <span>•</span>
                          <span>{formatShortDateIST(tx.date)}</span>
                          <span className="capitalize">• {tx.type}</span>
                          {tx.source === 'marketplace' && (
                            <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-700">
                              Marketplace Sync
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <span
                        className={`text-sm font-bold ${
                          isIncome ? 'text-teal-600' : 'text-red-500'
                        }`}
                      >
                        {isIncome ? '+' : '-'}
                        {formatINR(tx.amount)}
                      </span>

                      {tx.source !== 'marketplace' && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTx(tx);
                              setModalOpen(true);
                            }}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-teal-600"
                            title="Edit transaction"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(tx)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                            title="Delete transaction"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <TransactionFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={fetchTransactions}
        editingTransaction={editingTx}
      />
    </DashboardLayout>
  );
}
