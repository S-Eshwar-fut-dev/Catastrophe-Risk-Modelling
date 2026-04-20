import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

function formatCurrency(v) {
  if (v >= 1e9) return `$${(v / 1e9).toFixed(1)}B`;
  if (v >= 1e6) return `$${(v / 1e6).toFixed(0)}M`;
  return `$${v}`;
}

const COLORS = ['#0033A0', '#00A3E0', '#6B46C1', '#C05621', '#276749'];

export default function ComparisonView({ snapshots }) {
  if (!snapshots || snapshots.length < 2) {
    return (
      <div className="glass-card empty-state">
        <h3>Comparison View</h3>
        <p>Save at least 2 simulations to compare them side by side</p>
      </div>
    );
  }

  const comparisonData = snapshots[0].simulation.regionBreakdown?.map((region) => {
    const row = { region: region.region };
    snapshots.forEach((snap, i) => {
      const match = snap.simulation.regionBreakdown?.find((r) => r.region === region.region);
      row[`sim${i + 1}`] = match?.pml || 0;
    });
    return row;
  }) || [];

  return (
    <div className="fade-in">
      <div className="comparison-grid" style={{ marginBottom: 16 }}>
        {snapshots.map((snap, i) => (
          <div key={i} className="glass-card comparison-card">
            <div className="comparison-header">
              <span className="badge" style={{ background: `${COLORS[i]}15`, color: COLORS[i], border: `1px solid ${COLORS[i]}30` }}>
                Simulation {i + 1}
              </span>
              <span style={{ fontSize: 12, color: '#718096' }}>{snap.label}</span>
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, color: '#1A202C' }}>
              {formatCurrency(snap.simulation.pml)}
            </div>
            <div style={{ fontSize: 13, color: '#718096', marginTop: 4 }}>
              {snap.simulation.assetsAtRiskCount} assets · {snap.simulation.projectedClaimCount} claims
            </div>
          </div>
        ))}
      </div>

      {comparisonData.length > 0 && (
        <div className="glass-card chart-card">
          <div className="chart-card-title">PML Comparison by Region</div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={comparisonData} margin={{ top: 10, right: 20, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="region" tick={{ fontSize: 10, fill: '#718096' }} angle={-25} textAnchor="end" interval={0} />
              <YAxis tickFormatter={formatCurrency} tick={{ fontSize: 11, fill: '#718096' }} width={70} />
              <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 6 }} />
              <Legend />
              {snapshots.map((snap, i) => (
                <Bar key={i} dataKey={`sim${i + 1}`} name={snap.label || `Sim ${i + 1}`} fill={COLORS[i]} radius={[3, 3, 0, 0]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
