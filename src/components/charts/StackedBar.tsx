import styled from 'styled-components';
import { formatBRLShort } from '@/utils/format';

const Track = styled.div`
  display: flex;
  width: 100%;
  height: 14px;
  border-radius: 999px;
  overflow: hidden;
  background: ${({ theme }) => theme.colors.surface2};
  gap: 2px;
`;

const Segment = styled.div<{ $w: number; $bg: string }>`
  width: ${({ $w }) => `${$w}%`};
  background: ${({ $bg }) => $bg};
  transition: opacity 0.15s;
`;

interface SegmentDef {
  label: string;
  value: number;
  color: string;
}

interface Props {
  segments: SegmentDef[];
}

export function StackedBar({ segments }: Props) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  return (
    <Track>
      {segments.map((s, i) => (
        <Segment
          key={i}
          $w={(s.value / total) * 100}
          $bg={s.color}
          title={`${s.label}: ${formatBRLShort(s.value)}`}
        />
      ))}
    </Track>
  );
}
