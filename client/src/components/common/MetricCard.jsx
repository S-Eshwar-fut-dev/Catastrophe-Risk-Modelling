import { useState, useEffect } from 'react';

function formatValue(value, format) {
  if (value === null || value === undefined) return '--';
  switch (format) {
    case 'currency':
      if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
      if (value >= 1e6) return `$${(value / 1e6).toFixed(1)}M`;
      if (value >= 1e3) return `$${(value / 1e3).toFixed(0)}K`;
      return `$${value.toLocaleString()}`;
    case 'percent':
      return `${typeof value === 'number' ? value.toFixed(1) : value}%`;
    case 'score':
      return `${Math.round(value)}/100`;
    case 'count':
      return value.toLocaleString();
    default:
      return String(value);
  }
}

export default function MetricCard({ title, value, format, icon: Icon, subtitle, change, changeDirection, colorClass, loading, lastUpdated }) {
  if (loading) {
    return (
      <div className="glass-card metric-card">
        <div className="metric-card-header">
          <div className="skeleton" style={{ width: 36, height: 36, borderRadius: 6 }} />
        </div>
        <div className="skeleton skeleton-text" style={{ width: '70%' }} />
        <div className="skeleton skeleton-value" />
        <div className="skeleton skeleton-bar" />
      </div>
    );
  }

  return (
    <div className="glass-card metric-card fade-in">
      <div className="metric-card-header">
        {Icon && (
          <div className="metric-icon">
            <Icon size={18} />
          </div>
        )}
        {change !== undefined && (
          <span className={`metric-change ${changeDirection === 'up' ? 'up' : 'down'}`}>
            {changeDirection === 'up' ? '↑' : '↓'} {Math.abs(change).toFixed(1)}%
          </span>
        )}
      </div>
      <div className="metric-card-title">{title}</div>
      <div className={`metric-card-value ${colorClass || ''}`}>
        {formatValue(value, format)}
      </div>
      {subtitle && <div className="metric-card-sub">{subtitle}</div>}
      <div className="metric-card-footer">
        <span>Agent sourced</span>
        {lastUpdated && <span>{new Date(lastUpdated).toLocaleTimeString()}</span>}
      </div>
    </div>
  );
}
