import styled from 'styled-components';
import { NavLink, useLocation } from 'react-router-dom';
import {
  DashboardIcon,
  ListIcon,
  ChartIcon,
  TargetIcon,
  WalletIcon,
  TrendingIcon,
  SettingsIcon,
  CalendarIcon,
} from '@/components/icons';
import type { ComponentType } from 'react';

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

const Aside = styled.aside`
  background: ${({ theme }) => theme.colors.bg};
  border-right: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 18px 0;
  gap: 4px;
  position: sticky;
  top: 0;
  height: 100vh;
  z-index: 100;

  @media (max-width: 640px) {
    display: none;
  }
`;

const Logo = styled.div`
  width: 36px;
  height: 36px;
  border-radius: 9px;
  overflow: hidden;
  margin-bottom: 18px;
  flex-shrink: 0;
`;

const NavButton = styled(NavLink)`
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  color: ${({ theme }) => theme.colors.text3};
  position: relative;
  transition: background 0.15s, color 0.15s;
  text-decoration: none;

  &:hover {
    background: ${({ theme }) => theme.colors.hover};
    color: ${({ theme }) => theme.colors.text};
  }

  &.active {
    color: ${({ theme }) => theme.colors.text};
    background: ${({ theme }) => theme.colors.surface2};
  }

  span {
    position: absolute;
    left: 52px;
    top: 50%;
    transform: translateY(-50%);
    background: ${({ theme }) => theme.colors.text};
    color: ${({ theme }) => theme.colors.bg};
    font-size: 12px;
    padding: 5px 8px;
    border-radius: 6px;
    white-space: nowrap;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.15s;
    z-index: 50;
    font-weight: 500;
  }

  &:hover span {
    opacity: 1;
  }
`;

const Spacer = styled.div`
  flex: 1;
`;

export function Sidebar() {
  const location = useLocation();
  return (
    <Aside>
      <Logo>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36" width="36" height="36">
          <rect width="36" height="36" rx="9" fill="#0a0a0b"/>
          <circle cx="25" cy="12" r="8" fill="#7C9CFF" opacity="0.12"/>
          <polyline points="6,26 10,19 14,21 20,13 27,16"
            fill="none" stroke="#7C9CFF" stroke-width="2.4"
            strokeLinecap="round" strokeLinejoin="round"/>
          <circle cx="27" cy="16" r="2.4" fill="#7C9CFF"/>
          <circle cx="27" cy="16" r="4" fill="#7C9CFF" opacity="0.25"/>
        </svg>
      </Logo>
      {NAV.map(({ to, label, Icon }) => (
        <NavButton key={to} to={to} end={to === '/'}>
          <Icon size={18} />
          <span>{label}</span>
        </NavButton>
      ))}
      <Spacer />
      <NavButton
        to="/settings"
        className={location.pathname === '/settings' ? 'active' : ''}
      >
        <SettingsIcon size={18} />
        <span>Configurações</span>
      </NavButton>
    </Aside>
  );
}
