import { useTheme } from 'styled-components';
import {
  Bar,
  BarChart as RBarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatBRLShort, formatNumberCompact } from '@/utils/format';

interface Props {
  income: number[];
  expense: number[];
  labels: readonly string[];
  height?: number;
}

export function IncomeExpenseBars({ income, expense, labels, height = 260 }: Props) {
  const theme = useTheme();
  const currentYear = new Date().getFullYear();
  const data = labels.map((name, i) => ({
    name,
    income: income[i],
    expense: expense[i],
  }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RBarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid stroke={theme.colors.grid} vertical={false} />
        <XAxis
          dataKey="name"
          stroke={theme.colors.text3}
          fontSize={10}
          tickLine={false}
          axisLine={false}
          fontFamily={theme.fonts.mono}
        />
        <YAxis
          stroke={theme.colors.text3}
          fontSize={10}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => formatNumberCompact(v as number)}
          fontFamily={theme.fonts.mono}
          width={40}
        />
        <Tooltip
          cursor={{ fill: theme.colors.hover }}
          content={({ active, payload, label }) => {
            if (!active || !payload?.length) return null;
            return (
              <div
                style={{
                  background: theme.colors.bgElev,
                  border: `1px solid ${theme.colors.borderStrong}`,
                  padding: '10px 12px',
                  borderRadius: 8,
                  fontSize: 12,
                  fontFamily: theme.fonts.mono,
                  boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                }}
              >
                <div
                  style={{
                    fontFamily: theme.fonts.sans,
                    color: theme.colors.text3,
                    fontSize: 11,
                    marginBottom: 6,
                  }}
                >
                  {label} · {currentYear}
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    color: theme.colors.text,
                  }}
                >
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 2,
                      background: theme.accent,
                    }}
                  />
                  Receita {formatBRLShort((payload[0]?.value as number) ?? 0)}
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    marginTop: 4,
                    color: theme.colors.text2,
                  }}
                >
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 2,
                      background: theme.colors.text3,
                    }}
                  />
                  Despesa {formatBRLShort((payload[1]?.value as number) ?? 0)}
                </div>
              </div>
            );
          }}
        />
        <Bar dataKey="income" fill={theme.accent} radius={[2, 2, 0, 0]} maxBarSize={14} />
        <Bar
          dataKey="expense"
          fill={theme.colors.text3}
          radius={[2, 2, 0, 0]}
          maxBarSize={14}
          fillOpacity={0.7}
        />
      </RBarChart>
    </ResponsiveContainer>
  );
}
