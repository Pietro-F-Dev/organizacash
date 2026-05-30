import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import type { RecurringTransaction } from '@/types';

function uid() {
  return `rec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function useRecurring() {
  const [items, setItems] = useLocalStorage<RecurringTransaction[]>('oc.recurring', []);
  const [paidKeys, setPaidKeys] = useLocalStorage<string[]>('oc.agenda.paid', []);

  const add = useCallback((item: Omit<RecurringTransaction, 'id'>) => {
    const created: RecurringTransaction = { ...item, id: uid() };
    setItems((prev) => [...prev, created]);
    return created;
  }, [setItems]);

  const update = useCallback((item: RecurringTransaction) => {
    setItems((prev) => prev.map((r) => r.id === item.id ? item : r));
  }, [setItems]);

  const remove = useCallback((id: string) => {
    setItems((prev) => prev.filter((r) => r.id !== id));
  }, [setItems]);

  const isPaid = useCallback((key: string) => paidKeys.includes(key), [paidKeys]);

  const markPaid = useCallback((key: string) => {
    setPaidKeys((prev) => prev.includes(key) ? prev : [...prev, key]);
  }, [setPaidKeys]);

  const unmarkPaid = useCallback((key: string) => {
    setPaidKeys((prev) => prev.filter((k) => k !== key));
  }, [setPaidKeys]);

  return { items, add, update, remove, isPaid, markPaid, unmarkPaid };
}

export function projectOccurrences(
  items: RecurringTransaction[],
  days = 60,
): { key: string; date: Date; item: RecurringTransaction }[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const end = new Date(today);
  end.setDate(end.getDate() + days);

  const result: { key: string; date: Date; item: RecurringTransaction }[] = [];

  for (const r of items) {
    if (!r.active) continue;

    if (r.frequency === 'monthly') {
      // Start from last month so we catch overdue items
      for (let offset = -1; offset <= Math.ceil(days / 28) + 1; offset++) {
        const d = new Date(today.getFullYear(), today.getMonth() + offset, r.dayOfMonth);
        if (d < new Date(today.getTime() - 30 * 86400000)) continue;
        if (d > end) break;
        const dateStr = d.toISOString().slice(0, 10);
        result.push({ key: `${r.id}:${dateStr}`, date: new Date(d), item: r });
      }
    } else if (r.frequency === 'weekly') {
      const d = new Date(today);
      d.setDate(d.getDate() - d.getDay() + r.dayOfMonth);
      if (d < today) d.setDate(d.getDate() + 7);
      while (d <= end) {
        const dateStr = d.toISOString().slice(0, 10);
        result.push({ key: `${r.id}:${dateStr}`, date: new Date(d), item: r });
        d.setDate(d.getDate() + 7);
      }
    } else if (r.frequency === 'yearly') {
      const month = (r.monthOfYear ?? 1) - 1;
      for (const year of [today.getFullYear(), today.getFullYear() + 1]) {
        const d = new Date(year, month, r.dayOfMonth);
        if (d >= new Date(today.getTime() - 30 * 86400000) && d <= end) {
          const dateStr = d.toISOString().slice(0, 10);
          result.push({ key: `${r.id}:${dateStr}`, date: new Date(d), item: r });
        }
      }
    }
  }

  return result.sort((a, b) => a.date.getTime() - b.date.getTime());
}
