import type { Category } from '@/types';

export const categories: Category[] = [
  { id: 'rec', name: 'Receitas',      color: '#7C9CFF', type: 'in'  },
  { id: 'imp', name: 'Impostos',      color: '#FB7185', type: 'out' },
  { id: 'sof', name: 'Software',      color: '#A78BFA', type: 'out' },
  { id: 'mkt', name: 'Marketing',     color: '#FBBF24', type: 'out' },
  { id: 'esc', name: 'Escritório',    color: '#4ADE80', type: 'out' },
  { id: 'edu', name: 'Educação',      color: '#22D3EE', type: 'out' },
  { id: 'ali', name: 'Alimentação',   color: '#F472B6', type: 'out' },
  { id: 'tra', name: 'Transporte',    color: '#94A3B8', type: 'out' },
  { id: 'inv', name: 'Investimentos', color: '#64D2A8', type: 'out' },
  { id: 'crd', name: 'Crédito',       color: '#60A5FA', type: 'out' },
];
