import { createContext, useContext, useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import type { Category, Transaction, Budget } from '../types';
import {
  loadCategories, saveCategories,
  loadTransactions, saveTransactions,
  loadBudgets, saveBudgets,
} from '../utils/storage';

interface AppContextType {
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  addCategory: (cat: Omit<Category, 'id'>) => void;
  updateCategory: (cat: Category) => void;
  deleteCategory: (id: string) => void;
  addTransaction: (txn: Omit<Transaction, 'id'>) => void;
  updateTransaction: (txn: Transaction) => void;
  deleteTransaction: (id: string) => void;
  addBudget: (budget: Omit<Budget, 'id'>) => void;
  updateBudget: (budget: Budget) => void;
  deleteBudget: (id: string) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<Category[]>(loadCategories);
  const [transactions, setTransactions] = useState<Transaction[]>(loadTransactions);
  const [budgets, setBudgets] = useState<Budget[]>(loadBudgets);

  const addCategory = useCallback((cat: Omit<Category, 'id'>) => {
    setCategories(prev => {
      const next = [...prev, { ...cat, id: crypto.randomUUID() }];
      saveCategories(next);
      return next;
    });
  }, []);

  const updateCategory = useCallback((cat: Category) => {
    setCategories(prev => {
      const next = prev.map(c => c.id === cat.id ? cat : c);
      saveCategories(next);
      return next;
    });
  }, []);

  const deleteCategory = useCallback((id: string) => {
    setCategories(prev => {
      const next = prev.filter(c => c.id !== id);
      saveCategories(next);
      return next;
    });
  }, []);

  const addTransaction = useCallback((txn: Omit<Transaction, 'id'>) => {
    setTransactions(prev => {
      const next = [...prev, { ...txn, id: crypto.randomUUID() }];
      saveTransactions(next);
      return next;
    });
  }, []);

  const updateTransaction = useCallback((txn: Transaction) => {
    setTransactions(prev => {
      const next = prev.map(t => t.id === txn.id ? txn : t);
      saveTransactions(next);
      return next;
    });
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions(prev => {
      const next = prev.filter(t => t.id !== id);
      saveTransactions(next);
      return next;
    });
  }, []);

  const addBudget = useCallback((budget: Omit<Budget, 'id'>) => {
    setBudgets(prev => {
      const next = [...prev, { ...budget, id: crypto.randomUUID() }];
      saveBudgets(next);
      return next;
    });
  }, []);

  const updateBudget = useCallback((budget: Budget) => {
    setBudgets(prev => {
      const next = prev.map(b => b.id === budget.id ? budget : b);
      saveBudgets(next);
      return next;
    });
  }, []);

  const deleteBudget = useCallback((id: string) => {
    setBudgets(prev => {
      const next = prev.filter(b => b.id !== id);
      saveBudgets(next);
      return next;
    });
  }, []);

  return (
    <AppContext.Provider value={{
      categories, transactions, budgets,
      addCategory, updateCategory, deleteCategory,
      addTransaction, updateTransaction, deleteTransaction,
      addBudget, updateBudget, deleteBudget,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
