import { api } from './api';
import type { Account } from '@/types';

export const accountsService = {
  async getAll(): Promise<Account[]> {
    const { data } = await api.get<Account[]>('/accounts');
    return data;
  },

  async create(account: Omit<Account, 'id'>): Promise<Account> {
    const { data } = await api.post<Account>('/accounts', account);
    return data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/accounts/${id}`);
  },
};
