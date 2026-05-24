import styled from 'styled-components';
import { type ReactNode, useEffect } from 'react';
import { CloseIcon } from '@/components/icons';
import { IconButton } from './Button';

const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  display: grid;
  place-items: center;
  z-index: 100;
  animation: fadeIn 0.15s ease;

  @media (max-width: 640px) {
    align-items: flex-end;
  }
`;

const Panel = styled.div`
  background: ${({ theme }) => theme.colors.bgElev};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 14px;
  padding: 28px;
  width: 460px;
  max-width: 94vw;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.5);
  animation: pop 0.18s cubic-bezier(0.2, 0.8, 0.2, 1);

  @media (max-width: 640px) {
    width: 100%;
    max-width: 100%;
    border-radius: 20px 20px 0 0;
    padding: 20px 18px calc(20px + env(safe-area-inset-bottom));
    max-height: 92dvh;
    overflow-y: auto;
    animation: slideUp 0.22s cubic-bezier(0.2, 0.8, 0.2, 1);

    @keyframes slideUp {
      from { transform: translateY(100%); opacity: 0; }
      to   { transform: translateY(0);    opacity: 1; }
    }
  }
`;

const Handle = styled.div`
  display: none;

  @media (max-width: 640px) {
    display: block;
    width: 36px;
    height: 4px;
    border-radius: 999px;
    background: ${({ theme }) => theme.colors.border};
    margin: 0 auto 18px;
  }
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;

  h2 {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
    letter-spacing: -0.02em;
  }
`;

interface Props {
  title: string;
  children: ReactNode;
  onClose: () => void;
}

export function Modal({ title, children, onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <Backdrop onClick={onClose}>
      <Panel onClick={(e) => e.stopPropagation()}>
        <Handle />
        <Header>
          <h2>{title}</h2>
          <IconButton $variant="ghost" onClick={onClose}>
            <CloseIcon size={14} />
          </IconButton>
        </Header>
        {children}
      </Panel>
    </Backdrop>
  );
}

export const Field = styled.div`
  margin-bottom: 14px;

  label {
    display: block;
    font-size: 11px;
    color: ${({ theme }) => theme.colors.text3};
    margin-bottom: 6px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  ${/* sc-selector */ ''} input, select {
    width: 100%;
    height: 40px;
  }
`;

export const FieldRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

export const ModalActions = styled.div`
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: 22px;
  padding-top: 18px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};

  @media (max-width: 480px) {
    flex-direction: column-reverse;

    button { width: 100%; justify-content: center; }
  }
`;
