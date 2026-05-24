import styled from 'styled-components';

export const Card = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: ${({ theme }) => theme.spacing.padCard};
  position: relative;
`;

export const CardHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
`;

export const CardTitle = styled.div`
  font-size: 13px;
  color: ${({ theme }) => theme.colors.text2};
  font-weight: 500;
  letter-spacing: 0.005em;
`;

export const CardMeta = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.text3};
  font-family: ${({ theme }) => theme.fonts.mono};
`;
