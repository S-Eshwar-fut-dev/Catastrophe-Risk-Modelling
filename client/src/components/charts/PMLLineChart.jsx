import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';

function formatPML(val) {
  if (val >= 1e9) return `$${(val / 1e9).toFixed(1)}B`;
  if (val >= 1e6) return `$${(val / 1e6).toFixed(0)}M`;
  return `$${val}`;
}

export default function PMLLineChart({ data, height = 300 }) {
  if (!data || data.length === 0) return <div className="empty-state"><p>No PML trend data available</p></div>;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 20, left: 20, bottom: 0 }}>
        <defs>
          <linearGradient id="pmlGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#0033A0" stopOpacity={0.15} />
            <stop offset="95%" stopColor="#0033A0" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
        <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#718096' }} tickFormatter={(v) => v?.slice(5)} />
        <YAxis tick={{ fontSize: 11, fill: '#718096' }} tickFormatter={formatPML} width={70} />
        <Tooltip formatter={(v) => formatPML(v)} contentStyle={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 6, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }} />
        <Area type="monotone" dataKey="pml" stroke="#0033A0" strokeWidth={2} fill="url(#pmlGradient)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
