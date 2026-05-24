import styled from 'styled-components';

interface BarProps {
  /** value between 0 and 1 (or 0 and 100 if `percent`) */
  value: number;
  percent?: boolean;
  color?: string;
  size?: 'thin' | 'normal' | 'thick';
}

const Track = styled.div<{ $size: NonNullable<BarProps['size']> }>`
  height: ${({ $size }) => ($size === 'thin' ? '4px' : $size === 'thick' ? '10px' : '6px')};
  background: ${({ theme }) => theme.colors.surface2};
  border-radius: 999px;
  overflow: hidden;
  position: relative;
`;

const Fill = styled.div<{ $color: string }>`
  height: 100%;
  background: ${({ $color }) => $color};
  border-radius: inherit;
  transition: width 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
`;

export function ProgressBar({
  value,
  percent = false,
  color,
  size = 'normal',
}: BarProps) {
  const pct = percent ? Math.min(100, Math.max(0, value)) : Math.min(100, Math.max(0, value * 100));
  return (
    <Track $size={size}>
      <Fill $color={color || 'var(--accent, #7C9CFF)'} style={{ width: `${pct}%`, background: color }} />
    </Track>
  );
}
