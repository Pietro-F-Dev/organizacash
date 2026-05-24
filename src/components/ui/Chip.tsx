import styled, { css } from 'styled-components';

type ChipVariant = 'positive' | 'negative' | 'accent' | 'muted' | 'warning';

export const Chip = styled.span<{ $variant?: ChipVariant }>`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  height: 22px;
  padding: 0 8px;
  border-radius: 999px;
  font-weight: 500;
  font-family: ${({ theme }) => theme.fonts.mono};
  letter-spacing: 0.01em;

  ${({ $variant = 'muted', theme }) => {
    switch ($variant) {
      case 'positive':
        return css`
          background: ${theme.positiveSoft};
          color: ${theme.positive};
        `;
      case 'negative':
        return css`
          background: ${theme.negativeSoft};
          color: ${theme.negative};
        `;
      case 'accent':
        return css`
          background: ${theme.accentSoft};
          color: ${theme.accent};
        `;
      case 'warning':
        return css`
          background: rgba(251, 191, 36, 0.12);
          color: ${theme.warning};
        `;
      default:
        return css`
          background: ${theme.colors.surface2};
          color: ${theme.colors.text2};
          border: 1px solid ${theme.colors.border};
        `;
    }
  }}
`;
