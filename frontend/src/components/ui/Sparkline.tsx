import { LineChart, Line } from 'recharts';

interface SparklineProps {
  data: { value: number }[];
  width?: number;
  height?: number;
  positive?: boolean;
}

export default function Sparkline({ data, width = 80, height = 32, positive = true }: SparklineProps) {
  const color = positive ? '#10b981' : '#ef4444';
  return (
    <LineChart width={width} height={height} data={data}>
      <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2} dot={false} />
    </LineChart>
  );
}
