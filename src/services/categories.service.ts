import { api } from './api';
import type { Category } from '@/types';

export const categoriesService = {
  async getAll(): Promise<Category[]> {
    const { data } = await api.get<Category[]>('/categories');
    return data;
  },

  async seed(categories: Category[]): Promise<Category[]> {
    const results = await Promise.all(
      categories.map((c) => api.post<Category>('/categories', c).then((r) => r.data)),
    );
    return results;
  },

  async create(category: Omit<Category, 'id'>): Promise<Category> {
    const { data } = await api.post<Category>('/categories', category);
    return data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/categories/${id}`);
  },
};
