import StatusBadge from '../common/StatusBadge';
import HazardIcon from '../common/HazardIcon';

export default function InsightCard({ insight, onAction }) {
  const timeAgo = (ts) => {
    const diff = Date.now() - new Date(ts).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <div className="glass-card insight-card fade-in">
      <div className={`insight-urgency-bar ${insight.urgency}`} />
      <div className="insight-content">
        <div className="insight-header">
          <div className="insight-meta">
            <HazardIcon type={insight.hazardType} size={14} />
            <span style={{ color: '#0033A0', fontWeight: 600, fontFamily: 'var(--font-mono)', fontSize: 13 }}>{insight.policyId}</span>
            <span style={{ color: '#CBD5E0' }}>·</span>
            <span style={{ color: '#718096' }}>{insight.region}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <StatusBadge status={insight.urgency} />
            <span style={{ fontSize: 12, color: '#718096' }}>{timeAgo(insight.timestamp)}</span>
          </div>
        </div>
        <div className="insight-reason">{insight.reason}</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#1A202C' }}>
            Premium Adjustment: <span style={{ color: insight.premiumAdjustment > 0 ? '#C53030' : '#276749' }}>
              {insight.premiumAdjustment > 0 ? '+' : ''}{insight.premiumAdjustment}%
            </span>
          </div>
          <div className="insight-actions">
            <button className="btn btn-sm btn-secondary" onClick={() => onAction(insight.id, 'acknowledged')}>Acknowledge</button>
            <button className="btn btn-sm btn-primary" onClick={() => onAction(insight.id, 'action_taken')}>Action Taken</button>
            <button className="btn btn-sm btn-danger" onClick={() => onAction(insight.id, 'dismissed')}>Dismiss</button>
          </div>
        </div>
      </div>
    </div>
  );
}
