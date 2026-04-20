import { useState, useEffect, useCallback, useRef } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { Upload, RefreshCw, Database, FileText, MapPin, Clock } from 'lucide-react';
import { api } from '../services/api';

import 'leaflet/dist/leaflet.css';

export default function DataManagement() {
  const [assets, setAssets] = useState([]);
  const [stats, setStats] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [schedule, setSchedule] = useState('none');
  const fileInputRef = useRef(null);

  const fetchData = useCallback(async () => {
    try {
      const [assetRes, statsRes] = await Promise.all([api.gis.assets(), api.context.stats()]);
      setAssets(assetRes.assets || []);
      setStats(statsRes.stats || null);
    } catch (err) {
      console.error('Failed to fetch context data:', err);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleUpload = async (file) => {
    if (!file) return;
    setUploading(true);
    setUploadResult(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const result = await api.context.upload(formData);
      setUploadResult(result);
      await fetchData();
    } catch (err) {
      setUploadResult({ success: false, message: err.message });
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleUpload(file);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await api.context.refresh();
      await fetchData();
    } catch (err) {
      console.error('Refresh failed:', err);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div>
      <div className="dashboard-header" style={{ marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 600, color: '#0D1F6E', margin: 0 }}>Data Management</h1>
          <p style={{ fontSize: '14px', color: '#718096', margin: 0, marginTop: '4px' }}>Vector databases, asset maps, and reporting schedules</p>
        </div>
        <button className="btn btn-secondary" onClick={handleRefresh} disabled={refreshing} style={{ borderColor: '#0D1F6E', color: '#0D1F6E' }}>
          <RefreshCw size={14} style={refreshing ? { animation: 'spin 1s linear infinite' } : {}} />
          {refreshing ? ' Syncing...' : ' Re-sync Knowledge Base'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '55% 42%', gap: '3%' }}>
        {/* LEFT COLUMN (55%) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="glass-card" style={{ padding: 24 }}>
            <div className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '14px', color: '#0D1F6E', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              <Upload size={18} /> Upload Context Data
            </div>
            <div
              className={`upload-zone${dragOver ? ' dragover' : ''}`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
            >
              {uploading ? (
                <div>
                  <div className="spinner" style={{ margin: '0 auto 12px' }} />
                  <p style={{ color: '#718096' }}>Processing document with AWS Bedrock...</p>
                </div>
              ) : (
                <>
                  <FileText className="upload-zone-icon" />
                  <p className="upload-zone-text" style={{ color: '#0D1F6E', fontWeight: 600 }}>Click or drag files to upload</p>
                  <p className="upload-zone-hint">Supports CSV (Assets), JSON (Events), PDF/TXT (Policy Documents)</p>
                </>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.json,.pdf,.txt"
              style={{ display: 'none' }}
              onChange={(e) => handleUpload(e.target.files[0])}
            />
            {uploadResult && (
              <div className="fade-in" style={{
                marginTop: 14, padding: 12, borderRadius: 6,
                background: uploadResult.success ? '#F0FFF4' : '#FFF5F5',
                border: `1px solid ${uploadResult.success ? '#C6F6D5' : '#FED7D7'}`,
                fontSize: 14, color: uploadResult.success ? '#276749' : '#C53030'
              }}>
                {uploadResult.message}
              </div>
            )}
          </div>

          <div className="glass-card" style={{ padding: 24 }}>
            <div className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '14px', color: '#0D1F6E', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              <MapPin size={18} /> Asset Geolocation Preview
            </div>
            <div className="mini-map" style={{ height: '400px' }}>
              <MapContainer center={[20, 80]} zoom={3} style={{ width: '100%', height: '100%' }} zoomControl={false}>
                <TileLayer
                  url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                  attribution='&copy; CARTO'
                />
                {assets.map((asset) => (
                  <CircleMarker
                    key={asset.assetId}
                    center={[asset.lat, asset.lng]}
                    radius={4}
                    pathOptions={{
                      color: '#00A3E0',
                      fillColor: '#00A3E0',
                      fillOpacity: 0.7, weight: 1,
                      stroke: true,
                    }}
                  >
                    <Popup className="zone-popup">
                      <div>
                        <div className="popup-title">{asset.assetId}</div>
                        <div className="popup-row"><span>Policy</span><span style={{ fontFamily: 'var(--font-mono)' }}>{asset.policyId}</span></div>
                        <div className="popup-row"><span>Value</span><span>${(asset.insuredValue / 1e6).toFixed(1)}M</span></div>
                      </div>
                    </Popup>
                  </CircleMarker>
                ))}
              </MapContainer>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (45%) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="glass-card" style={{ padding: 24 }}>
             <div className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '14px', color: '#0D1F6E', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                <Clock size={18} /> Scheduled Reports
             </div>
             <p style={{ fontSize: '13px', color: '#4A5568', marginBottom: '16px' }}>Configure automated risk reporting for the C-Suite dashboard.</p>
             <div className="form-group" style={{ marginBottom: 0 }}>
               <label className="form-label">Report Frequency</label>
               <select className="form-select" value={schedule} onChange={(e) => setSchedule(e.target.value)}>
                 <option value="none">No Automated Generation</option>
                 <option value="daily">Daily Briefing (8:00 AM)</option>
                 <option value="weekly">Weekly Assessment (Mon 9:00 AM)</option>
                 <option value="monthly">Monthly Board Report (1st 12:00 PM)</option>
               </select>
             </div>
             {schedule !== 'none' && (
                <div className="fade-in" style={{ marginTop: '16px', padding: '12px', background: '#F0FFF4', border: '1px solid #C6F6D5', borderRadius: '6px', fontSize: '13px', color: '#276749' }}>
                   A {schedule} report will be generated and distributed to the <strong style={{ color: '#0D1F6E' }}>CRO Executive List</strong>.
                </div>
             )}
          </div>

          <div className="glass-card" style={{ padding: 24 }}>
            <div className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '14px', color: '#0D1F6E', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              <Database size={18} /> ChromaDB Status
            </div>
            {stats ? (
              <div className="stats-grid">
                <div className="glass-card stat-card" style={{ borderTop: '4px solid #00A3E0' }}>
                  <div className="stat-card-value">{stats.totalEmbeddings || 0}</div>
                  <div className="stat-card-label">Embeddings</div>
                </div>
                <div className="glass-card stat-card" style={{ borderTop: '4px solid #00A3E0' }}>
                  <div className="stat-card-value">{stats.totalCollections || 0}</div>
                  <div className="stat-card-label">Collections</div>
                </div>
                <div className="glass-card stat-card" style={{ borderTop: '4px solid #00A3E0', gridColumn: 'span 2' }}>
                  <div className="stat-card-value" style={{ fontSize: 16 }}>
                    {stats.lastUpdated ? new Date(stats.lastUpdated).toLocaleTimeString() : '--'}
                  </div>
                  <div className="stat-card-label">Last Synchronization</div>
                </div>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="glass-card stat-card" style={{ gridColumn: i === 2 ? 'span 2' : 'span 1' }}><div className="skeleton skeleton-value" style={{ width: '50%', margin: '0 auto' }} /></div>
                ))}
              </div>
            )}
            
            <div style={{ marginTop: '24px', fontSize: '12px', color: '#718096', borderTop: '1px solid #E8ECF4', paddingTop: '16px' }}>
              <strong style={{ color: '#4A5568' }}>Note:</strong> Semantic search functionality and RAG contexts via Strand Agent are currently mapping to {assets.length} geohashes.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
