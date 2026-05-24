import { api } from './api';
import type { Goal } from '@/types';

export const goalsService = {
  async getAll(): Promise<Goal[]> {
    const { data } = await api.get<Goal[]>('/goals');
    return data;
  },

  async create(goal: Omit<Goal, 'id'>): Promise<Goal> {
    const { data } = await api.post<Goal>('/goals', goal);
    return data;
  },

  async update(id: string, goal: Partial<Goal>): Promise<Goal> {
    const { data } = await api.put<Goal>(`/goals/${id}`, goal);
    return data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/goals/${id}`);
  },
};
