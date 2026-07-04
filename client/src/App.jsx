import React, { useCallback, useEffect, useState } from 'react';
import { api } from './api/client.js';
import StatsCards from './components/StatsCards.jsx';
import DistributionCards from './components/DistributionCards.jsx';
import CustomerTable from './components/CustomerTable.jsx';
import CustomerForm from './components/CustomerForm.jsx';

export default function App() {
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const [customers, setCustomers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [listLoading, setListLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(1);

  // Modal state
  const [editing, setEditing] = useState(null); // customer object or {}
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      setStats(await api.getStats());
    } catch (err) {
      setError(err.message);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const loadCustomers = useCallback(async () => {
    setListLoading(true);
    try {
      const res = await api.listCustomers({
        search,
        status: statusFilter,
        customer_type: typeFilter,
        page,
        limit: 10,
      });
      setCustomers(res.data);
      setPagination(res.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setListLoading(false);
    }
  }, [search, statusFilter, typeFilter, page]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  // Debounce list reloads so typing in search doesn't spam the API.
  useEffect(() => {
    const t = setTimeout(loadCustomers, 300);
    return () => clearTimeout(t);
  }, [loadCustomers]);

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (customer) => {
    setEditing(customer);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  const handleSubmit = async (form) => {
    setSaving(true);
    try {
      if (editing?.id) {
        await api.updateCustomer(editing.id, form);
      } else {
        await api.createCustomer(form);
      }
      closeForm();
      await Promise.all([loadCustomers(), loadStats()]);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (customer) => {
    const name =
      [customer.first_name, customer.last_name].filter(Boolean).join(' ') ||
      customer.customer_id ||
      `#${customer.id}`;
    if (!window.confirm(`Delete customer "${name}"? This can't be undone here.`)) {
      return;
    }
    try {
      await api.deleteCustomer(customer.id);
      await Promise.all([loadCustomers(), loadStats()]);
    } catch (err) {
      setError(err.message);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('');
    setTypeFilter('');
    setPage(1);
  };

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>Customer Dashboard</h1>
          <p className="subtitle">Manage your customers, contacts and locations</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          + New Customer
        </button>
      </header>

      {error && (
        <div className="alert" onClick={() => setError('')}>
          {error} <span className="alert-dismiss">(dismiss)</span>
        </div>
      )}

      <StatsCards stats={stats} loading={statsLoading} />
      <DistributionCards stats={stats} />

      <section className="panel">
        <div className="panel-header">
          <h2>Customers</h2>
          <span className="muted">{pagination.total} total</span>
        </div>

        <div className="toolbar">
          <input
            className="input search"
            type="search"
            placeholder="Search name, email, ID, mobile, city…"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
          />
          <select
            className="input"
            value={statusFilter}
            onChange={(e) => {
              setPage(1);
              setStatusFilter(e.target.value);
            }}
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <select
            className="input"
            value={typeFilter}
            onChange={(e) => {
              setPage(1);
              setTypeFilter(e.target.value);
            }}
          >
            <option value="">All types</option>
            <option value="Retail">Retail</option>
            <option value="Wholesale">Wholesale</option>
            <option value="Corporate">Corporate</option>
            <option value="Other">Other</option>
          </select>
          <button className="btn btn-ghost" onClick={resetFilters}>
            Reset
          </button>
        </div>

        <CustomerTable
          customers={customers}
          loading={listLoading}
          onEdit={openEdit}
          onDelete={handleDelete}
        />

        <div className="pagination">
          <button
            className="btn btn-ghost"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            ← Prev
          </button>
          <span className="page-info">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            className="btn btn-ghost"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next →
          </button>
        </div>
      </section>

      {showForm && (
        <CustomerForm
          customer={editing}
          onSubmit={handleSubmit}
          onClose={closeForm}
          saving={saving}
        />
      )}

      <footer className="app-footer">
        React · Node/Express · PostgreSQL
      </footer>
    </div>
  );
}
