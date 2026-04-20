export default function StatusBadge({ status }) {
  const map = {
    critical: 'badge-critical',
    high: 'badge-high',
    medium: 'badge-medium',
    low: 'badge-low',
    new: 'badge-critical',
    acknowledged: 'badge-medium',
    'action taken': 'badge-low',
    dismissed: 'badge-low',
  };
  return <span className={`badge ${map[status?.toLowerCase()] || 'badge-medium'}`}>{status}</span>;
}
