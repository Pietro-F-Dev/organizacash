import styled, { css } from 'styled-components';

type Variant = 'primary' | 'ghost' | 'subtle';

export const Button = styled.button<{ $variant?: Variant; $iconOnly?: boolean }>`
  height: 34px;
  padding: ${({ $iconOnly }) => ($iconOnly ? '0' : '0 14px')};
  width: ${({ $iconOnly }) => ($iconOnly ? '34px' : 'auto')};
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: background 0.15s, border-color 0.15s, color 0.15s;
  border: 1px solid transparent;
  white-space: nowrap;

  ${({ $variant = 'ghost', theme }) =>
    $variant === 'primary'
      ? css`
          background: ${theme.accent};
          color: #0a0a0b;
          &:hover { background: ${theme.accentStrong}; }
        `
      : $variant === 'subtle'
      ? css`
          background: ${theme.colors.surface2};
          color: ${theme.colors.text};
          &:hover { background: ${theme.colors.surface3}; }
        `
      : css`
          background: transparent;
          color: ${theme.colors.text2};
          border-color: ${theme.colors.border};
          &:hover {
            color: ${theme.colors.text};
            background: ${theme.colors.hover};
            border-color: ${theme.colors.borderStrong};
          }
        `}

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

export const IconButton = styled(Button).attrs({ $iconOnly: true })``;
