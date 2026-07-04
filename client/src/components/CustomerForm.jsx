import React, { useState } from 'react';

// Fields grouped for a tidy form layout. `name` matches the DB column.
const FIELD_GROUPS = [
  {
    title: 'Identity',
    fields: [
      { name: 'customer_id', label: 'Customer ID' },
      { name: 'first_name', label: 'First Name' },
      { name: 'last_name', label: 'Last Name' },
      {
        name: 'customer_type',
        label: 'Customer Type',
        type: 'select',
        options: ['Retail', 'Wholesale', 'Corporate', 'Other'],
      },
      { name: 'sub_customer_type', label: 'Sub Customer Type' },
      {
        name: 'status',
        label: 'Status',
        type: 'select',
        options: ['active', 'inactive'],
      },
      { name: 'qualiity', label: 'Quality' },
    ],
  },
  {
    title: 'Contact',
    fields: [
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'mobile_num', label: 'Mobile Number' },
      { name: 'alt_mobile', label: 'Alternate Mobile' },
      { name: 'landline', label: 'Landline' },
    ],
  },
  {
    title: 'Address',
    fields: [
      { name: 'adddress', label: 'Address' },
      { name: 'street', label: 'Street' },
      { name: 'city', label: 'City' },
      { name: 'country', label: 'Country' },
      { name: 'previous_zone', label: 'Previous Zone' },
      { name: 'current_zone', label: 'Current Zone' },
      { name: 'sub_ward_id', label: 'Sub Ward ID', type: 'number' },
      { name: 'latitude', label: 'Latitude' },
      { name: 'longitude', label: 'Longitude' },
    ],
  },
  {
    title: 'Compliance & Banking',
    fields: [
      { name: 'customer_gst', label: 'GST Number' },
      { name: 'pan_no', label: 'PAN Number' },
      { name: 'adhar_number', label: 'Aadhaar Number' },
      { name: 'bank_account_number', label: 'Bank Account Number' },
    ],
  },
  {
    title: 'Notes',
    fields: [
      { name: 'remark', label: 'Remark', type: 'textarea' },
      { name: 'remarks', label: 'Remarks', type: 'textarea' },
      { name: 'updated_by', label: 'Updated By' },
    ],
  },
];

function buildInitialState(customer) {
  const state = {};
  for (const group of FIELD_GROUPS) {
    for (const field of group.fields) {
      state[field.name] = customer?.[field.name] ?? '';
    }
  }
  return state;
}

export default function CustomerForm({ customer, onSubmit, onClose, saving }) {
  const [form, setForm] = useState(() => buildInitialState(customer));
  const [error, setError] = useState('');

  const isEdit = Boolean(customer?.id);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.first_name && !form.customer_id) {
      setError('Please provide at least a Customer ID or First Name.');
      return;
    }
    try {
      await onSubmit(form);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{isEdit ? 'Edit Customer' : 'New Customer'}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          {FIELD_GROUPS.map((group) => (
            <fieldset key={group.title} className="form-group">
              <legend>{group.title}</legend>
              <div className="form-grid">
                {group.fields.map((field) => (
                  <label key={field.name} className="form-field">
                    <span>{field.label}</span>
                    {field.type === 'textarea' ? (
                      <textarea
                        name={field.name}
                        value={form[field.name]}
                        onChange={handleChange}
                        rows={2}
                      />
                    ) : field.type === 'select' ? (
                      <select
                        name={field.name}
                        value={form[field.name]}
                        onChange={handleChange}
                      >
                        <option value="">—</option>
                        {field.options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type={field.type || 'text'}
                        name={field.name}
                        value={form[field.name]}
                        onChange={handleChange}
                      />
                    )}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}

          {error && <div className="form-error">{error}</div>}

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : isEdit ? 'Update Customer' : 'Create Customer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
