import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Plus,
  Search,
  LayoutGrid,
  List,
  Edit2,
  Trash2,
  Calendar,
  DollarSign,
  PieChart,
  User
} from 'lucide-react';
import api from '../utils/api';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { formatCurrency, formatDate } from '../utils/formatters';
import toast from 'react-hot-toast';

const DEAL_STAGES = [
  { name: 'Prospect', prob: 0.10 },
  { name: 'Qualification', prob: 0.25 },
  { name: 'Proposal', prob: 0.50 },
  { name: 'Negotiation', prob: 0.75 },
  { name: 'Won', prob: 1.00 },
  { name: 'Lost', prob: 0.00 }
];

export default function Deals() {
  const [deals, setDeals] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' or 'table'
  const [search, setSearch] = useState('');
  const [selectedStage, setSelectedStage] = useState('All');
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [currency, setCurrency] = useState('USD');

  // Add / Edit Modal
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingDeal, setEditingDeal] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    customer_id: '',
    value: '',
    stage: 'Prospect',
    expected_close_date: '',
    notes: ''
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [dealsData, custData, settings] = await Promise.all([
        api.invoke('deals:getAll', {
          stage: selectedStage,
          customer_id: selectedCustomerId || undefined,
          search
        }),
        api.invoke('customers:getAll'),
        api.invoke('settings:getAll')
      ]);
      setDeals(dealsData || []);
      setCustomers(custData || []);
      setCurrency(settings?.currency || 'USD');
    } catch (err) {
      toast.error('Failed to load deals: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedStage, selectedCustomerId, search]);

  // Compute total pipeline value & weighted revenue forecast
  const totalPipelineValue = deals
    .filter(d => d.stage !== 'Lost')
    .reduce((sum, d) => sum + (parseFloat(d.value) || 0), 0);

  const weightedForecastValue = deals.reduce((sum, d) => {
    const stageObj = DEAL_STAGES.find(s => s.name === d.stage) || { prob: 0 };
    return sum + ((parseFloat(d.value) || 0) * stageObj.prob);
  }, 0);

  const handleOpenCreate = () => {
    setEditingDeal(null);
    setFormData({
      title: '',
      customer_id: customers[0]?.id || '',
      value: '',
      stage: 'Prospect',
      expected_close_date: '',
      notes: ''
    });
    setIsFormOpen(true);
  };

  const handleOpenEdit = (deal) => {
    setEditingDeal(deal);
    setFormData({
      title: deal.title || '',
      customer_id: deal.customer_id || '',
      value: deal.value || '',
      stage: deal.stage || 'Prospect',
      expected_close_date: deal.expected_close_date || '',
      notes: deal.notes || ''
    });
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast.error('Deal Title is required');
      return;
    }

    try {
      const payload = {
        ...formData,
        value: parseFloat(formData.value) || 0,
        customer_id: formData.customer_id ? parseInt(formData.customer_id, 10) : null
      };

      if (editingDeal) {
        await api.invoke('deals:update', editingDeal.id, payload);
        toast.success(`Deal "${formData.title}" updated`);
      } else {
        await api.invoke('deals:create', payload);
        toast.success(`Deal "${formData.title}" created`);
      }
      setIsFormOpen(false);
      loadData();
      window.dispatchEvent(new CustomEvent('crm:data-changed'));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete deal "${title}"?`)) return;
    try {
      await api.invoke('deals:delete', id);
      toast.success('Deal deleted');
      loadData();
      window.dispatchEvent(new CustomEvent('crm:data-changed'));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleStageChange = async (deal, newStage) => {
    try {
      await api.invoke('deals:update', deal.id, { ...deal, stage: newStage });
      toast.success(`Moved to ${newStage}`);
      loadData();
      window.dispatchEvent(new CustomEvent('crm:data-changed'));
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.625rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
            Deals Pipeline & Forecast
          </h1>
          <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
            6-stage sales deals with weighted probability revenue forecasting.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={handleOpenCreate} className="btn btn-primary btn-sm">
            <Plus size={15} />
            <span>New Deal</span>
          </button>
        </div>
      </div>

      {/* Forecast Overview Banner */}
      <div
        className="card"
        style={{
          padding: '18px 24px',
          background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 20,
          borderLeft: '4px solid #4f46e5'
        }}
      >
        <div>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>
            Total Pipeline Value
          </span>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a' }}>
            {formatCurrency(totalPipelineValue, currency)}
          </div>
          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
            Across {deals.filter(d => d.stage !== 'Lost').length} active deals
          </span>
        </div>

        <div>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#4f46e5', textTransform: 'uppercase' }}>
            Weighted Revenue Forecast
          </span>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#4f46e5' }}>
            {formatCurrency(weightedForecastValue, currency)}
          </div>
          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
            Stage probability adjusted (10% to 100%)
          </span>
        </div>

        <div>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#10b981', textTransform: 'uppercase' }}>
            Won Revenue
          </span>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#10b981' }}>
            {formatCurrency(
              deals.filter(d => d.stage === 'Won').reduce((s, d) => s + (parseFloat(d.value) || 0), 0),
              currency
            )}
          </div>
          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
            {deals.filter(d => d.stage === 'Won').length} closed won deals
          </span>
        </div>
      </div>

      {/* Filters & View Toggle */}
      <div
        className="card"
        style={{
          padding: '12px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 260 }}>
          <div style={{ position: 'relative', flex: 1, maxWidth: 300 }}>
            <Search size={15} color="#94a3b8" style={{ position: 'absolute', left: 10, top: 10 }} />
            <input
              type="text"
              className="form-control"
              placeholder="Search deals by title, notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: 32, height: 36 }}
            />
          </div>

          <select
            className="form-control"
            value={selectedStage}
            onChange={(e) => setSelectedStage(e.target.value)}
            style={{ width: 150, height: 36 }}
          >
            <option value="All">All Stages</option>
            {DEAL_STAGES.map(s => <option key={s.name} value={s.name}>{s.name} ({s.prob * 100}%)</option>)}
          </select>

          <select
            className="form-control"
            value={selectedCustomerId}
            onChange={(e) => setSelectedCustomerId(e.target.value)}
            style={{ width: 170, height: 36 }}
          >
            <option value="">All Customers</option>
            {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        {/* View Mode Toggle */}
        <div style={{ display: 'flex', backgroundColor: '#f1f5f9', borderRadius: 8, padding: 2 }}>
          <button
            onClick={() => setViewMode('kanban')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              borderRadius: 6,
              border: 'none',
              cursor: 'pointer',
              fontSize: '0.8125rem',
              fontWeight: viewMode === 'kanban' ? 600 : 500,
              backgroundColor: viewMode === 'kanban' ? '#ffffff' : 'transparent',
              color: viewMode === 'kanban' ? '#0f172a' : '#64748b',
              boxShadow: viewMode === 'kanban' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            <LayoutGrid size={15} />
            <span>Kanban</span>
          </button>
          <button
            onClick={() => setViewMode('table')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              borderRadius: 6,
              border: 'none',
              cursor: 'pointer',
              fontSize: '0.8125rem',
              fontWeight: viewMode === 'table' ? 600 : 500,
              backgroundColor: viewMode === 'table' ? '#ffffff' : 'transparent',
              color: viewMode === 'table' ? '#0f172a' : '#64748b',
              boxShadow: viewMode === 'table' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            <List size={15} />
            <span>Table</span>
          </button>
        </div>
      </div>

      {/* Main Content: 6-stage Kanban or Table */}
      {viewMode === 'kanban' ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(6, minmax(250px, 1fr))',
            gap: 14,
            overflowX: 'auto',
            paddingBottom: 16
          }}
        >
          {DEAL_STAGES.map((stageObj) => {
            const stageDeals = deals.filter(d => d.stage === stageObj.name);
            const stageTotal = stageDeals.reduce((sum, d) => sum + (parseFloat(d.value) || 0), 0);
            return (
              <div
                key={stageObj.name}
                style={{
                  backgroundColor: '#f8fafc',
                  borderRadius: 12,
                  border: '1px solid #e2e8f0',
                  padding: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  maxHeight: 'calc(100vh - 330px)',
                  minHeight: '380px'
                }}
              >
                {/* Stage Header */}
                <div
                  style={{
                    paddingBottom: 10,
                    marginBottom: 10,
                    borderBottom: '1px solid #e2e8f0'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#1e293b' }}>
                      {stageObj.name}
                    </span>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        backgroundColor: '#e0e7ff',
                        color: '#3730a3',
                        padding: '1px 6px',
                        borderRadius: 8
                      }}
                    >
                      {stageObj.prob * 100}%
                    </span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 2 }}>
                    {stageDeals.length} deals • {formatCurrency(stageTotal, currency)}
                  </div>
                </div>

                {/* Deal Cards */}
                <div style={{ overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {stageDeals.length === 0 ? (
                    <div style={{ padding: '24px 8px', textAlign: 'center', color: '#94a3b8', fontSize: '0.75rem' }}>
                      No deals in {stageObj.name}
                    </div>
                  ) : (
                    stageDeals.map((deal) => (
                      <div
                        key={deal.id}
                        className="card"
                        style={{
                          padding: '14px',
                          backgroundColor: '#ffffff',
                          borderRadius: 10,
                          border: '1px solid #e2e8f0',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 6
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div style={{ fontWeight: 700, fontSize: '0.875rem', color: '#0f172a' }}>
                            {deal.title}
                          </div>
                          <div style={{ display: 'flex', gap: 4 }}>
                            <button
                              onClick={() => handleOpenEdit(deal)}
                              title="Edit Deal"
                              style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 2 }}
                            >
                              <Edit2 size={13} color="#64748b" />
                            </button>
                            <button
                              onClick={() => handleDelete(deal.id, deal.title)}
                              title="Delete Deal"
                              style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 2 }}
                            >
                              <Trash2 size={13} color="#ef4444" />
                            </button>
                          </div>
                        </div>

                        {deal.customer_name && (
                          <div style={{ fontSize: '0.75rem', color: '#4f46e5', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>
                            <User size={12} />
                            <span>{deal.customer_name}</span>
                          </div>
                        )}

                        <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', marginTop: 2 }}>
                          {formatCurrency(deal.value, currency)}
                        </div>

                        {deal.expected_close_date && (
                          <div style={{ fontSize: '0.7rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Calendar size={12} />
                            <span>Close: {formatDate(deal.expected_close_date)}</span>
                          </div>
                        )}

                        {/* Move stage dropdown */}
                        <div style={{ marginTop: 6, paddingTop: 6, borderTop: '1px solid #f1f5f9' }}>
                          <select
                            value={deal.stage}
                            onChange={(e) => handleStageChange(deal, e.target.value)}
                            style={{
                              width: '100%',
                              fontSize: '0.75rem',
                              padding: '4px 6px',
                              borderRadius: 4,
                              border: '1px solid #cbd5e1',
                              background: '#f8fafc',
                              color: '#334155'
                            }}
                          >
                            {DEAL_STAGES.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
                          </select>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="card" style={{ overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px 18px' }}>Deal Title</th>
                <th style={{ padding: '12px 18px' }}>Customer</th>
                <th style={{ padding: '12px 18px' }}>Value</th>
                <th style={{ padding: '12px 18px' }}>Stage</th>
                <th style={{ padding: '12px 18px' }}>Weighted Value</th>
                <th style={{ padding: '12px 18px' }}>Expected Close</th>
                <th style={{ padding: '12px 18px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {deals.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '36px', textAlign: 'center', color: '#94a3b8' }}>
                    No deals found.
                  </td>
                </tr>
              ) : (
                deals.map((deal) => {
                  const stageObj = DEAL_STAGES.find(s => s.name === deal.stage) || { prob: 0 };
                  const weighted = (parseFloat(deal.value) || 0) * stageObj.prob;
                  return (
                    <tr key={deal.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '12px 18px', fontWeight: 600, color: '#0f172a' }}>{deal.title}</td>
                      <td style={{ padding: '12px 18px', color: '#475569' }}>{deal.customer_name || '-'}</td>
                      <td style={{ padding: '12px 18px', fontWeight: 700, color: '#0f172a' }}>
                        {formatCurrency(deal.value, currency)}
                      </td>
                      <td style={{ padding: '12px 18px' }}>
                        <StatusBadge status={deal.stage} />
                      </td>
                      <td style={{ padding: '12px 18px', color: '#4f46e5', fontWeight: 600 }}>
                        {formatCurrency(weighted, currency)}
                      </td>
                      <td style={{ padding: '12px 18px', color: '#64748b' }}>
                        {formatDate(deal.expected_close_date)}
                      </td>
                      <td style={{ padding: '12px 18px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: 6 }}>
                          <button
                            onClick={() => handleOpenEdit(deal)}
                            className="btn btn-secondary btn-sm"
                            title="Edit"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            onClick={() => handleDelete(deal.id, deal.title)}
                            className="btn btn-danger btn-sm"
                            title="Delete"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Deal Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingDeal ? `Edit Deal: ${editingDeal.title}` : 'Create New Deal'}
        maxWidth="600px"
      >
        <form onSubmit={handleFormSubmit}>
          <div className="form-group">
            <label className="form-label">Deal Title <span className="required">*</span></label>
            <input
              className="form-control"
              required
              placeholder="e.g. Enterprise Cloud Migration"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Customer Account</label>
              <select
                className="form-control"
                value={formData.customer_id}
                onChange={(e) => setFormData({ ...formData, customer_id: e.target.value })}
              >
                <option value="">Select Customer...</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>{c.name} {c.company ? `(${c.company})` : ''}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Deal Value ({currency})</label>
              <input
                type="number"
                step="0.01"
                className="form-control"
                placeholder="10000"
                value={formData.value}
                onChange={(e) => setFormData({ ...formData, value: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Pipeline Stage</label>
              <select
                className="form-control"
                value={formData.stage}
                onChange={(e) => setFormData({ ...formData, stage: e.target.value })}
              >
                {DEAL_STAGES.map(s => (
                  <option key={s.name} value={s.name}>{s.name} ({s.prob * 100}% probability)</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Expected Close Date</label>
              <input
                type="date"
                className="form-control"
                value={formData.expected_close_date}
                onChange={(e) => setFormData({ ...formData, expected_close_date: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Deal Notes & Scope</label>
            <textarea
              className="form-control"
              rows={3}
              placeholder="Deliverables, contract conditions, next milestones..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <button type="button" onClick={() => setIsFormOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingDeal ? 'Update Deal' : 'Create Deal'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
