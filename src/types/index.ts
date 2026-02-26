export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export interface Transaction {
  id: string;
  date: string; // ISO date string
  description: string;
  categoryId: string;
  amount: number;
  type: 'income' | 'expense';
}

export interface Budget {
  id: string;
  categoryId: string;
  month: string; // "YYYY-MM"
  limit: number;
}
