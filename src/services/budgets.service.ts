import { api } from './api';
import type { Budget } from '@/types';

export const budgetsService = {
  async getAll(): Promise<Budget[]> {
    const { data } = await api.get<Budget[]>('/budgets');
    return data;
  },

  async create(budget: Omit<Budget, 'id'>): Promise<Budget> {
    const { data } = await api.post<Budget>('/budgets', budget);
    return data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/budgets/${id}`);
  },
};
