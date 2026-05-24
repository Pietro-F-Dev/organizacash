import { api } from './api';
import type { Investment } from '@/types';

export const investmentsService = {
  async getAll(): Promise<Investment[]> {
    const { data } = await api.get<Investment[]>('/investments');
    return data;
  },

  async create(investment: Omit<Investment, 'id'>): Promise<Investment> {
    const { data } = await api.post<Investment>('/investments', investment);
    return data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/investments/${id}`);
  },
};
