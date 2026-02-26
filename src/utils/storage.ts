import type { Category, Transaction, Budget } from '../types';

const KEYS = {
  categories: 'budgetapp_categories',
  transactions: 'budgetapp_transactions',
  budgets: 'budgetapp_budgets',
};

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'food', name: 'Food', color: '#f59e0b', icon: '🍔' },
  { id: 'housing', name: 'Housing', color: '#3b82f6', icon: '🏠' },
  { id: 'transport', name: 'Transport', color: '#8b5cf6', icon: '🚗' },
  { id: 'healthcare', name: 'Healthcare', color: '#ef4444', icon: '❤️' },
  { id: 'entertainment', name: 'Entertainment', color: '#ec4899', icon: '🎬' },
  { id: 'shopping', name: 'Shopping', color: '#14b8a6', icon: '🛍️' },
  { id: 'utilities', name: 'Utilities', color: '#f97316', icon: '⚡' },
  { id: 'other', name: 'Other', color: '#6b7280', icon: '📦' },
  { id: 'salary', name: 'Salary', color: '#22c55e', icon: '💼' },
  { id: 'freelance', name: 'Freelance', color: '#06b6d4', icon: '💻' },
];

function generateSeedTransactions(): Transaction[] {
  const now = new Date();
  const txns: Transaction[] = [];
  for (let m = 2; m >= 0; m--) {
    const d = new Date(now.getFullYear(), now.getMonth() - m, 1);
    const yr = d.getFullYear();
    const mo = String(d.getMonth() + 1).padStart(2, '0');
    txns.push(
      { id: `t${m}1`, date: `${yr}-${mo}-01`, description: 'Monthly Salary', categoryId: 'salary', amount: 4500, type: 'income' },
      { id: `t${m}2`, date: `${yr}-${mo}-02`, description: 'Rent', categoryId: 'housing', amount: 1200, type: 'expense' },
      { id: `t${m}3`, date: `${yr}-${mo}-05`, description: 'Groceries', categoryId: 'food', amount: 180, type: 'expense' },
      { id: `t${m}4`, date: `${yr}-${mo}-08`, description: 'Electric bill', categoryId: 'utilities', amount: 95, type: 'expense' },
      { id: `t${m}5`, date: `${yr}-${mo}-10`, description: 'Freelance project', categoryId: 'freelance', amount: 800, type: 'income' },
      { id: `t${m}6`, date: `${yr}-${mo}-12`, description: 'Netflix', categoryId: 'entertainment', amount: 15, type: 'expense' },
      { id: `t${m}7`, date: `${yr}-${mo}-15`, description: 'Gas', categoryId: 'transport', amount: 60, type: 'expense' },
      { id: `t${m}8`, date: `${yr}-${mo}-18`, description: 'Shopping', categoryId: 'shopping', amount: 120, type: 'expense' },
      { id: `t${m}9`, date: `${yr}-${mo}-20`, description: 'Doctor visit', categoryId: 'healthcare', amount: 50, type: 'expense' },
      { id: `t${m}10`, date: `${yr}-${mo}-25`, description: 'Restaurant', categoryId: 'food', amount: 75, type: 'expense' },
    );
  }
  return txns;
}

function generateSeedBudgets(): Budget[] {
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  return [
    { id: 'b1', categoryId: 'food', month, limit: 400 },
    { id: 'b2', categoryId: 'housing', month, limit: 1300 },
    { id: 'b3', categoryId: 'transport', month, limit: 150 },
    { id: 'b4', categoryId: 'healthcare', month, limit: 100 },
    { id: 'b5', categoryId: 'entertainment', month, limit: 80 },
    { id: 'b6', categoryId: 'shopping', month, limit: 200 },
    { id: 'b7', categoryId: 'utilities', month, limit: 120 },
  ];
}

function load<T>(key: string, defaultValue: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {}
  return defaultValue;
}

function save<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export function loadCategories(): Category[] {
  return load(KEYS.categories, DEFAULT_CATEGORIES);
}

export function saveCategories(cats: Category[]): void {
  save(KEYS.categories, cats);
}

export function loadTransactions(): Transaction[] {
  return load(KEYS.transactions, generateSeedTransactions());
}

export function saveTransactions(txns: Transaction[]): void {
  save(KEYS.transactions, txns);
}

export function loadBudgets(): Budget[] {
  return load(KEYS.budgets, generateSeedBudgets());
}

export function saveBudgets(budgets: Budget[]): void {
  save(KEYS.budgets, budgets);
}
