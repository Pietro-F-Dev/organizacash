import { useState } from 'react';
import { useTheme } from 'styled-components';
import { Cell, Pie, PieChart as RPie, ResponsiveContainer } from 'recharts';
import { formatBRLShort } from '@/utils/format';

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

interface Props {
  segments: DonutSegment[];
  size?: number;
  thickness?: number;
}

export function DonutChart({ segments, size = 200, thickness = 22 }: Props) {
  const theme = useTheme();
  const [active, setActive] = useState<number | null>(null);
  const total = segments.reduce((s, x) => s + x.value, 0);
  const outer = size / 2;
  const inner = outer - thickness;

  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <ResponsiveContainer width={size} height={size}>
        <RPie>
          <Pie
            data={segments}
            cx="50%"
            cy="50%"
            innerRadius={inner}
            outerRadius={outer}
            paddingAngle={1}
            dataKey="value"
            stroke="none"
            startAngle={90}
            endAngle={-270}
            onMouseEnter={(_, i) => setActive(i)}
            onMouseLeave={() => setActive(null)}
          >
            {segments.map((s, i) => (
              <Cell key={i} fill={s.color} />
            ))}
          </Pie>
        </RPie>
      </ResponsiveContainer>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'grid',
          placeContent: 'center',
          textAlign: 'center',
          pointerEvents: 'none',
        }}
      >
        {active !== null ? (
          <div>
            <div
              style={{
                fontSize: 11,
                color: theme.colors.text3,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
              }}
            >
              {segments[active].label}
            </div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 500,
                marginTop: 4,
                fontFamily: theme.fonts.mono,
                letterSpacing: '-0.02em',
              }}
            >
              {((segments[active].value / total) * 100).toFixed(1)}%
            </div>
            <div
              style={{
                fontSize: 12,
                color: theme.colors.text3,
                marginTop: 2,
              }}
            >
              {formatBRLShort(segments[active].value)}
            </div>
          </div>
        ) : (
          <div>
            <div
              style={{
                fontSize: 11,
                color: theme.colors.text3,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
              }}
            >
              Total
            </div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 500,
                marginTop: 4,
                fontFamily: theme.fonts.mono,
                letterSpacing: '-0.02em',
              }}
            >
              {formatBRLShort(total)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
