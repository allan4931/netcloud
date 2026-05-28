/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  id: string;
  email: string;
  businessName: string;
  createdAt: string;
  twoFactorEnabled?: boolean;
}

export type TransactionType = 'income' | 'expense';

export type TransactionCategory =
  | 'Sales'
  | 'Services'
  | 'Refunds'
  | 'Rent'
  | 'Stock/Inventory'
  | 'Salaries'
  | 'Transport'
  | 'Utilities'
  | 'Marketing'
  | 'Taxes'
  | 'Other';

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  type: TransactionType;
  category: TransactionCategory;
  description: string;
  transactionDate: string; // YYYY-MM-DD
  createdAt: string;
  receiptUrl?: string;
  source: 'manual' | 'voice' | 'photo' | 'import';
}

export interface Goal {
  id: string;
  userId: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  deadline: string; // YYYY-MM-DD
  status: 'active' | 'completed' | 'failed';
}

export interface StartupIdea {
  id: string;
  userId: string;
  ideaText: string;
  viabilityScore?: number;
  validationReport?: {
    viabilityScore: number;
    competitormap: { name: string; description: string }[];
    risks: string[];
    pivots: string[];
    startingCost: { level: 'low' | 'medium' | 'high'; estimate: string };
    firstCustomer: string;
  };
  createdAt: string;
}

export interface DailySummary {
  sales: number;
  expenses: number;
  netCash: number;
}

export interface ProfitSnapshot {
  thisMonthProfit: number;
  lastMonthProfit: number;
  percentChange: number;
}

export interface ForecastDataPoint {
  date: string;
  actual?: number;
  predicted?: number;
  scenario?: 'low' | 'medium' | 'high';
}

export interface AdviceItem {
  id: string;
  category: string;
  message: string;
  helpfulCount: number;
  helpful?: boolean;
  dismissed?: boolean;
}
