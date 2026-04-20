export default function ZonePopup({ data }) {
  if (!data) return null;
  return (
    <div>
      <div className="popup-title">{data.name || data.region || 'Zone Info'}</div>
      {data.pml !== undefined && (
        <div className="popup-row">
          <span>PML</span>
          <span>${(data.pml / 1e6).toFixed(1)}M</span>
        </div>
      )}
      {data.assetCount !== undefined && (
        <div className="popup-row">
          <span>Insured Assets</span>
          <span>{data.assetCount}</span>
        </div>
      )}
      {data.dominantHazard && (
        <div className="popup-row">
          <span>Dominant Hazard</span>
          <span style={{ textTransform: 'capitalize' }}>{data.dominantHazard}</span>
        </div>
      )}
      {data.recommendation && (
        <div className="popup-row">
          <span>Action</span>
          <span>{data.recommendation}</span>
        </div>
      )}
    </div>
  );
}
