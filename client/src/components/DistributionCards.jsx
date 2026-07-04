import React from 'react';

function BarList({ title, items, labelKey }) {
  const max = Math.max(1, ...items.map((i) => i.count));
  return (
    <div className="dist-card">
      <h3>{title}</h3>
      {items.length === 0 && <p className="muted">No data yet.</p>}
      <ul className="bar-list">
        {items.map((item) => (
          <li key={item[labelKey]}>
            <span className="bar-label">{item[labelKey]}</span>
            <span className="bar-track">
              <span
                className="bar-fill"
                style={{ width: `${(item.count / max) * 100}%` }}
              />
            </span>
            <span className="bar-count">{item.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function DistributionCards({ stats }) {
  return (
    <div className="dist-grid">
      <BarList
        title="By Customer Type"
        items={stats?.by_type || []}
        labelKey="customer_type"
      />
      <BarList
        title="Top Cities"
        items={stats?.by_city || []}
        labelKey="city"
      />
    </div>
  );
}
