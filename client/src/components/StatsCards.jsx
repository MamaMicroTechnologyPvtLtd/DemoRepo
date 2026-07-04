import React from 'react';

const CARDS = [
  { key: 'total', label: 'Total Customers', icon: '👥', accent: 'blue' },
  { key: 'active', label: 'Active', icon: '✅', accent: 'green' },
  { key: 'inactive', label: 'Inactive', icon: '⏸️', accent: 'amber' },
  { key: 'cities', label: 'Cities', icon: '🏙️', accent: 'purple' },
  { key: 'new_this_month', label: 'New This Month', icon: '✨', accent: 'pink' },
];

export default function StatsCards({ stats, loading }) {
  return (
    <div className="stats-grid">
      {CARDS.map((c) => (
        <div key={c.key} className={`stat-card accent-${c.accent}`}>
          <div className="stat-icon">{c.icon}</div>
          <div className="stat-body">
            <div className="stat-value">
              {loading ? '—' : (stats?.[c.key] ?? 0)}
            </div>
            <div className="stat-label">{c.label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
