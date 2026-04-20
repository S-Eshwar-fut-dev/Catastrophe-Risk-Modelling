import { useState, useCallback, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import SimulationForm from '../components/simulation/SimulationForm';
import SimulationResults from '../components/simulation/SimulationResults';
import ComparisonView from '../components/simulation/ComparisonView';
import InsightCard from '../components/insights/InsightCard';
import InsightFilters from '../components/insights/InsightFilters';
import SkeletonLoader from '../components/common/SkeletonLoader';
import { api } from '../services/api';
import { Save, GitCompare, RefreshCw } from 'lucide-react';

export default function RiskEngine() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'insights' ? 'insights' : 'simulation';
  const [activeTab, setActiveTab] = useState(initialTab);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchParams(tab === 'insights' ? { tab: 'insights' } : {});
  };

  // --- PML Simulation State ---
  const [simResult, setSimResult] = useState(null);
  const [simLoading, setSimLoading] = useState(false);
  const [snapshots, setSnapshots] = useState(() => {
    try { return JSON.parse(localStorage.getItem('sim_snapshots') || '[]'); } catch { return []; }
  });
  const [showComparison, setShowComparison] = useState(false);
  const [selectedSnapshots, setSelectedSnapshots] = useState([]);
  const [lastParams, setLastParams] = useState(null);

  const handleRunSim = async (params) => {
    setSimLoading(true);
    setLastParams(params);
    try {
      const res = await api.simulation.run(params);
      setSimResult(res);
    } catch (err) { console.error('Sim error:', err); } finally { setSimLoading(false); }
  };

  const saveSnapshot = () => {
    if (!simResult) return;
    const label = `${lastParams.hazardType.toUpperCase()} CAT-${lastParams.intensity} — ${lastParams.region}`;
    const snap = { id: Date.now(), label, simulation: simResult.simulation || simResult, params: lastParams };
    const updated = [...snapshots, snap];
    setSnapshots(updated);
    localStorage.setItem('sim_snapshots', JSON.stringify(updated));
  };

  // --- Policy Insights State ---
  const [insights, setInsights] = useState([]);
  const [insightsLoading, setInsightsLoading] = useState(true);
  const [insightFilters, setInsightFilters] = useState({ hazardType: 'all', urgency: 'all', status: 'all' });

  const fetchInsights = useCallback(async () => {
    setInsightsLoading(true);
    try {
      const result = await api.agent.query('Generate policy adjustment insights', { type: 'insights' });
      if (result.insights) setInsights(result.insights);
    } catch (err) { console.error('Insights error:', err); } finally { setInsightsLoading(false); }
  }, []);

  useEffect(() => {
    if (activeTab === 'insights' && insights.length === 0) fetchInsights();
  }, [activeTab, insights.length, fetchInsights]);

  const handleInsightAction = (id, action) => {
    setInsights(prev => prev.map(ins => ins.id === id ? { ...ins, status: action } : ins));
  };

  const filteredInsights = insights.filter((ins) => {
    if (insightFilters.hazardType !== 'all' && ins.hazardType !== insightFilters.hazardType) return false;
    if (insightFilters.urgency !== 'all' && ins.urgency !== insightFilters.urgency) return false;
    if (insightFilters.status !== 'all' && ins.status !== insightFilters.status) return false;
    return true;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Tab Bar */}
      <div style={{ background: '#FFFFFF', borderBottom: '1px solid #E8ECF4', margin: '-24px -24px 24px -24px', padding: '0 24px', display: 'flex', gap: '32px' }}>
        <button 
          onClick={() => handleTabChange('simulation')}
          style={{ background: 'none', border: 'none', borderBottom: activeTab === 'simulation' ? '2px solid #0D1F6E' : '2px solid transparent', padding: '14px 0', fontSize: '12px', fontWeight: 600, letterSpacing: '0.06em', color: activeTab === 'simulation' ? '#0D1F6E' : '#718096', cursor: 'pointer', whiteSpace: 'nowrap' }}
        >
          PML SIMULATION
        </button>
        <button 
          onClick={() => handleTabChange('insights')}
          style={{ background: 'none', border: 'none', borderBottom: activeTab === 'insights' ? '2px solid #0D1F6E' : '2px solid transparent', padding: '14px 0', fontSize: '12px', fontWeight: 600, letterSpacing: '0.06em', color: activeTab === 'insights' ? '#0D1F6E' : '#718096', cursor: 'pointer', whiteSpace: 'nowrap' }}
        >
          POLICY INSIGHTS
        </button>
      </div>

      {activeTab === 'simulation' && (
        <div style={{ paddingBottom: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px', gap: '8px' }}>
            {simResult && <button className="btn btn-secondary btn-sm" onClick={saveSnapshot} style={{ borderColor: '#0D1F6E', color: '#0D1F6E' }}><Save size={14} /> Save Snapshot</button>}
            <button className={`btn btn-sm ${showComparison ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setShowComparison(!showComparison)} style={{ borderColor: '#0D1F6E', color: showComparison ? '#FFFFFF' : '#0D1F6E' }}>
              <GitCompare size={14} /> {showComparison ? 'Hide Comparison' : 'Show Comparison'}
            </button>
          </div>

          {!showComparison ? (
            <div style={{ display: 'grid', gridTemplateColumns: '30% 35% 33%', gap: '24px' }}>
              {/* LEFT: Parameters */}
              <div className="glass-card" style={{ padding: '24px' }}>
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#718096', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '20px' }}>
                  Simulation Parameters
                </div>
                <SimulationForm onRun={handleRunSim} loading={simLoading} />
              </div>

              {/* MIDDLE & RIGHT: Handled by updated SimulationResults */}
              <div style={{ gridColumn: 'span 2' }}>
                 <SimulationResults result={simResult} loading={simLoading} />
              </div>
            </div>
          ) : (
            <ComparisonView snapshots={selectedSnapshots.length >= 2 ? selectedSnapshots : snapshots.slice(0, 3)} />
          )}
        </div>
      )}

      {activeTab === 'insights' && (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
               <span style={{ fontSize: '13px', color: '#718096', fontWeight: 600 }}>{filteredInsights.length} insights</span>
               <button className="btn btn-secondary btn-sm" onClick={fetchInsights} style={{ borderColor: '#0D1F6E', color: '#0D1F6E' }}><RefreshCw size={14} /> Refresh Insights</button>
            </div>
            <InsightFilters filters={insightFilters} onChange={setInsightFilters} />
          </div>

          {insightsLoading && !insights.length ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[1,2,3].map(i => <div key={i} className="glass-card" style={{ padding: '20px' }}><SkeletonLoader lines={3} /></div>)}
            </div>
          ) : (
            <div className="insight-feed">
              {filteredInsights.map(insight => (
                <InsightCard key={insight.id} insight={insight} onAction={handleInsightAction} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
