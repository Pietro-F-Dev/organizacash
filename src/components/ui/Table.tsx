import styled from 'styled-components';

export const TableScroll = styled.div`
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;

  th {
    text-align: left;
    font-size: 11px;
    font-weight: 500;
    color: ${({ theme }) => theme.colors.text3};
    text-transform: uppercase;
    letter-spacing: 0.06em;
    padding: 12px 16px;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    white-space: nowrap;
  }

  td {
    padding: ${({ theme }) => theme.spacing.padRow} 16px;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    font-size: 13px;
    vertical-align: middle;
  }

  tr:last-child td {
    border-bottom: none;
  }

  tbody tr {
    transition: background 0.1s;
  }

  tbody tr:hover {
    background: ${({ theme }) => theme.colors.hover};
  }
`;

export const CategoryTag = styled.span<{ $color: string }>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: ${({ theme }) => theme.colors.text2};

  &::before {
    content: '';
    width: 8px;
    height: 8px;
    border-radius: 2px;
    background: ${({ $color }) => $color};
  }
`;

export const Num = styled.span`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-feature-settings: 'tnum', 'zero';
  letter-spacing: -0.02em;
`;

export const HiddenVal = styled.span`
  filter: blur(8px);
  user-select: none;
  -webkit-user-select: none;
`;
