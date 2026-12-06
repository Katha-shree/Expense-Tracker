import { useState, useEffect, useMemo } from 'react';
import {
  PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
  LineChart, Line
} from 'recharts';
import { Plus, Trash2, Download, Search, Wallet, TrendingUp, TrendingDown } from 'lucide-react';

const STORAGE_KEY = 'react_assignment_8_expenses_v1';
const CATEGORIES = ['Food', 'Travel', 'Bills', 'Shopping', 'Salary', 'Freelance', 'Health', 'Other'];
const COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ef4444', '#64748b'];

const INITIAL_DATA = [
  { id: '1', title: 'Monthly Salary', amount: 45000, type: 'income', category: 'Salary', date: '2026-12-01' },
  { id: '2', title: 'Grocery & Dinner', amount: 1850, type: 'expense', category: 'Food', date: '2026-12-02' },
  { id: '3', title: 'Metro & Commute', amount: 650, type: 'expense', category: 'Travel', date: '2026-12-03' },
  { id: '4', title: 'Internet & Electricity', amount: 2200, type: 'expense', category: 'Bills', date: '2026-12-04' },
  { id: '5', title: 'Apparel & Essentials', amount: 3100, type: 'expense', category: 'Shopping', date: '2026-12-05' },
  { id: '6', title: 'Freelance UI Task', amount: 8500, type: 'income', category: 'Freelance', date: '2026-12-05' }
];

export default function App() {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_DATA;
    } catch {
      return INITIAL_DATA;
    }
  });

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState('Food');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedMonth, setSelectedMonth] = useState('All');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const handleAdd = (e) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount);
    if (!title.trim() || isNaN(numericAmount) || numericAmount <= 0) return;

    const newEntry = {
      id: Date.now().toString(),
      title: title.trim(),
      amount: numericAmount,
      type,
      category,
      date
    };
    setItems((prev) => [newEntry, ...prev]);
    setTitle('');
    setAmount('');
  };

  const handleDelete = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const months = useMemo(() => {
    const set = new Set(items.map((i) => i.date.slice(0, 7)));
    return ['All', ...Array.from(set).sort().reverse()];
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesMonth = selectedMonth === 'All' || item.date.startsWith(selectedMonth);
      return matchesSearch && matchesCat && matchesMonth;
    });
  }, [items, searchQuery, selectedCategory, selectedMonth]);

  const summary = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const item of filteredItems) {
      if (item.type === 'income') income += item.amount;
      else expense += item.amount;
    }
    return { income, expense, balance: income - expense };
  }, [filteredItems]);

  const pieData = useMemo(() => {
    const map = {};
    for (const item of filteredItems) {
      if (item.type === 'expense') {
        map[item.category] = (map[item.category] || 0) + item.amount;
      }
    }
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [filteredItems]);

  const barData = useMemo(() => {
    return [
      { name: 'Overview', Income: summary.income, Expense: summary.expense }
    ];
  }, [summary]);

  const lineData = useMemo(() => {
    const dayMap = {};
    for (const item of filteredItems) {
      if (item.type === 'expense') {
        dayMap[item.date] = (dayMap[item.date] || 0) + item.amount;
      }
    }
    return Object.entries(dayMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([day, total]) => ({ date: day, Expense: total }));
  }, [filteredItems]);

  const exportCSV = () => {
    const headers = ['ID,Title,Type,Category,Amount,Date'];
    const rows = filteredItems.map((i) =>
      `"${i.id}","${i.title.replace(/"/g, '""')}","${i.type}","${i.category}",${i.amount},"${i.date}"`
    );
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `expenses_${selectedMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white">Expense Tracker SPA</h1>
            <p className="text-slate-400 text-sm">Track income, expenses, trends, and export reports</p>
          </div>
          <button
            onClick={exportCSV}
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-lg font-medium transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Net Balance</p>
              <p className="text-2xl font-bold text-indigo-400 mt-1">₹{summary.balance.toLocaleString()}</p>
            </div>
            <Wallet className="w-8 h-8 text-indigo-400" />
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Total Income</p>
              <p className="text-2xl font-bold text-emerald-400 mt-1">₹{summary.income.toLocaleString()}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-emerald-400" />
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Total Expense</p>
              <p className="text-2xl font-bold text-rose-400 mt-1">₹{summary.expense.toLocaleString()}</p>
            </div>
            <TrendingDown className="w-8 h-8 text-rose-400" />
          </div>
        </section>

        <form onSubmit={handleAdd} className="bg-slate-900 border border-slate-800 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <input
            type="text"
            placeholder="Title (e.g., Lunch)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 lg:col-span-2"
            required
          />
          <input
            type="number"
            placeholder="Amount"
            min="1"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
            required
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <div className="flex gap-2">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-2 text-sm focus:outline-none focus:border-indigo-500 w-full"
              required
            />
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-2 rounded-lg flex items-center justify-center shrink-0 cursor-pointer"
              title="Add Transaction"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
        </form>

        <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by title or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
          >
            {months.map((m) => (
              <option key={m} value={m}>{m === 'All' ? 'All Months' : m}</option>
            ))}
          </select>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h2 className="text-base font-semibold mb-4">Expenses by Category (Pie)</h2>
            <div className="h-64">
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={80} label>
                      {pieData.map((_, idx) => (
                        <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip formatter={(v) => `₹${v}`} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-500 text-sm">No expense data</div>
              )}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h2 className="text-base font-semibold mb-4">Income vs Expense (Bar)</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <RechartsTooltip formatter={(v) => `₹${v}`} />
                  <Legend />
                  <Bar dataKey="Income" fill="#10b981" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Expense" fill="#f43f5e" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h2 className="text-base font-semibold mb-4">Daily Expense Trend (Line)</h2>
            <div className="h-64">
              {lineData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={lineData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="date" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <RechartsTooltip formatter={(v) => `₹${v}`} />
                    <Line type="monotone" dataKey="Expense" stroke="#6366f1" strokeWidth={2.5} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-500 text-sm">No daily expense trend</div>
              )}
            </div>
          </div>
        </section>

        <section className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 text-xs uppercase">
                  <th className="py-3.5 px-4">Title</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4 text-right">Amount</th>
                  <th className="py-3.5 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-sm">
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-slate-500">No matching records found.</td>
                  </tr>
                ) : (
                  filteredItems.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-800/50">
                      <td className="py-3 px-4 font-medium">{item.title}</td>
                      <td className="py-3 px-4">
                        <span className="px-2.5 py-1 rounded-full text-xs bg-slate-800 text-slate-300">
                          {item.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-400">{item.date}</td>
                      <td className="py-3 px-4 capitalize">
                        <span className={`text-xs font-semibold ${item.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {item.type}
                        </span>
                      </td>
                      <td className={`py-3 px-4 text-right font-semibold ${item.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {item.type === 'income' ? '+' : '-'}₹{item.amount.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="text-slate-400 hover:text-rose-400 p-1 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
