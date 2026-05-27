export type TransactionType = 'income' | 'expense';

export type PaymentMethod = 'Keš' | 'Kartica' | 'Online';

export interface Transaction {
  id: string;
  title: string;
  type: TransactionType;
  amount: number;
  category: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  note?: string;
  paymentMethod: PaymentMethod;
  location?: {
    name: string;
    latitude?: number;
    longitude?: number;
  };
  voiceText?: string;
  receiptImage?: string; // Data URL or pattern
}

export interface BudgetLimit {
  category: string;
  limitAmount: number;
}

export interface SavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  category: 'Telefon' | 'Auto' | 'Putovanje' | 'Stan' | 'Računar' | 'Ostalo';
  targetDate: string; // YYYY-MM-DD
}

export interface Reminder {
  id: string;
  title: string;
  amount: number;
  dueDate: string; // YYYY-MM-DD
  type: 'Računi' | 'Pretplate' | 'Dugovanja' | 'Rate';
  status: 'pending' | 'paid';
  repeat: 'once' | 'monthly' | 'weekly';
}

export type ThemeMode = 'light' | 'dark' | 'auto';

export type CurrencySymbol = 'RSD' | 'EUR' | 'USD' | 'CHF';

export interface AssistantConfig {
  scale: number; // 0.5 to 2.0
  width: number; // in pixels
  height: number; // in pixels
  opacity: number; // 0.1 to 1.0
  position: { x: number; y: number };
}
