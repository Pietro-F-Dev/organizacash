import styled from 'styled-components';
import { NavLink } from 'react-router-dom';
import { NAV } from './navItems';

const Wrap = styled.nav`
  display: none;

  @media (max-width: 640px) {
    display: flex;
    align-items: center;
    justify-content: space-around;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    height: 60px;
    background: ${({ theme }) => theme.colors.bg};
    border-top: 1px solid ${({ theme }) => theme.colors.border};
    z-index: 50;
    padding: 0 4px;
    padding-bottom: env(safe-area-inset-bottom);
  }
`;

const Tab = styled(NavLink)`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  flex: 1;
  height: 100%;
  color: ${({ theme }) => theme.colors.text3};
  text-decoration: none;
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.02em;
  transition: color 0.15s;
  min-width: 0;
  padding: 6px 2px 4px;

  svg { flex-shrink: 0; }

  &.active {
    color: ${({ theme }) => theme.accent};
  }

  &:not(.active):active {
    color: ${({ theme }) => theme.colors.text};
  }
`;

const Label = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 100%;
`;

export function BottomNav() {
  return (
    <Wrap>
      {NAV.map(({ to, label, Icon }) => (
        <Tab key={to} to={to} end={to === '/'}>
          <Icon size={20} />
          <Label>{label}</Label>
        </Tab>
      ))}
    </Wrap>
  );
}
