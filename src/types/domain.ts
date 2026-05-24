/**
 * Domain types — used across UI, contexts and API services.
 * Keep these aligned with whatever your backend exposes.
 */

export type TransactionType = 'in' | 'out';

export interface Category {
  id: string;
  name: string;
  color: string;
  type: TransactionType;
}

export interface Transaction {
  id: string;
  date: string; // ISO yyyy-mm-dd
  description: string;
  categoryId: string;
  amount: number; // positive = income, negative = expense
  accountId: string;
}

export interface Account {
  id: string;
  name: string;
}

export interface Goal {
  id: string;
  name: string;
  target: number;
  current: number;
  deadline: string; // human-readable: "Dez 2026"
  icon: string;
}

export interface Budget {
  id?: string;
  categoryId: string;
  limit: number;
  spent: number;
}

export interface Investment {
  id?: string;
  ticker: string;
  name: string;
  qty: number;
  price: number;
  alloc: number;
  ytd: number;
  dividends?: number; // total recebido nos últimos 12 meses
  transactionId?: string; // ID da transação de aporte vinculada
  type: 'Renda Fixa' | 'ETF' | 'FII' | 'Cripto' | 'Ações';
}

export interface User {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}
