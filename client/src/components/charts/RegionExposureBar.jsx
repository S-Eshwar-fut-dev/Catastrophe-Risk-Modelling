import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

function formatExposure(val) {
  if (val >= 1e9) return `$${(val / 1e9).toFixed(1)}B`;
  if (val >= 1e6) return `$${(val / 1e6).toFixed(0)}M`;
  return `$${val}`;
}

export default function RegionExposureBar({ data, height = 300, dataKey = 'exposure', nameKey = 'region' }) {
  if (!data || data.length === 0) return <div className="empty-state"><p>No region data</p></div>;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 10, right: 20, left: 20, bottom: 60 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
        <XAxis dataKey={nameKey} tick={{ fontSize: 10, fill: '#718096' }} angle={-25} textAnchor="end" interval={0} />
        <YAxis tick={{ fontSize: 11, fill: '#718096' }} tickFormatter={formatExposure} width={70} />
        <Tooltip formatter={(v) => formatExposure(v)} contentStyle={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 6 }} />
        <Bar dataKey={dataKey} fill="#0033A0" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
