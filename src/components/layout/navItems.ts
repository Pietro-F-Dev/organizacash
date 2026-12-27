import type { ComponentType } from 'react';
import {
  CalendarIcon,
  ChartIcon,
  DashboardIcon,
  ListIcon,
  TargetIcon,
  TrendingIcon,
  WalletIcon,
} from '@/components/icons';

interface IconProps {
  size?: number;
  strokeWidth?: number;
}

interface NavItem {
  to: string;
  label: string;
  Icon: ComponentType<IconProps>;
}

export const NAV: NavItem[] = [
  { to: '/',              label: 'Dashboard',     Icon: DashboardIcon },
  { to: '/transacoes',    label: 'Transações',    Icon: ListIcon },
  { to: '/agenda',        label: 'Agenda',        Icon: CalendarIcon },
  { to: '/relatorios',    label: 'Relatórios',    Icon: ChartIcon },
  { to: '/metas',         label: 'Metas',         Icon: TargetIcon },
  { to: '/orcamentos',    label: 'Orçamentos',    Icon: WalletIcon },
  { to: '/investimentos', label: 'Investimentos', Icon: TrendingIcon },
];
