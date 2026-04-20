import { CircleMarker, Popup, useMap } from 'react-leaflet';

function formatCurrency(v) {
  if (v >= 1e9) return `$${(v / 1e9).toFixed(2)}B`;
  if (v >= 1e6) return `$${(v / 1e6).toFixed(1)}M`;
  return `$${(v / 1e3).toFixed(0)}K`;
}

export default function AssetMarkers({ assets }) {
  if (!assets || assets.length === 0) return null;

  return assets.map((asset) => (
    <CircleMarker
      key={asset.assetId}
      center={[asset.lat, asset.lng]}
      radius={8}
      pathOptions={{
        fillColor: '#0D1F6E',
        color: '#FFFFFF',
        weight: 2,
        fillOpacity: 0.85
      }}
      eventHandlers={{
        mouseover: (e) => {
          e.target.setRadius(11);
          e.target.setStyle({ fillColor: '#00A3E0' });
        },
        mouseout: (e) => {
          e.target.setRadius(8);
          e.target.setStyle({ fillColor: '#0D1F6E' });
        }
      }}
    >
      <Popup className="zone-popup">
        <div>
          <div className="popup-title" style={{ fontFamily: 'var(--font-mono)' }}>{asset.assetId}</div>
          <div className="popup-row"><span>Type</span><span style={{ textTransform: 'capitalize' }}>{asset.type}</span></div>
          <div className="popup-row"><span>Policy ID</span><span style={{ fontFamily: 'var(--font-mono)' }}>{asset.policyId}</span></div>
          <div className="popup-row"><span>Insured Value</span><span>{formatCurrency(asset.insuredValue)}</span></div>
          <div className="popup-row"><span>Hazard Exposure</span><span>{asset.riskLevel !== undefined ? `${(asset.riskLevel * 100).toFixed(0)}%` : 'Low'}</span></div>
          <div className="popup-row"><span>PML Contribution</span><span>{formatCurrency(asset.insuredValue * (asset.riskLevel || 0.05))}</span></div>
          
          <div style={{ marginTop: '12px', textAlign: 'right' }}>
            <a href="/risk-engine" style={{ color: '#0D1F6E', fontSize: '13px', fontWeight: 600, textDecoration: 'none' }}>View in Risk Engine &rarr;</a>
          </div>
        </div>
      </Popup>
    </CircleMarker>
  ));
}
