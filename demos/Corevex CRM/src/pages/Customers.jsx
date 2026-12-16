import React, { useState, useEffect } from 'react';
import {
  Building2,
  Plus,
  Search,
  Download,
  Eye,
  Edit2,
  Trash2,
  Phone,
  Mail,
  MapPin,
  TrendingUp,
  Receipt,
  FileSpreadsheet,
  Clock,
  PhoneCall
} from 'lucide-react';
import api from '../utils/api';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { exportToCsv } from '../utils/csvExporter';
import { formatCurrency, formatDate, formatDateTime } from '../utils/formatters';
import toast from 'react-hot-toast';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Add / Edit Modal
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    notes: ''
  });

  // Profile Detail Modal
  const [viewingCustomer, setViewingCustomer] = useState(null);
  const [activeProfileTab, setActiveProfileTab] = useState('deals'); // deals, invoices, quotes, calls, activity

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const data = await api.invoke('customers:getAll', { search });
      setCustomers(data || []);
    } catch (err) {
      toast.error('Failed to load customers: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, [search]);

  const handleOpenCreate = () => {
    setEditingCustomer(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      company: '',
      address: '',
      city: '',
      state: '',
      zip: '',
      notes: ''
    });
    setIsFormOpen(true);
  };

  const handleOpenEdit = (c) => {
    setEditingCustomer(c);
    setFormData({
      name: c.name || '',
      email: c.email || '',
      phone: c.phone || '',
      company: c.company || '',
      address: c.address || '',
      city: c.city || '',
      state: c.state || '',
      zip: c.zip || '',
      notes: c.notes || ''
    });
    setIsFormOpen(true);
  };

  const handleViewProfile = async (c) => {
    try {
      const fullProfile = await api.invoke('customers:getById', c.id);
      setViewingCustomer(fullProfile);
      setActiveProfileTab('deals');
    } catch (err) {
      toast.error('Failed to load customer profile: ' + err.message);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error('Customer Name is required');
      return;
    }

    try {
      if (editingCustomer) {
        await api.invoke('customers:update', editingCustomer.id, formData);
        toast.success(`Customer "${formData.name}" updated`);
      } else {
        await api.invoke('customers:create', formData);
        toast.success(`Customer "${formData.name}" created`);
      }
      setIsFormOpen(false);
      loadCustomers();
      window.dispatchEvent(new CustomEvent('crm:data-changed'));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete customer "${name}"? Linked records will be retained.`)) return;
    try {
      await api.invoke('customers:delete', id);
      toast.success('Customer deleted');
      loadCustomers();
      window.dispatchEvent(new CustomEvent('crm:data-changed'));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleExportCsv = () => {
    const data = customers.map(c => ({
      ID: c.id,
      Name: c.name,
      Company: c.company,
      Email: c.email,
      Phone: c.phone,
      Address: c.address,
      City: c.city,
      State: c.state,
      Zip: c.zip,
      Notes: c.notes,
      CreatedAt: c.created_at
    }));
    exportToCsv(data, `customers-${new Date().toISOString().split('T')[0]}.csv`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.625rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
            Customer Directory
          </h1>
          <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
            Manage client profiles, linked deals, quotations, invoices, and interaction logs.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={handleExportCsv} className="btn btn-secondary btn-sm">
            <Download size={15} />
            <span>Export CSV</span>
          </button>
          <button onClick={handleOpenCreate} className="btn btn-primary btn-sm">
            <Plus size={15} />
            <span>Add Customer</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="card" style={{ padding: '12px 18px', display: 'flex', alignItems: 'center' }}>
        <div style={{ position: 'relative', width: 340 }}>
          <Search size={15} color="#94a3b8" style={{ position: 'absolute', left: 10, top: 10 }} />
          <input
            type="text"
            className="form-control"
            placeholder="Search customers by name, company, city, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: 32, height: 36 }}
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase' }}>
              <th style={{ padding: '12px 18px' }}>Customer / Company</th>
              <th style={{ padding: '12px 18px' }}>Email</th>
              <th style={{ padding: '12px 18px' }}>Phone</th>
              <th style={{ padding: '12px 18px' }}>Location</th>
              <th style={{ padding: '12px 18px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: '36px', textAlign: 'center', color: '#94a3b8' }}>
                  No customer records found.
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px 18px' }}>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>{c.name}</div>
                    {c.company && <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{c.company}</div>}
                  </td>
                  <td style={{ padding: '12px 18px', color: '#475569' }}>{c.email || '-'}</td>
                  <td style={{ padding: '12px 18px', color: '#475569' }}>{c.phone || '-'}</td>
                  <td style={{ padding: '12px 18px', color: '#64748b', fontSize: '0.8125rem' }}>
                    {[c.city, c.state].filter(Boolean).join(', ') || '-'}
                  </td>
                  <td style={{ padding: '12px 18px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      <button
                        onClick={() => handleViewProfile(c)}
                        className="btn btn-secondary btn-sm"
                        title="View Full Profile & Linked History"
                      >
                        <Eye size={13} color="#4f46e5" />
                        <span>Profile</span>
                      </button>
                      <button
                        onClick={() => handleOpenEdit(c)}
                        className="btn btn-secondary btn-sm"
                        title="Edit Customer"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        onClick={() => handleDelete(c.id, c.name)}
                        className="btn btn-danger btn-sm"
                        title="Delete"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Customer Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingCustomer ? `Edit Customer: ${editingCustomer.name}` : 'Create Customer'}
        maxWidth="640px"
      >
        <form onSubmit={handleFormSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name / Primary Contact <span className="required">*</span></label>
            <input
              className="form-control"
              required
              placeholder="e.g. Acme Corp or Marcus Taylor"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Company Name</label>
              <input
                className="form-control"
                placeholder="Acme Global Solutions"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                className="form-control"
                type="email"
                placeholder="contact@acme.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                className="form-control"
                placeholder="+1 (555) 987-6543"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Street Address</label>
              <input
                className="form-control"
                placeholder="100 Enterprise Blvd"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">City</label>
              <input
                className="form-control"
                placeholder="Austin"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">State</label>
              <input
                className="form-control"
                placeholder="TX"
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Zip Code</label>
              <input
                className="form-control"
                placeholder="78701"
                value={formData.zip}
                onChange={(e) => setFormData({ ...formData, zip: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Account Notes</label>
            <textarea
              className="form-control"
              rows={3}
              placeholder="Important customer notes, billing preferences..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <button type="button" onClick={() => setIsFormOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingCustomer ? 'Update Customer' : 'Save Customer'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Customer Detail Profile Modal */}
      {viewingCustomer && (
        <Modal
          isOpen={Boolean(viewingCustomer)}
          onClose={() => setViewingCustomer(null)}
          title={`Customer Profile: ${viewingCustomer.name}`}
          maxWidth="820px"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {/* Contact Overview Card */}
            <div
              style={{
                backgroundColor: '#f8fafc',
                borderRadius: 10,
                border: '1px solid #e2e8f0',
                padding: '16px 20px',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 12
              }}
            >
              <div>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Company</div>
                <div style={{ fontWeight: 600, color: '#0f172a' }}>{viewingCustomer.company || 'Individual Account'}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Email</div>
                <div style={{ fontWeight: 600, color: '#0f172a' }}>{viewingCustomer.email || '-'}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Phone</div>
                <div style={{ fontWeight: 600, color: '#0f172a' }}>{viewingCustomer.phone || '-'}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Address</div>
                <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.8125rem' }}>
                  {[viewingCustomer.address, viewingCustomer.city, viewingCustomer.state, viewingCustomer.zip].filter(Boolean).join(', ') || '-'}
                </div>
              </div>
            </div>

            {/* Profile Tabs */}
            <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid #e2e8f0', paddingBottom: 6 }}>
              {[
                { id: 'deals', label: `Deals (${viewingCustomer.deals?.length || 0})`, icon: TrendingUp },
                { id: 'invoices', label: `Invoices (${viewingCustomer.invoices?.length || 0})`, icon: Receipt },
                { id: 'quotes', label: `Quotations (${viewingCustomer.quotations?.length || 0})`, icon: FileSpreadsheet },
                { id: 'calls', label: `Call Logs (${viewingCustomer.callLogs?.length || 0})`, icon: PhoneCall },
                { id: 'activity', label: `Audit Log (${viewingCustomer.activities?.length || 0})`, icon: Clock },
              ].map(tab => {
                const Icon = tab.icon;
                const isActive = activeProfileTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveProfileTab(tab.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '6px 12px',
                      borderRadius: 6,
                      border: 'none',
                      backgroundColor: isActive ? '#eef2ff' : 'transparent',
                      color: isActive ? '#4f46e5' : '#64748b',
                      fontWeight: isActive ? 700 : 500,
                      cursor: 'pointer',
                      fontSize: '0.8125rem'
                    }}
                  >
                    <Icon size={14} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab Contents */}
            <div style={{ minHeight: '180px', maxHeight: '320px', overflowY: 'auto' }}>
              {activeProfileTab === 'deals' && (
                viewingCustomer.deals?.length === 0 ? (
                  <div style={{ padding: 24, textAlign: 'center', color: '#94a3b8' }}>No linked deals found.</div>
                ) : (
                  <table style={{ width: '100%', fontSize: '0.8125rem' }}>
                    <thead>
                      <tr style={{ color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>
                        <th style={{ padding: '6px 8px' }}>Title</th>
                        <th style={{ padding: '6px 8px' }}>Value</th>
                        <th style={{ padding: '6px 8px' }}>Stage</th>
                        <th style={{ padding: '6px 8px' }}>Expected Close</th>
                      </tr>
                    </thead>
                    <tbody>
                      {viewingCustomer.deals.map(d => (
                        <tr key={d.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '8px', fontWeight: 600 }}>{d.title}</td>
                          <td style={{ padding: '8px' }}>${d.value}</td>
                          <td style={{ padding: '8px' }}><StatusBadge status={d.stage} /></td>
                          <td style={{ padding: '8px', color: '#64748b' }}>{formatDate(d.expected_close_date)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )
              )}

              {activeProfileTab === 'invoices' && (
                viewingCustomer.invoices?.length === 0 ? (
                  <div style={{ padding: 24, textAlign: 'center', color: '#94a3b8' }}>No linked invoices found.</div>
                ) : (
                  <table style={{ width: '100%', fontSize: '0.8125rem' }}>
                    <thead>
                      <tr style={{ color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>
                        <th style={{ padding: '6px 8px' }}>Invoice #</th>
                        <th style={{ padding: '6px 8px' }}>Date</th>
                        <th style={{ padding: '6px 8px' }}>Total</th>
                        <th style={{ padding: '6px 8px' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {viewingCustomer.invoices.map(inv => (
                        <tr key={inv.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '8px', fontWeight: 600 }}>{inv.invoice_number}</td>
                          <td style={{ padding: '8px', color: '#64748b' }}>{formatDate(inv.date)}</td>
                          <td style={{ padding: '8px', fontWeight: 700 }}>${inv.total}</td>
                          <td style={{ padding: '8px' }}><StatusBadge status={inv.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )
              )}

              {activeProfileTab === 'quotes' && (
                viewingCustomer.quotations?.length === 0 ? (
                  <div style={{ padding: 24, textAlign: 'center', color: '#94a3b8' }}>No quotations found.</div>
                ) : (
                  <table style={{ width: '100%', fontSize: '0.8125rem' }}>
                    <thead>
                      <tr style={{ color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>
                        <th style={{ padding: '6px 8px' }}>Quotation #</th>
                        <th style={{ padding: '6px 8px' }}>Date</th>
                        <th style={{ padding: '6px 8px' }}>Total</th>
                        <th style={{ padding: '6px 8px' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {viewingCustomer.quotations.map(q => (
                        <tr key={q.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '8px', fontWeight: 600 }}>{q.quotation_number}</td>
                          <td style={{ padding: '8px', color: '#64748b' }}>{formatDate(q.date)}</td>
                          <td style={{ padding: '8px', fontWeight: 700 }}>${q.total}</td>
                          <td style={{ padding: '8px' }}><StatusBadge status={q.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )
              )}

              {activeProfileTab === 'calls' && (
                viewingCustomer.callLogs?.length === 0 ? (
                  <div style={{ padding: 24, textAlign: 'center', color: '#94a3b8' }}>No call logs recorded.</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {viewingCustomer.callLogs.map(call => (
                      <div key={call.id} style={{ padding: '10px 12px', backgroundColor: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                          <strong>{call.contact_name} ({call.duration})</strong>
                          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{formatDateTime(call.created_at)}</span>
                        </div>
                        <div style={{ fontSize: '0.8125rem', color: '#4f46e5', fontWeight: 600 }}>Outcome: {call.outcome}</div>
                        {call.notes && <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: 4 }}>{call.notes}</div>}
                      </div>
                    ))}
                  </div>
                )
              )}

              {activeProfileTab === 'activity' && (
                viewingCustomer.activities?.length === 0 ? (
                  <div style={{ padding: 24, textAlign: 'center', color: '#94a3b8' }}>No customer activities logged.</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {viewingCustomer.activities.map(act => (
                      <div key={act.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 10px', fontSize: '0.8125rem', borderBottom: '1px solid #f1f5f9' }}>
                        <span>{act.description}</span>
                        <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>{formatDateTime(act.created_at)}</span>
                      </div>
                    ))}
                  </div>
                )
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #e2e8f0', paddingTop: 14 }}>
              <button onClick={() => setViewingCustomer(null)} className="btn btn-secondary">
                Close Profile
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
