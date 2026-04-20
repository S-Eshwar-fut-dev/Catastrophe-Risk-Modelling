import RegionExposureBar from '../charts/RegionExposureBar';

function formatCurrency(v) {
  if (v >= 1e9) return `$${(v / 1e9).toFixed(2)}B`;
  if (v >= 1e6) return `$${(v / 1e6).toFixed(1)}M`;
  return `$${(v / 1e3).toFixed(0)}K`;
}

export default function SimulationResults({ result, loading }) {
  if (loading) {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <div className="glass-card" style={{ padding: 40, textAlign: 'center', minHeight: 200, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div className="spinner" style={{ margin: '0 auto 16px' }} />
          <p style={{ color: '#718096', fontSize: 14 }}>Strand Agent computing PML simulation...</p>
        </div>
        <div className="glass-card" style={{ padding: 40 }}>
          <div className="skeleton-bar" style={{ width: '40%', marginBottom: 20 }} />
          <div className="skeleton-text" />
          <div className="skeleton-text" />
          <div className="skeleton-text" />
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <div className="glass-card empty-state" style={{ gridColumn: 'span 2', padding: '60px 20px' }}>
          <div style={{ fontSize: '48px', color: '#E8ECF4', marginBottom: '16px' }}>&Delta;</div>
          <h3 style={{ color: '#0D1F6E' }}>No Simulation Run Yet</h3>
          <p>Configure parameters and run a simulation to see results</p>
        </div>
      </div>
    );
  }

  const sim = result.simulation || result;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: '24px' }}>
      {/* MIDDLE PANEL: Results */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ marginBottom: 6, fontSize: 11, color: '#718096', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}>
            Estimated Probable Maximum Loss
          </div>
          <div style={{ fontSize: '36px', fontWeight: 700, color: '#0D1F6E', letterSpacing: '-0.02em', lineHeight: 1.2 }}>
            {formatCurrency(sim.pml)}
          </div>
          
          <div style={{ display: 'flex', marginTop: 24, padding: '16px 0 0', borderTop: '1px solid #E8ECF4' }}>
            <div style={{ flex: 1, borderRight: '1px solid #E8ECF4' }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#1A202C' }}>{sim.assetsAtRiskCount}</div>
              <div style={{ fontSize: 11, color: '#718096', marginTop: 2 }}>ASSETS AT RISK</div>
            </div>
            <div style={{ flex: 1, borderRight: '1px solid #E8ECF4', paddingLeft: '16px' }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#1A202C' }}>{sim.projectedClaimCount}</div>
              <div style={{ fontSize: 11, color: '#718096', marginTop: 2 }}>PROJECTED CLAIMS</div>
            </div>
            <div style={{ flex: 1, paddingLeft: '16px' }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#C05621' }}>+{sim.capitalReserveAdjustment}%</div>
              <div style={{ fontSize: 11, color: '#718096', marginTop: 2 }}>RESERVE ADJUST</div>
            </div>
          </div>
        </div>

        {sim.regionBreakdown && sim.regionBreakdown.length > 0 && (
          <div className="glass-card chart-card">
            <div className="chart-card-title" style={{ fontSize: 13, color: '#0D1F6E' }}>Loss by Region</div>
            <RegionExposureBar data={sim.regionBreakdown} dataKey="pml" nameKey="region" height={200} />
          </div>
        )}
      </div>

      {/* RIGHT PANEL: AI Narrative */}
      <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 11, color: '#718096', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600, marginBottom: 16 }}>
          AI Risk Narrative
        </div>
        
        {sim.narrative && (
          <>
            <div style={{ background: '#F4F6FA', borderLeft: '4px solid #0D1F6E', padding: '20px', fontSize: '14px', color: '#4A5568', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
              {sim.narrative}
            </div>

            <div style={{ marginTop: '24px' }}>
              <div style={{ fontSize: 11, color: '#718096', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600, marginBottom: 12 }}>
                Recommendations
              </div>
              <ul style={{ paddingLeft: '20px', margin: 0, color: '#4A5568', fontSize: '14px', lineHeight: 1.6 }}>
                <li style={{ color: '#0D1F6E', marginBottom: '8px' }}><span style={{ color: '#4A5568' }}>Trigger automated reinsurer notifications immediately.</span></li>
                <li style={{ color: '#0D1F6E', marginBottom: '8px' }}><span style={{ color: '#4A5568' }}>Increase short-term claims liquidity by minimum 12%.</span></li>
                <li style={{ color: '#0D1F6E', marginBottom: '8px' }}><span style={{ color: '#4A5568' }}>Dispatch SMS warnings to vulnerable policyholders.</span></li>
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
