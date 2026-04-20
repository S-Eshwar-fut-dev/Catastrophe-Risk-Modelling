import { useState } from 'react';
import { CloudLightning, Waves, Activity } from 'lucide-react';

const hazardConfigs = {
  cyclone: { label: 'Cyclone', icon: CloudLightning, intensityLabel: 'Category', min: 1, max: 5, step: 1, unit: '' },
  earthquake: { label: 'Earthquake', icon: Activity, intensityLabel: 'Richter Scale', min: 3.0, max: 9.5, step: 0.1, unit: '' },
  flood: { label: 'Flood', icon: Waves, intensityLabel: 'Water Level', min: 1, max: 15, step: 0.5, unit: 'm' },
};

const regions = [
  { id: 'bay-of-bengal', name: 'Bay of Bengal Coast' },
  { id: 'ganges-delta', name: 'Ganges-Brahmaputra Delta' },
  { id: 'japan-pacific', name: 'Japan Pacific Coast' },
  { id: 'florida-coast', name: 'Florida Atlantic Coast' },
  { id: 'caribbean', name: 'Caribbean Islands' },
];

export default function SimulationForm({ onRun, loading }) {
  const [hazardType, setHazardType] = useState('cyclone');
  const [intensity, setIntensity] = useState(3);
  const [region, setRegion] = useState('bay-of-bengal');

  const config = hazardConfigs[hazardType];

  const handleHazardChange = (type) => {
    setHazardType(type);
    setIntensity(hazardConfigs[type].min + (hazardConfigs[type].max - hazardConfigs[type].min) * 0.5);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onRun({ hazardType, intensity: parseFloat(intensity), region });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label">Hazard Type</label>
        <div style={{ display: 'flex', border: '1px solid #E2E8F0', borderRadius: 6, overflow: 'hidden' }}>
          {Object.entries(hazardConfigs).map(([key, cfg]) => {
            const Icon = cfg.icon;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleHazardChange(key)}
                style={{
                  flex: 1, display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center',
                  padding: '8px 12px', border: 'none', borderRight: key !== 'flood' ? '1px solid #E2E8F0' : 'none',
                  background: hazardType === key ? '#0033A0' : '#FFFFFF',
                  color: hazardType === key ? '#FFFFFF' : '#4A5568',
                  fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
                }}
              >
                <Icon size={14} />
                {cfg.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">{config.intensityLabel}: {intensity}{config.unit}</label>
        <input
          type="range"
          className="time-slider"
          min={config.min}
          max={config.max}
          step={config.step}
          value={intensity}
          onChange={(e) => setIntensity(Number(e.target.value))}
          style={{ width: '100%' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#718096', marginTop: 4 }}>
          <span>{config.min}{config.unit}</span>
          <span>{config.max}{config.unit}</span>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Affected Region</label>
        <select className="form-select" value={region} onChange={(e) => setRegion(e.target.value)}>
          {regions.map((r) => (
            <option key={r.id} value={r.id}>{r.name}</option>
          ))}
        </select>
      </div>

      <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 8, padding: '10px 18px' }} disabled={loading}>
        {loading ? (
          <><div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Running Simulation...</>
        ) : (
          'Run PML Simulation'
        )}
      </button>
    </form>
  );
}
