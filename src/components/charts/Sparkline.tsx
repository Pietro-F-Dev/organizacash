import { useTheme } from 'styled-components';
import { Line, LineChart, ResponsiveContainer } from 'recharts';

interface Props {
  data: number[];
  color?: string;
  width?: number;
  height?: number;
  animate?: boolean;
}

export function Sparkline({ data, color, width = 100, height = 36, animate = true }: Props) {
  const theme = useTheme();
  const stroke = color ?? theme.accent;
  const chartData = data.map((value, i) => ({ name: i, value }));

  return (
    <div style={{ width, height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
          <Line
            type="monotone"
            dataKey="value"
            stroke={stroke}
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={animate}
            animationDuration={900}
            animationEasing="ease-out"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
