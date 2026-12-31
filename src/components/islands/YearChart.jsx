import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ReferenceArea,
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
 * Honest year-by-year chart: Y1 stacks the one-time arrival/setup delta on
 * top of the recurring cost, Y2-Y6 are recurring only — never six identical
 * bars. The editable India-private benchmark renders as a shaded reference
 * band, not as a second bar family. Lives in its own lazy chunk (recharts).
 */
export default function YearChart({ data, benchmarkAnnualLow, benchmarkAnnualHigh, recurringLabel = 'Tuition + living', oneTimeLabel = 'One-time arrival & setup' }) {
  const yMax = Math.max(
    ...data.map((row) => row.total),
    benchmarkAnnualHigh || 0,
    1
  ) * 1.12;
  return (
    <div className="h-[320px] w-full" data-testid="year-chart">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 4, left: 4 }}>
          <CartesianGrid stroke="#DBDAD2" strokeOpacity={0.9} vertical={false} />
          <XAxis
            dataKey="year"
            tick={{ fill: '#6B6B66', fontSize: 11, fontFamily: 'Geist Mono, monospace' }}
            axisLine={{ stroke: '#DBDAD2' }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={formatInrCompact}
            tick={{ fill: '#6B6B66', fontSize: 11, fontFamily: 'Geist Mono, monospace' }}
            axisLine={{ stroke: '#DBDAD2' }}
            tickLine={false}
            width={64}
            domain={[0, Math.round(yMax)]}
          />
          <Tooltip
            cursor={{ fill: '#E8E8E3' }}
            contentStyle={{
              background: '#FFFFFF',
              border: '1px solid #DBDAD2',
              borderRadius: 12,
              fontFamily: 'Geist Mono, monospace',
              fontSize: 12,
              color: '#1C1C1A'
            }}
            labelStyle={{ color: '#1C1C1A', fontWeight: 600 }}
            itemStyle={{ color: '#1C1C1A' }}
            formatter={(value, name) => [formatInrCompact(value), name]}
          />
          <Legend
            wrapperStyle={{ fontFamily: 'Geist Mono, monospace', fontSize: 12, color: '#1C1C1A' }}
            formatter={(value) => (
              <span style={{ color: '#1C1C1A', fontFamily: 'Geist Mono, monospace', fontSize: 12 }}>{value}</span>
            )}
          />
          {benchmarkAnnualHigh > 0 && (
            <ReferenceArea
              y1={benchmarkAnnualLow}
              y2={benchmarkAnnualHigh}
              fill="#BCE6FA"
              fillOpacity={0.4}
              stroke="none"
              label={{
                value: formatInrCompact(benchmarkAnnualLow) + '–' + formatInrCompact(benchmarkAnnualHigh),
                position: 'insideTopRight',
                fontSize: 10,
                fontFamily: 'Geist Mono, monospace',
                fill: '#1C1C1A'
              }}
            />
          )}
          <Bar dataKey="recurring" name={recurringLabel} stackId="year" fill="#1C1C1A" maxBarSize={42} />
          <Bar dataKey="oneTime" name={oneTimeLabel} stackId="year" fill="#C4F041" maxBarSize={42} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
