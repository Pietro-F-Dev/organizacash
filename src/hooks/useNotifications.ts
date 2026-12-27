import { useMemo } from 'react';
import { useApp } from './useApp';
import { useThemeContext } from './useThemeContext';
import { useUserStorage } from './useUserStorage';

export interface AppNotification {
  id: string;
  icon: string;
  color: string;
  title: string;
  body: string;
  route: string;
}

export function useNotifications() {
  const { budgets, transactions, goals, getCategory } = useApp();
  const { notificationsEnabled } = useThemeContext();
  const [dismissed, setDismissed] = useUserStorage<string[]>('oc.notif.dismissed', []);

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  const computedBudgets = useMemo(() =>
    budgets.map((b) => {
      const spent = transactions
        .filter((t) => {
          const [y, m] = t.date.split('-').map(Number);
          return t.categoryId === b.categoryId && y === year && m === month && t.amount < 0;
        })
        .reduce((s, t) => s + Math.abs(t.amount), 0);
      return { ...b, spent };
    }),
    [budgets, transactions, year, month],
  );

  const all = useMemo<AppNotification[]>(() => {
    if (!notificationsEnabled) return [];
    const result: AppNotification[] = [];

    for (const b of computedBudgets) {
      const pct = b.limit > 0 ? (b.spent / b.limit) * 100 : 0;
      const cat = getCategory(b.categoryId);
      if (!cat) continue;

      if (pct >= 100) {
        result.push({
          id: `budget-${year}-${month}-${b.categoryId}-over`,
          icon: '🔴',
          color: '#FB7185',
          title: 'Orçamento excedido',
          body: `${cat.name} ultrapassou o limite (${pct.toFixed(0)}%)`,
          route: '/orcamentos',
        });
      } else if (pct >= 80) {
        result.push({
          id: `budget-${year}-${month}-${b.categoryId}-near`,
          icon: '🟠',
          color: '#F97316',
          title: 'Quase no limite',
          body: `${cat.name} está em ${pct.toFixed(0)}% do orçamento`,
          route: '/orcamentos',
        });
      } else if (pct >= 60) {
        result.push({
          id: `budget-${year}-${month}-${b.categoryId}-warn`,
          icon: '🟡',
          color: '#EAB308',
          title: 'Atenção ao orçamento',
          body: `${cat.name} atingiu ${pct.toFixed(0)}% do limite`,
          route: '/orcamentos',
        });
      }
    }

    for (const g of goals) {
      const pct = g.target > 0 ? g.current / g.target : 0;
      if (pct >= 1) {
        result.push({
          id: `goal-${g.id}-complete`,
          icon: '🎉',
          color: '#4ADE80',
          title: 'Meta concluída!',
          body: `"${g.name}" atingiu 100% do objetivo`,
          route: '/metas',
        });
      } else if (pct >= 0.9) {
        result.push({
          id: `goal-${g.id}-near`,
          icon: '⚡',
          color: '#FBBF24',
          title: 'Meta quase concluída',
          body: `"${g.name}" está em ${(pct * 100).toFixed(0)}%`,
          route: '/metas',
        });
      }
    }

    return result;
  }, [computedBudgets, goals, getCategory, notificationsEnabled, year, month]);

  const active = useMemo(() => all.filter((n) => !dismissed.includes(n.id)), [all, dismissed]);

  const dismiss = (id: string) =>
    setDismissed((prev) => (prev.includes(id) ? prev : [...prev, id]));

  const dismissAll = () =>
    setDismissed((prev) => [...new Set([...prev, ...all.map((n) => n.id)])]);

  return { notifications: active, count: active.length, dismiss, dismissAll };
}
