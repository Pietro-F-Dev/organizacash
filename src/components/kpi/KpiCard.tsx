import styled from 'styled-components';
import { Card, CardHead, CardTitle, Chip, Num, HiddenVal } from '@/components/ui';
import { Sparkline } from '@/components/charts';
import { useThemeContext } from '@/hooks/useThemeContext';

const KpiNum = styled(Num)`
  display: block;
  font-size: ${({ theme }) => theme.spacing.textNum};
  font-weight: 500;
  letter-spacing: -0.04em;
  line-height: 1;
`;

interface Props {
  label: string;
  value: string;
  delta?: number;
  spark?: number[];
  sparkColor?: string;
  inverse?: boolean;
  valueColor?: string;
  animKey?: string;
}

export function KpiCard({ label, value, delta, spark, sparkColor, inverse, valueColor, animKey }: Props) {
  const { hideBalances } = useThemeContext();
  const positive = inverse ? (delta ?? 0) < 0 : (delta ?? 0) > 0;
  return (
    <Card>
      <CardHead>
        <CardTitle>{label}</CardTitle>
        {delta !== undefined && (
          <Chip $variant={positive ? 'positive' : 'negative'}>
            {positive ? '↑' : '↓'} {Math.abs(delta * 100).toFixed(1)}%
          </Chip>
        )}
      </CardHead>
      <KpiNum style={valueColor ? { color: valueColor } : undefined}>
        {hideBalances ? <HiddenVal>{value}</HiddenVal> : value}
      </KpiNum>
      {spark && (
        <div style={{ marginTop: 18 }}>
          <Sparkline key={animKey} data={spark} color={sparkColor} width={240} height={36} />
        </div>
      )}
    </Card>
  );
}
