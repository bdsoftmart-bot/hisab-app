export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
  time: string;
}

export interface KajNote {
  id: string;
  text: string;
  completed: boolean;
  createdAt: string;
  priority: 'low' | 'medium' | 'high';
}

export interface UserProfile {
  name: string;
  currencySymbol: string;
}

export type TabType = 'hisab' | 'notes' | 'stats';
