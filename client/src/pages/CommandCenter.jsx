import { useState, useCallback, useEffect } from 'react';
import { Activity, AlertTriangle, Building2, DollarSign, Calendar, FileDown, RefreshCw } from 'lucide-react';
import PMLLineChart from '../components/charts/PMLLineChart';
import LossDistributionPie from '../components/charts/LossDistributionPie';
import StatusBadge from '../components/common/StatusBadge';
import { api } from '../services/api';

function formatCurrency(v) {
  if (!v) return '$0';
  if (v >= 1e9) return `$${(v / 1e9).toFixed(2)}B`;
  if (v >= 1e6) return `$${(v / 1e6).toFixed(1)}M`;
  return `$${(v / 1e3).toFixed(0)}K`;
}

export default function CommandCenter() {
  const [metrics, setMetrics] = useState(null);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const today = new Date().toISOString().split('T')[0];
  const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(thirtyDaysAgo);
  const [endDate, setEndDate] = useState(today);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [metRes, repRes] = await Promise.all([
        api.metrics.dashboard(),
        api.reports.generate(startDate, endDate)
      ]);
      setMetrics(metRes.metrics);
      setReport(repRes.report);
    } catch (err) {
      console.error('Data fetch failed:', err);
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handle PDF Export
  const exportPDF = async () => {
    try {
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF();
      doc.setFontSize(20);
      doc.text('CatRisk AI — Command Center Report', 20, 25);
      doc.setFontSize(10);
      doc.text(`Date Range: ${startDate} to ${endDate}`, 20, 35);
      doc.save(`CatRisk_Report_${startDate}_${endDate}.pdf`);
    } catch (err) {
      console.error('PDF export failed:', err);
    }
  };

  const topKPIs = [
    { label: 'GLOBAL RISK INDEX', value: metrics?.globalRiskIndex || '0/100', format: 'score' },
    { label: 'REAL-TIME PML', value: formatCurrency(metrics?.realtimePML), format: 'currency' },
    { label: 'ACTIVE HAZARDS', value: metrics?.activeHazardEvents || 0, format: 'count' },
    { label: 'ASSETS AT RISK', value: metrics?.assetsAtRisk?.count || 0, format: 'count' }
  ];

  const secondaryKPIs = [
    { label: 'Seismic Risk', val: metrics?.seismicExposureScore || '0/100' },
    { label: 'Premium Adj', val: `+${metrics?.premiumAdjustment || 0}%` },
    { label: 'Capital Reserve', val: metrics?.capitalReserveAdequacy || '0/100' },
    { label: 'Flood Overlap', val: `${metrics?.floodCoverageOverlap || 0}%` },
    { label: 'Prop. Cyclone Path', val: metrics?.cyclonePathProperties || 0 },
    { label: 'Claims Prob.', val: `C:${metrics?.claimsProbabilityIndex?.cyclone || 0}% F:${metrics?.claimsProbabilityIndex?.flood || 0}%` }
  ];

  return (
    <div>
      {/* 1. Bloomberg Top KPI Strip */}
      <div style={{ background: '#FFFFFF', borderBottom: '1px solid #E8ECF4', margin: '-24px -24px 24px -24px', padding: '14px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '0', alignItems: 'stretch' }}>
          {topKPIs.map((kpi, idx) => (
            <div key={idx} style={{ display: 'flex', flexDirection: 'column', borderRight: idx < topKPIs.length - 1 ? '1px solid #E8ECF4' : 'none', paddingRight: idx < topKPIs.length - 1 ? '28px' : '0', paddingLeft: idx > 0 ? '28px' : '0' }}>
              <span style={{ fontSize: '26px', fontWeight: 700, color: '#0D1F6E', lineHeight: 1.1 }}>{kpi.value}</span>
              <span style={{ fontSize: '11px', color: '#718096', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: '4px' }}>{kpi.label}</span>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#718096' }}>
          <RefreshCw size={12} style={{ cursor: 'pointer' }} onClick={fetchData} />
          <span>Last updated {new Date().toLocaleTimeString()} · Auto-refresh ON</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '60% 38%', gap: '2%' }}>
        
        {/* LEFT COLUMN: Risk Overview (60%) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#0D1F6E', margin: 0 }}>Risk Overview</h2>
          
          <div className="glass-card" style={{ padding: '24px', flex: 1 }}>
            <div className="chart-card-title">PML Over Time</div>
            {report?.pmlTrend ? (
               <PMLLineChart data={report.pmlTrend} height={300} />
            ) : (
               <div className="skeleton" style={{ height: 300, width: '100%' }} />
            )}
          </div>
          
          {/* Report Tools Strip */}
          <div className="glass-card" style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
             <Calendar size={18} color="#718096" />
             <div style={{ display: 'flex', gap: '12px', flex: 1, alignItems: 'center' }}>
               <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="form-input" style={{ width: '150px', padding: '6px 12px' }} />
               <span style={{ color: '#718096' }}>to</span>
               <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="form-input" style={{ width: '150px', padding: '6px 12px' }} />
               <button className="btn btn-primary btn-sm" onClick={fetchData} disabled={loading} style={{ marginLeft: 'auto' }}>Generate Report</button>
               <button className="btn btn-secondary btn-sm" onClick={exportPDF} style={{ color: '#0D1F6E', borderColor: '#0D1F6E' }}><FileDown size={14} /> Export PDF</button>
             </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Breakdown & Events (40%) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#0D1F6E', margin: 0, opacity: 0 }}>R</h2> {/* Spacer to match left heading height */}

          {/* Top Events Stack */}
          <div className="page-section" style={{ marginBottom: 0 }}>
             <h3 style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', color: '#718096', marginBottom: '8px' }}>Top Events</h3>
             <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
               {report?.hazardEvents?.slice(0,3).map(evt => (
                  <div key={evt.id} className="glass-card" style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                     <div>
                       <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: evt.type === 'cyclone' ? '#805AD5' : evt.type === 'flood' ? '#3182CE' : '#DD6B20' }} />
                          <span style={{ fontSize: '14px', fontWeight: 600, color: '#1A202C' }}>{evt.name}</span>
                       </div>
                       <div style={{ fontSize: '12px', color: '#718096', marginTop: '2px', marginLeft: '16px' }}>{formatCurrency(evt.peakPML)} PML · {evt.assetsAffected} assets</div>
                     </div>
                     <StatusBadge status={evt.severity} />
                  </div>
               ))}
             </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '12px' }}>
             {/* Loss Dist Pie */}
             <div className="glass-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gridColumn: 'span 2' }}>
                <h3 style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', color: '#718096', marginBottom: '8px' }}>Hazard Breakdown</h3>
                {report?.lossDistribution ? 
                   <LossDistributionPie data={report.lossDistribution} height={180} /> 
                   : <div className="skeleton" style={{ height: 180, width: '100%' }} />
                }
             </div>

             {/* Small Metric Squares */}
             {secondaryKPIs.map((kpi, idx) => (
                <div key={idx} className="glass-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', position: 'relative' }}>
                   <div style={{ width: '8px', height: '8px', backgroundColor: '#0D1F6E', opacity: 0.1, position: 'absolute', top: 16, right: 16 }} />
                   <span style={{ fontSize: '20px', fontWeight: 700, color: '#1A202C', marginBottom: '4px' }}>{kpi.val}</span>
                   <span style={{ fontSize: '11px', color: '#718096', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{kpi.label}</span>
                </div>
             ))}
          </div>
        </div>

      </div>

      {/* 2. Moody's Framework Section */}
      <div style={{ marginTop: '48px', paddingTop: '32px', borderTop: '1px solid #E8ECF4' }}>
        <h3 style={{ fontSize: '12px', textTransform: 'uppercase', color: '#718096', fontWeight: 600, marginBottom: '4px' }}>Modelling Framework</h3>
        <h2 style={{ fontSize: '22px', color: '#0D1F6E', fontWeight: 600, marginBottom: '24px' }}>How CatRisk AI Processes Risk</h2>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
           {[
             { id: '01', title: 'Event Module', desc: 'Stochastic event sets simulate thousands of Flood, Earthquake, and Cyclone scenarios using real-time weather feeds and historical hazard data to probabilistically forecast future events.' },
             { id: '02', title: 'Hazard Module', desc: 'GIS feeds assess physical hazard intensity across insured asset coordinates in real time — tracking cyclone trajectories, flood inundation zones, and seismic fault proximity.' },
             { id: '03', title: 'Vulnerability Module', desc: 'The AWS Strand Agent queries ChromaDB to retrieve policy-specific vulnerability coefficients and contractual nuances, computing asset-level damage exposure.' },
             { id: '04', title: 'Financial Module', desc: 'PML is dynamically calculated as monetary loss from physical damage — factoring insured values, reserve thresholds, and premium adjustment recommendations in real time.' }
           ].map(mod => (
              <div key={mod.id} className="glass-card" style={{ padding: '24px', position: 'relative', overflow: 'hidden' }}>
                 <div style={{ position: 'absolute', top: '-10px', right: '-10px', fontSize: '84px', fontWeight: 800, color: '#0D1F6E', opacity: 0.04, lineHeight: 1, userSelect: 'none' }}>{mod.id}</div>
                 <h4 style={{ fontSize: '15px', fontWeight: 600, color: '#0D1F6E', marginBottom: '12px' }}>{mod.title}</h4>
                 <p style={{ fontSize: '13px', color: '#4A5568', lineHeight: 1.6, position: 'relative', zIndex: 1 }}>{mod.desc}</p>
              </div>
           ))}
        </div>
      </div>
    </div>
  );
}
