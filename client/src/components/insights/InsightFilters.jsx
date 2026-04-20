export default function InsightFilters({ filters, onChange }) {
  return (
    <div className="insight-filters">
      <select className="form-select" style={{ width: 'auto' }} value={filters.hazardType} onChange={(e) => onChange({ ...filters, hazardType: e.target.value })}>
        <option value="all">All Hazards</option>
        <option value="cyclone">Cyclone</option>
        <option value="flood">Flood</option>
        <option value="earthquake">Earthquake</option>
      </select>
      <select className="form-select" style={{ width: 'auto' }} value={filters.urgency} onChange={(e) => onChange({ ...filters, urgency: e.target.value })}>
        <option value="all">All Urgencies</option>
        <option value="critical">Critical</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>
      <select className="form-select" style={{ width: 'auto' }} value={filters.status} onChange={(e) => onChange({ ...filters, status: e.target.value })}>
        <option value="all">All Statuses</option>
        <option value="new">New</option>
        <option value="acknowledged">Acknowledged</option>
        <option value="action_taken">Action Taken</option>
        <option value="dismissed">Dismissed</option>
      </select>
    </div>
  );
}
