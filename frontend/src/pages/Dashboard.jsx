import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { ArcElement, Chart as ChartJS, Legend, Tooltip } from 'chart.js';
import { Pie } from 'react-chartjs-2';
import { useAuth } from '../context/AuthContext';

ChartJS.register(ArcElement, Tooltip, Legend);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const CATEGORIES = ['Food', 'Travel', 'Shopping', 'Bills', 'Others'];

const CATEGORY_STYLES = {
  Food: {
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    color: '#10b981',
  },
  Travel: {
    badge: 'bg-blue-100 text-blue-800 border-blue-200',
    color: '#3b82f6',
  },
  Shopping: {
    badge: 'bg-violet-100 text-violet-800 border-violet-200',
    color: '#8b5cf6',
  },
  Bills: {
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    color: '#f59e0b',
  },
  Others: {
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
    color: '#64748b',
  },
};

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const formatDate = (isoDate) => {
  if (!isoDate) return '';
  return new Date(isoDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export default function Dashboard() {
  const { token, user, logout } = useAuth();

  const [expenses, setExpenses] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');

  // Form state
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);

  const authHeaders = useMemo(
    () => ({
      Authorization: `Bearer ${token}`,
    }),
    [token]
  );

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get(`${API_URL}/expenses`, {
        headers: authHeaders,
      });
      setExpenses(response.data);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        return;
      }
      setError(err.response?.data?.message || 'Could not load expenses.');
    } finally {
      setLoading(false);
    }
  }, [authHeaders, logout]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const handleAddExpense = async (e) => {
    e.preventDefault();
    setError('');

    const numericAmount = parseFloat(amount);
    if (!title.trim() || Number.isNaN(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid title and positive amount.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await axios.post(
        `${API_URL}/expenses`,
        {
          title: title.trim(),
          amount: numericAmount,
          category,
          date: date || undefined,
        },
        { headers: authHeaders }
      );

      setExpenses((prev) =>
        [response.data, ...prev].sort((a, b) => new Date(b.date) - new Date(a.date))
      );
      setTitle('');
      setAmount('');
      setCategory('Food');
      setDate(new Date().toISOString().split('T')[0]);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        return;
      }
      setError(err.response?.data?.message || 'Failed to add expense.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteExpense = async (id) => {
    setError('');
    setDeletingId(id);
    try {
      await axios.delete(`${API_URL}/expenses/${id}`, {
        headers: authHeaders,
      });
      setExpenses((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        return;
      }
      setError(err.response?.data?.message || 'Failed to delete expense.');
    } finally {
      setDeletingId(null);
    }
  };

  const totalExpense = useMemo(
    () => expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0),
    [expenses]
  );

  const filteredExpenses = useMemo(() => {
    if (selectedCategory === 'All') return expenses;
    return expenses.filter((item) => item.category === selectedCategory);
  }, [expenses, selectedCategory]);

  const filteredTotal = useMemo(
    () => filteredExpenses.reduce((sum, item) => sum + Number(item.amount || 0), 0),
    [filteredExpenses]
  );

  const categoryTotals = useMemo(() => {
    const totals = Object.fromEntries(CATEGORIES.map((cat) => [cat, 0]));
    for (const item of expenses) {
      if (totals[item.category] !== undefined) {
        totals[item.category] += Number(item.amount || 0);
      } else {
        totals.Others += Number(item.amount || 0);
      }
    }
    return totals;
  }, [expenses]);

  const topCategory = useMemo(() => {
    let bestCat = '—';
    let bestAmount = 0;
    for (const cat of CATEGORIES) {
      if (categoryTotals[cat] > bestAmount) {
        bestAmount = categoryTotals[cat];
        bestCat = cat;
      }
    }
    return { name: bestCat, amount: bestAmount };
  }, [categoryTotals]);

  const chartData = useMemo(() => {
    const activeCategories = CATEGORIES.filter((cat) => categoryTotals[cat] > 0);
    return {
      labels: activeCategories,
      datasets: [
        {
          label: 'Expenses',
          data: activeCategories.map((cat) => categoryTotals[cat]),
          backgroundColor: activeCategories.map((cat) => CATEGORY_STYLES[cat].color),
          borderColor: '#ffffff',
          borderWidth: 2,
          hoverOffset: 6,
        },
      ],
    };
  }, [categoryTotals]);

  const chartOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            usePointStyle: true,
            padding: 16,
            font: { size: 12, family: 'system-ui, sans-serif' },
          },
        },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const val = ctx.parsed || 0;
              const pct = totalExpense > 0 ? ((val / totalExpense) * 100).toFixed(1) : '0.0';
              return ` ${ctx.label}: ${formatCurrency(val)} (${pct}%)`;
            },
          },
        },
      },
    }),
    [totalExpense]
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Header */}
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-emerald-600/20">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="truncate">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                Smart Expense Tracker
              </h1>
              {user?.name && (
                <p className="text-xs text-slate-500 truncate">Welcome back, {user.name}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <div className="hidden sm:flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-1.5">
              <span className="text-xs font-medium text-emerald-700">Total Spent</span>
              <span className="text-sm font-bold text-emerald-900">
                {formatCurrency(totalExpense)}
              </span>
            </div>

            <button
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700 flex items-center justify-between gap-2">
            <span>{error}</span>
            <button
              onClick={() => setError('')}
              className="text-rose-500 hover:text-rose-700 font-semibold text-xs cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Summary Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Expenses
            </p>
            <p className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900">
              {formatCurrency(totalExpense)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Across {expenses.length} {expenses.length === 1 ? 'transaction' : 'transactions'}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {selectedCategory === 'All' ? 'Showing All' : `${selectedCategory} Total`}
            </p>
            <p className="mt-2 text-2xl sm:text-3xl font-bold text-emerald-600">
              {formatCurrency(filteredTotal)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {filteredExpenses.length} {filteredExpenses.length === 1 ? 'item' : 'items'} in view
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Top Category
            </p>
            <p className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900">
              {topCategory.name}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {topCategory.amount > 0 ? formatCurrency(topCategory.amount) : 'No expenses yet'}
            </p>
          </div>
        </section>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Add Expense Form + Pie Chart */}
          <div className="lg:col-span-5 space-y-6">
            {/* Add Expense Card */}
            <section className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-1">Add New Expense</h2>
              <p className="text-sm text-slate-500 mb-5">Log a transaction to track your spending</p>

              <form onSubmit={handleAddExpense} className="space-y-4">
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Title
                  </label>
                  <input
                    id="title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Grocery run, Uber ride"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="amount" className="block text-sm font-medium text-slate-700 mb-1.5">
                      Amount ($)
                    </label>
                    <input
                      id="amount"
                      type="number"
                      step="0.01"
                      min="0.01"
                      required
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition"
                    />
                  </div>

                  <div>
                    <label htmlFor="category" className="block text-sm font-medium text-slate-700 mb-1.5">
                      Category
                    </label>
                    <select
                      id="category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="date" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Date
                  </label>
                  <input
                    id="date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-emerald-600/20 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition cursor-pointer"
                >
                  {submitting ? 'Adding Expense...' : 'Add Expense'}
                </button>
              </form>
            </section>

            {/* Pie Chart Card */}
            <section className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-1">Spending by Category</h2>
              <p className="text-sm text-slate-500 mb-4">Visual breakdown of all expenses</p>

              {expenses.length === 0 ? (
                <div className="h-64 flex flex-col items-center justify-center text-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-6">
                  <p className="text-sm font-medium text-slate-600">No data to chart yet</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Add your first expense above to see the category breakdown.
                  </p>
                </div>
              ) : (
                <div className="h-72 relative">
                  <Pie data={chartData} options={chartOptions} />
                </div>
              )}
            </section>
          </div>

          {/* Right Column: Filter + Expense List */}
          <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Recent Expenses</h2>
                <p className="text-sm text-slate-500">Sorted newest first</p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {['All', ...CATEGORIES].map((cat) => {
                  const isActive = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        isActive
                          ? 'bg-slate-900 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {loading ? (
              <div className="py-16 text-center text-sm text-slate-500">Loading expenses...</div>
            ) : filteredExpenses.length === 0 ? (
              <div className="py-16 text-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4">
                <p className="text-sm font-medium text-slate-600">
                  {selectedCategory === 'All'
                    ? 'No expenses recorded yet.'
                    : `No expenses found in "${selectedCategory}".`}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {selectedCategory === 'All'
                    ? 'Use the form to add your first expense.'
                    : 'Try selecting another category or add a new expense.'}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredExpenses.map((expense) => {
                  const style = CATEGORY_STYLES[expense.category] || CATEGORY_STYLES.Others;
                  return (
                    <div
                      key={expense._id}
                      className="py-4 flex items-center justify-between gap-4 hover:bg-slate-50/80 -mx-3 px-3 rounded-xl transition"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <p className="font-semibold text-slate-900 truncate">{expense.title}</p>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style.badge}`}
                          >
                            {expense.category}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">{formatDate(expense.date)}</p>
                      </div>

                      <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                        <span className="text-sm sm:text-base font-bold text-slate-900">
                          {formatCurrency(expense.amount)}
                        </span>

                        <button
                          type="button"
                          onClick={() => handleDeleteExpense(expense._id)}
                          disabled={deletingId === expense._id}
                          aria-label={`Delete ${expense.title}`}
                          className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50 transition cursor-pointer"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
