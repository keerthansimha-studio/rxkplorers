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
          <CartesianGrid stroke="#4A473F" strokeOpacity={0.25} vertical={false} />
          <XAxis
            dataKey="year"
            tick={{ fill: '#0E0E0E', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
            axisLine={{ stroke: '#0E0E0E' }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={formatInrCompact}
            tick={{ fill: '#4A473F', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
            axisLine={{ stroke: '#0E0E0E' }}
            tickLine={false}
            width={64}
          />
          <Tooltip
            cursor={{ fill: '#F6F1E7' }}
            contentStyle={{
              background: '#FFFFFF',
              border: '1px solid #0E0E0E',
              borderRadius: 0,
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 12,
              color: '#0E0E0E'
            }}
            labelStyle={{ color: '#0E0E0E', fontWeight: 600 }}
            itemStyle={{ color: '#0E0E0E' }}
            formatter={(value) => formatInr(value)}
          />
          <Legend
            wrapperStyle={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#0E0E0E' }}
          />
          <Bar dataKey="russiaInr" name="Russia (sample university, INR/yr)" fill="#FFD400" stroke="#0E0E0E" strokeWidth={1} maxBarSize={42} />
          <Bar dataKey="indiaInr" name="India private [ESTIMATED BENCHMARK], INR/yr" fill="#4A473F" maxBarSize={42} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
