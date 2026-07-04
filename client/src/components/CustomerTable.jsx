import React from 'react';

function StatusBadge({ status }) {
  const s = (status || '').toLowerCase();
  const cls = s === 'active' ? 'active' : s === 'inactive' ? 'inactive' : 'unknown';
  return <span className={`badge badge-${cls}`}>{status || 'N/A'}</span>;
}

export default function CustomerTable({ customers, loading, onEdit, onDelete }) {
  if (loading) {
    return <div className="table-empty">Loading customers…</div>;
  }
  if (!customers.length) {
    return <div className="table-empty">No customers found.</div>;
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Customer</th>
            <th>Contact</th>
            <th>Location</th>
            <th>Type</th>
            <th>Status</th>
            <th className="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((c) => (
            <tr key={c.id}>
              <td>
                <div className="cell-primary">
                  {[c.first_name, c.last_name].filter(Boolean).join(' ') || '—'}
                </div>
                <div className="cell-secondary">{c.customer_id || '—'}</div>
              </td>
              <td>
                <div className="cell-primary">{c.email || '—'}</div>
                <div className="cell-secondary">{c.mobile_num || '—'}</div>
              </td>
              <td>
                <div className="cell-primary">{c.city || '—'}</div>
                <div className="cell-secondary">{c.country || '—'}</div>
              </td>
              <td>{c.customer_type || '—'}</td>
              <td>
                <StatusBadge status={c.status} />
              </td>
              <td className="col-actions">
                <button className="btn btn-sm btn-ghost" onClick={() => onEdit(c)}>
                  Edit
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => onDelete(c)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
