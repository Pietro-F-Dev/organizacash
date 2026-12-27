import type { Transaction } from '@/types';
import { toISODate } from '@/utils/format';

export interface MonthStat {
  year: number;
  month: number;
  label: string;
  income: number;
  expense: number;
}

const PT_MONTHS_SHORT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

export function monthlyStats(transactions: Transaction[], count = 12): MonthStat[] {
  const now = new Date();
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (count - 1) + i, 1);
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    const txs = transactions.filter((t) => {
      const [ty, tm] = t.date.split('-').map(Number);
      return ty === y && tm === m;
    });
    return {
      year: y,
      month: m,
      label: PT_MONTHS_SHORT[d.getMonth()],
      income: txs.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0),
      expense: txs.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0),
    };
  });
}

export function dailyNetFlow(transactions: Transaction[], days = 30): number[] {
  const today = new Date();
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (days - 1) + i);
    const dateStr = toISODate(d);
    return transactions
      .filter((t) => t.date === dateStr)
      .reduce((s, t) => s + t.amount, 0);
  });
}

export function dailyAmounts(
  transactions: Transaction[],
  days: number,
  type: 'income' | 'expense',
): number[] {
  const today = new Date();
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (days - 1) + i);
    const dateStr = toISODate(d);
    return transactions
      .filter((t) => t.date === dateStr && (type === 'income' ? t.amount > 0 : t.amount < 0))
      .reduce((s, t) => s + Math.abs(t.amount), 0);
  });
}

const PT_MONTHS_ABBR = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export function monthsUntilDeadline(deadline: string): number {
  const parts = deadline.trim().split(' ');
  if (parts.length < 2) return 12;
  const monthIdx = PT_MONTHS_ABBR.indexOf(parts[0].toLowerCase().slice(0, 3));
  const year = parseInt(parts[1]);
  if (monthIdx === -1 || isNaN(year)) return 12;
  const now = new Date();
  const diff = (year - now.getFullYear()) * 12 + (monthIdx + 1 - (now.getMonth() + 1));
  return Math.max(1, diff);
}

export function daysRemainingInMonth(year: number, month: number): number {
  const today = new Date();
  const lastDay = new Date(year, month, 0).getDate();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() + 1 === month;
  if (!isCurrentMonth) return lastDay;
  return Math.max(0, lastDay - today.getDate());
}
