import styled from 'styled-components';
import { type ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { BottomNav } from './BottomNav';

const Shell = styled.div`
  display: grid;
  grid-template-columns: 64px 1fr;
  min-height: 100vh;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
    padding-bottom: 60px;
  }
`;

const Main = styled.main`
  min-width: 0;
  display: flex;
  flex-direction: column;
`;

interface Props {
  children: ReactNode;
}

export function AppShell({ children }: Props) {
  return (
    <Shell>
      <Sidebar />
      <Main>
        <Topbar />
        {children}
      </Main>
      <BottomNav />
    </Shell>
  );
}

export const Page = styled.div`
  padding: 36px;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.gapGrid};
  max-width: 1480px;
  width: 100%;
  animation: pageIn 0.25s ease;

  @media (max-width: 1024px) {
    padding: 24px;
  }

  @media (max-width: 640px) {
    padding: 14px;
    gap: 12px;
  }
`;

export const PageHead = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 4px;

  h1 {
    margin: 0;
    font-size: 28px;
    font-weight: 600;
    letter-spacing: -0.025em;
  }

  .sub {
    color: ${({ theme }) => theme.colors.text3};
    margin-top: 6px;
    font-size: 13px;
  }

  .right {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-wrap: wrap;
    justify-content: flex-end;
  }

  @media (max-width: 640px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;

    h1 { font-size: 22px; }

    .right {
      width: 100%;
    }
  }
`;

export const Grid = styled.div<{ $cols: number }>`
  display: grid;
  grid-template-columns: repeat(${({ $cols }) => $cols}, 1fr);
  gap: ${({ theme }) => theme.spacing.gapGrid};

  @media (max-width: 1024px) {
    grid-template-columns: repeat(${({ $cols }) => Math.min($cols, 2)}, 1fr);
  }

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
    gap: 10px;
  }
`;

export const Grid12 = styled.div`
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: ${({ theme }) => theme.spacing.gapGrid};

  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }

  @media (max-width: 640px) {
    gap: 10px;
  }
`;

export const Col = styled.div<{ $span: number }>`
  grid-column: span ${({ $span }) => $span};

  @media (max-width: 1024px) {
    grid-column: 1 / -1;
  }
`;
