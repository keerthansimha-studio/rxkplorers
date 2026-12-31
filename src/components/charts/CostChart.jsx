import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

function formatInrCompact(value) {
  const number = Number(value) || 0;
  if (number >= 10000000) return `₹${(number / 10000000).toFixed(2)}Cr`;
  if (number >= 100000) return `₹${(number / 100000).toFixed(1)}L`;
  return `₹${number.toLocaleString('en-IN')}`;
}

/**
 * Year-by-year cost comparison, palette-locked. Lives in its own lazy chunk
 * so recharts never touches the initial entry bundle.
 */
export default function CostChart({ data }) {
  return (
    <div className="h-[320px] w-full" data-testid="cost-chart">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 4, left: 4 }}>
          <CartesianGrid stroke="#E5E0D5" strokeOpacity={0.9} vertical={false} />
          <XAxis
            dataKey="year"
            tick={{ fill: '#4B5563', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
            axisLine={{ stroke: '#E5E0D5' }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={formatInrCompact}
            tick={{ fill: '#4B5563', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
            axisLine={{ stroke: '#E5E0D5' }}
            tickLine={false}
            width={64}
          />
          <Tooltip
            cursor={{ fill: '#F1EDE4' }}
            contentStyle={{
              background: '#FFFFFF',
              border: '1px solid #E5E0D5',
              borderRadius: 0,
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 12,
              color: '#111827'
            }}
            labelStyle={{ color: '#111827', fontWeight: 600 }}
            itemStyle={{ color: '#111827' }}
            formatter={(value) => formatInr(value)}
          />
          <Legend
            wrapperStyle={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#111827' }}
          />
          <Bar dataKey="russiaInr" name="Russia government total, INR/yr" fill="#0F766E" maxBarSize={42} />
          <Bar dataKey="indiaInr" name="India private [ESTIMATED BENCHMARK], INR/yr" fill="#B91C1C" maxBarSize={42} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
