import { api } from './api';
import type { Transaction } from '@/types';

export const transactionsService = {
  async getAll(): Promise<Transaction[]> {
    const { data } = await api.get<Transaction[]>('/transactions');
    return data;
  },

  async create(tx: Omit<Transaction, 'id'>): Promise<Transaction> {
    const { data } = await api.post<Transaction>('/transactions', tx);
    return data;
  },

  async update(id: string, tx: Omit<Transaction, 'id'>): Promise<Transaction> {
    const { data } = await api.put<Transaction>(`/transactions/${id}`, tx);
    return data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/transactions/${id}`);
  },
};
