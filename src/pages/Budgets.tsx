import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import type { Budget } from '../types';
import { Plus, Pencil, Trash2, X, Check } from 'lucide-react';

function fmt(n: number) {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

export default function Budgets() {
  const { budgets, categories, transactions, addBudget, updateBudget, deleteBudget } = useApp();
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Budget | null>(null);
  const [form, setForm] = useState({ categoryId: '', limit: 0 });
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const monthBudgets = useMemo(() => budgets.filter(b => b.month === selectedMonth), [budgets, selectedMonth]);

  const spentByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    transactions.filter(t => t.type === 'expense' && t.date.startsWith(selectedMonth)).forEach(t => {
      map[t.categoryId] = (map[t.categoryId] || 0) + t.amount;
    });
    return map;
  }, [transactions, selectedMonth]);

  function openAdd() {
    setEditing(null);
    const usedCatIds = monthBudgets.map(b => b.categoryId);
    const availableCat = categories.find(c => !usedCatIds.includes(c.id));
    setForm({ categoryId: availableCat?.id || categories[0]?.id || '', limit: 0 });
    setShowModal(true);
  }

  function openEdit(b: Budget) {
    setEditing(b);
    setForm({ categoryId: b.categoryId, limit: b.limit });
    setShowModal(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.categoryId || form.limit <= 0) return;
    if (editing) {
      updateBudget({ ...editing, categoryId: form.categoryId, limit: form.limit });
    } else {
      addBudget({ ...form, month: selectedMonth });
    }
    setShowModal(false);
  }

  const totalBudgeted = monthBudgets.reduce((s, b) => s + b.limit, 0);
  const totalSpent = monthBudgets.reduce((s, b) => s + (spentByCategory[b.categoryId] || 0), 0);

  // Generate month options (last 6 months + next 2)
  const monthOptions = Array.from({ length: 8 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const val = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleString('default', { month: 'long', year: 'numeric' });
    return { val, label };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Budgets</h1>
          <p className="text-gray-500 mt-1">Set and track your monthly spending limits</p>
        </div>
        <div className="flex gap-3">
          <select value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-gray-700">
            {monthOptions.map(({ val, label }) => (
              <option key={val} value={val}>{label}</option>
            ))}
          </select>
          <button onClick={openAdd} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors text-sm">
            <Plus className="w-4 h-4" />
            Add Budget
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Budgeted', value: fmt(totalBudgeted), color: 'text-indigo-600' },
          { label: 'Total Spent', value: fmt(totalSpent), color: 'text-red-600' },
          { label: 'Remaining', value: fmt(totalBudgeted - totalSpent), color: totalBudgeted - totalSpent >= 0 ? 'text-green-600' : 'text-red-600' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-sm text-gray-500">{label}</p>
            <p className={`text-xl font-bold mt-1 ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Budget cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {monthBudgets.length === 0 ? (
          <div className="col-span-full bg-white rounded-xl border border-gray-200 p-10 text-center text-gray-400">
            No budgets for this month. Click "Add Budget" to get started.
          </div>
        ) : monthBudgets.map(budget => {
          const cat = categories.find(c => c.id === budget.categoryId);
          const spent = spentByCategory[budget.categoryId] || 0;
          const pct = budget.limit > 0 ? Math.min((spent / budget.limit) * 100, 100) : 0;
          const over = spent > budget.limit;
          const warn = !over && pct >= 75;
          const barColor = over ? 'bg-red-500' : warn ? 'bg-amber-400' : 'bg-green-500';
          const textColor = over ? 'text-red-600' : warn ? 'text-amber-600' : 'text-green-600';

          return (
            <div key={budget.id} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{cat?.icon || '📦'}</span>
                  <span className="font-semibold text-gray-800">{cat?.name || budget.categoryId}</span>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => openEdit(budget)} className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                    <Pencil className="w-4 h-4" />
                  </button>
                  {confirmDelete === budget.id ? (
                    <>
                      <button onClick={() => { deleteBudget(budget.id); setConfirmDelete(null); }} className="p-1.5 text-white bg-red-500 hover:bg-red-600 rounded-lg">
                        <Check className="w-4 h-4" />
                      </button>
                      <button onClick={() => setConfirmDelete(null)} className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg">
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <button onClick={() => setConfirmDelete(budget.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-gray-500">{fmt(spent)} spent</span>
                <span className={`font-semibold ${textColor}`}>{over ? 'Over by ' + fmt(spent - budget.limit) : fmt(budget.limit - spent) + ' left'}</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2.5 mb-1.5">
                <div className={`${barColor} h-2.5 rounded-full transition-all`} style={{ width: `${pct}%` }} />
              </div>
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span>{pct.toFixed(0)}% used</span>
                <span>Limit: {fmt(budget.limit)}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm">
            <div className="flex items-center justify-between p-5 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">{editing ? 'Edit Budget' : 'Add Budget'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select value={form.categoryId} onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" required>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Limit</label>
                <input type="number" value={form.limit || ''} onChange={e => setForm(f => ({ ...f, limit: parseFloat(e.target.value) || 0 }))}
                  min="1" step="1" placeholder="e.g. 500"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" required />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 border border-gray-200 text-gray-700 rounded-lg py-2 text-sm font-medium hover:bg-gray-50">
                  Cancel
                </button>
                <button type="submit"
                  className="flex-1 bg-indigo-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-indigo-700">
                  {editing ? 'Save Changes' : 'Add Budget'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
