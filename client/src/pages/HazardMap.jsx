import { useState, useEffect, useCallback } from 'react';
import { MapContainer, TileLayer, Tooltip, LayerGroup } from 'react-leaflet';
import HeatmapLayer from '../components/map/HeatmapLayer';
import AssetMarkers from '../components/map/AssetMarkers';
import HazardTrajectory from '../components/map/HazardTrajectory';
import TimeSlider from '../components/map/TimeSlider';
import { api } from '../services/api';

import 'leaflet/dist/leaflet.css';

export default function HazardMap() {
  const [hazardType, setHazardType] = useState('all');
  const [timeHours, setTimeHours] = useState(0);
  const [mapData, setMapData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMapData = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api.agent.query('Fetch map visualization data with heatmap points and trajectories', {
        type: 'map',
        hazardType,
        hoursAhead: timeHours,
      });
      setMapData(result.mapData);
    } catch (err) {
      console.error('Map data fetch failed:', err);
    } finally {
      setLoading(false);
    }
  }, [hazardType, timeHours]);

  useEffect(() => {
    fetchMapData();
  }, [fetchMapData]);

  const regionLabels = [
    { name: 'SOUTH ASIA', pos: [22, 78] },
    { name: 'BAY OF BENGAL', pos: [15, 88] },
    { name: 'SOUTHEAST ASIA', pos: [14, 102] },
    { name: 'PACIFIC', pos: [18, 125] },
    { name: 'INDIAN OCEAN COAST', pos: [6, 75] }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - var(--topnav-height))', margin: '-24px', overflow: 'hidden' }}>
      
      {/* Header Strip */}
      <div style={{ background: '#FFFFFF', borderBottom: '1px solid #E8ECF4', padding: '12px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
        <div>
          <h1 style={{ fontSize: '20px', fontWeight: 600, color: '#0D1F6E', margin: 0, lineHeight: 1.2 }}>Hazard Map</h1>
          <p style={{ fontSize: '14px', color: '#718096', margin: 0 }}>92 assets monitored across 3 active hazard zones</p>
        </div>
        <div style={{ display: 'flex', gap: '16px', fontSize: '12px', fontWeight: 600 }}>
          <div style={{ color: '#276749', display: 'flex', alignItems: 'center', gap: '6px' }}>
            GIS Feed: LIVE <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#4ADE80' }} />
          </div>
          <div style={{ color: '#276749', display: 'flex', alignItems: 'center', gap: '6px' }}>
            Weather API: SYNCED <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#4ADE80' }} />
          </div>
        </div>
      </div>

      <div style={{ flex: 1, position: 'relative' }}>
        {loading && (
          <div className="loading-overlay">
            <div style={{ textAlign: 'center' }}>
              <div className="spinner" style={{ margin: '0 auto 12px' }} />
              <p style={{ color: '#718096', fontSize: 14 }}>Loading hazard data...</p>
            </div>
          </div>
        )}

        {/* Hazard Filter Floating Card */}
        <div style={{
          position: 'absolute', top: '24px', right: '24px', zIndex: 1000,
          background: '#FFFFFF', border: '1px solid #E8ECF4', borderRadius: '6px',
          padding: '12px', boxShadow: 'var(--shadow-card)', width: '200px'
        }}>
          <div style={{ fontSize: '10px', textTransform: 'uppercase', color: '#718096', fontWeight: 600, letterSpacing: '0.06em', marginBottom: '12px' }}>
            Hazard Filter
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[
              { id: 'all', label: 'All Hazards' },
              { id: 'cyclone', label: 'Cyclone' },
              { id: 'flood', label: 'Flood' },
              { id: 'earthquake', label: 'Earthquake' }
            ].map(opt => (
              <div 
                key={opt.id} 
                onClick={() => setHazardType(opt.id)}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
              >
                <div style={{
                  width: '14px', height: '14px', borderRadius: '50%',
                  border: `2px solid ${hazardType === opt.id ? '#0D1F6E' : '#CBD5E0'}`,
                  background: hazardType === opt.id ? '#0D1F6E' : 'transparent',
                  padding: '2px', backgroundClip: 'content-box'
                }} />
                <span style={{ fontSize: '13px', color: hazardType === opt.id ? '#0D1F6E' : '#4A5568', fontWeight: hazardType === opt.id ? 600 : 400 }}>
                  {opt.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <MapContainer
          center={[15, 90]}
          zoom={4}
          style={{ width: '100%', height: '100%' }}
          zoomControl={false}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          />

          {/* Region Labels */}
          <LayerGroup>
            {regionLabels.map((lbl, idx) => (
              <Tooltip
                key={idx}
                position={lbl.pos}
                permanent
                direction="center"
                className="region-label"
              >
                {lbl.name}
              </Tooltip>
            ))}
          </LayerGroup>

          {mapData?.heatmapPoints && (
            <HeatmapLayer
              points={
                hazardType === 'all'
                  ? mapData.heatmapPoints
                  : mapData.heatmapPoints.filter((p) => p.type === hazardType)
              }
            />
          )}

          {mapData?.assets && <AssetMarkers assets={mapData.assets} />}

          {mapData?.trajectories && (
            <HazardTrajectory trajectories={mapData.trajectories} hazardType={hazardType} />
          )}
        </MapContainer>

        <TimeSlider value={timeHours} onChange={setTimeHours} max={72} />
      </div>

    </div>
  );
}
