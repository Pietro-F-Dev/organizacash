import { useId } from 'react';
import { useTheme } from 'styled-components';
import {
  Area,
  AreaChart as RAreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatBRLShort, formatNumberCompact } from '@/utils/format';

interface Props {
  data: number[];
  labels?: string[];
  height?: number;
  color?: string;
}

interface DataPoint {
  name: string;
  value: number;
}

export function AreaTrendChart({ data, labels, height = 240, color }: Props) {
  const uid = useId().replace(/:/g, '');
  const gradId = `oc-area-grad-${uid}`;
  const theme = useTheme();
  const accentColor = color ?? theme.accent;

  const chartData: DataPoint[] = data.map((value, i) => ({
    name: labels?.[i] ?? `${i + 1}`,
    value,
  }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RAreaChart
        data={chartData}
        margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
      >
        <defs>
          <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={accentColor} stopOpacity={0.28} />
            <stop offset="100%" stopColor={accentColor} stopOpacity={0} />
          </linearGradient>
        </defs>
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
          content={({ active, payload, label }) => {
            if (!active || !payload?.length) return null;
            return (
              <div
                style={{
                  background: theme.colors.bgElev,
                  border: `1px solid ${theme.colors.borderStrong}`,
                  padding: '8px 10px',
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
                    marginBottom: 2,
                  }}
                >
                  {label}
                </div>
                <div style={{ color: theme.colors.text }}>
                  {formatBRLShort((payload[0]?.value as number) ?? 0)}
                </div>
              </div>
            );
          }}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke={accentColor}
          strokeWidth={1.75}
          fill={`url(#${gradId})`}
          activeDot={{ r: 4, fill: theme.colors.bg, stroke: accentColor, strokeWidth: 2 }}
        />
      </RAreaChart>
    </ResponsiveContainer>
  );
}
