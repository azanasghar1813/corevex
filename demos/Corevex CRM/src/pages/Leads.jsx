import React, { useState, useEffect } from 'react';
import {
  Users,
  Plus,
  Search,
  Filter,
  Download,
  PhoneCall,
  UserCheck,
  Calendar,
  AlertTriangle,
  LayoutGrid,
  List,
  Edit2,
  Trash2,
  ArrowRight
} from 'lucide-react';
import api from '../utils/api';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { exportToCsv } from '../utils/csvExporter';
import { formatDate } from '../utils/formatters';
import toast from 'react-hot-toast';

const STAGES = ['New', 'Contacted', 'Qualified', 'Proposal', 'Negotiation', 'Won', 'Lost'];
const SOURCES = ['Website', 'Referral', 'LinkedIn', 'Cold Call', 'Event / Trade Show', 'Advertisement', 'Other'];

export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' or 'table'
  const [search, setSearch] = useState('');
  const [selectedStage, setSelectedStage] = useState('All');
  const [selectedSource, setSelectedSource] = useState('All');

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    status: 'New',
    source: 'Website',
    follow_up_date: '',
    notes: '',
  });

  // Call Log Modal
  const [isCallModalOpen, setIsCallModalOpen] = useState(false);
  const [callLead, setCallLead] = useState(null);
  const [callData, setCallData] = useState({
    contact_name: '',
    duration: '5 mins',
    outcome: 'Interested',
    notes: ''
  });

  const loadLeads = async () => {
    try {
      setLoading(true);
      const data = await api.invoke('leads:getAll', {
        status: selectedStage,
        source: selectedSource,
        search
      });
      setLeads(data || []);
    } catch (err) {
      toast.error('Failed to load leads: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeads();
  }, [selectedStage, selectedSource, search]);

  const handleOpenCreate = () => {
    setEditingLead(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      company: '',
      status: 'New',
      source: 'Website',
      follow_up_date: '',
      notes: '',
    });
    setIsFormOpen(true);
  };

  const handleOpenEdit = (lead) => {
    setEditingLead(lead);
    setFormData({
      name: lead.name || '',
      email: lead.email || '',
      phone: lead.phone || '',
      company: lead.company || '',
      status: lead.status || 'New',
      source: lead.source || 'Website',
      follow_up_date: lead.follow_up_date || '',
      notes: lead.notes || '',
    });
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error('Lead Name is required');
      return;
    }

    try {
      if (editingLead) {
        await api.invoke('leads:update', editingLead.id, formData);
        toast.success(`Lead "${formData.name}" updated`);
      } else {
        await api.invoke('leads:create', formData);
        toast.success(`Lead "${formData.name}" created`);
      }
      setIsFormOpen(false);
      loadLeads();
      window.dispatchEvent(new CustomEvent('crm:data-changed'));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete lead "${name}"?`)) return;
    try {
      await api.invoke('leads:delete', id);
      toast.success('Lead deleted');
      loadLeads();
      window.dispatchEvent(new CustomEvent('crm:data-changed'));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleStageChange = async (lead, newStage) => {
    try {
      await api.invoke('leads:update', lead.id, { ...lead, status: newStage });
      toast.success(`Lead moved to ${newStage}`);
      loadLeads();
      window.dispatchEvent(new CustomEvent('crm:data-changed'));
    } catch (err) {
      toast.error(err.message);
    }
  };

  // One-click convert to customer
  const handleConvertToCustomer = async (lead) => {
    if (!window.confirm(`Convert lead "${lead.name}" to Customer? This will create a customer account and mark lead as Won.`)) return;
    try {
      const res = await api.invoke('leads:convert', lead.id);
      toast.success(`Successfully converted to Customer #${res.customerId}!`);
      loadLeads();
      window.dispatchEvent(new CustomEvent('crm:data-changed'));
    } catch (err) {
      toast.error('Conversion failed: ' + err.message);
    }
  };

  // Open Log Call
  const handleOpenCallLog = (lead) => {
    setCallLead(lead);
    setCallData({
      contact_name: lead.name,
      duration: '5 mins',
      outcome: 'Connected / Interested',
      notes: ''
    });
    setIsCallModalOpen(true);
  };

  const handleCallSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.invoke('callLogs:create', {
        contact_name: callData.contact_name,
        duration: callData.duration,
        outcome: callData.outcome,
        notes: callData.notes,
      });
      toast.success('Call log saved');
      setIsCallModalOpen(false);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];

  const handleExportCsv = () => {
    const exportData = leads.map(l => ({
      ID: l.id,
      Name: l.name,
      Email: l.email,
      Phone: l.phone,
      Company: l.company,
      Status: l.status,
      Source: l.source,
      FollowUpDate: l.follow_up_date,
      Notes: l.notes,
      CreatedAt: l.created_at
    }));
    exportToCsv(exportData, `leads-export-${todayStr}.csv`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.625rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
            Leads Pipeline
          </h1>
          <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
            Track prospects across 7 conversion stages with follow-up scheduling and customer conversion.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={handleExportCsv} className="btn btn-secondary btn-sm">
            <Download size={15} />
            <span>Export CSV</span>
          </button>
          <button onClick={handleOpenCreate} className="btn btn-primary btn-sm">
            <Plus size={15} />
            <span>Add Lead</span>
          </button>
        </div>
      </div>

      {/* Filter and View Toggle Bar */}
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
              placeholder="Search leads by name, email, company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: 32, height: 36 }}
            />
          </div>

          <select
            className="form-control"
            value={selectedStage}
            onChange={(e) => setSelectedStage(e.target.value)}
            style={{ width: 140, height: 36 }}
          >
            <option value="All">All Stages</option>
            {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>

          <select
            className="form-control"
            value={selectedSource}
            onChange={(e) => setSelectedSource(e.target.value)}
            style={{ width: 140, height: 36 }}
          >
            <option value="All">All Sources</option>
            {SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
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

      {/* Main Content: Kanban or Table */}
      {viewMode === 'kanban' ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, minmax(260px, 1fr))',
            gap: 14,
            overflowX: 'auto',
            paddingBottom: 16
          }}
        >
          {STAGES.map((stage) => {
            const stageLeads = leads.filter(l => l.status === stage);
            return (
              <div
                key={stage}
                style={{
                  backgroundColor: '#f8fafc',
                  borderRadius: 12,
                  border: '1px solid #e2e8f0',
                  padding: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  maxHeight: 'calc(100vh - 270px)',
                  minHeight: '400px'
                }}
              >
                {/* Column Header */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingBottom: 10,
                    marginBottom: 10,
                    borderBottom: '1px solid #e2e8f0'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#1e293b' }}>{stage}</span>
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        backgroundColor: '#e2e8f0',
                        color: '#475569',
                        padding: '1px 7px',
                        borderRadius: 10
                      }}
                    >
                      {stageLeads.length}
                    </span>
                  </div>
                </div>

                {/* Cards Container */}
                <div style={{ overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {stageLeads.length === 0 ? (
                    <div style={{ padding: '24px 8px', textAlign: 'center', color: '#94a3b8', fontSize: '0.75rem' }}>
                      No leads in {stage}
                    </div>
                  ) : (
                    stageLeads.map((lead) => {
                      const isOverdue = lead.follow_up_date && lead.follow_up_date < todayStr && lead.status !== 'Won' && lead.status !== 'Lost';
                      return (
                        <div
                          key={lead.id}
                          className="card"
                          style={{
                            padding: '14px',
                            backgroundColor: '#ffffff',
                            borderRadius: 10,
                            border: isOverdue ? '1px solid #fca5a5' : '1px solid #e2e8f0',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 8
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                              <div style={{ fontWeight: 700, fontSize: '0.875rem', color: '#0f172a' }}>
                                {lead.name}
                              </div>
                              {lead.company && (
                                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                                  {lead.company}
                                </div>
                              )}
                            </div>
                            <div style={{ display: 'flex', gap: 4 }}>
                              <button
                                onClick={() => handleOpenCallLog(lead)}
                                title="Log Phone Call"
                                style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 2 }}
                              >
                                <PhoneCall size={14} color="#4f46e5" />
                              </button>
                              <button
                                onClick={() => handleOpenEdit(lead)}
                                title="Edit Lead"
                                style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 2 }}
                              >
                                <Edit2 size={14} color="#64748b" />
                              </button>
                            </div>
                          </div>

                          {/* Contact Info */}
                          <div style={{ fontSize: '0.75rem', color: '#475569' }}>
                            {lead.phone && <div>📞 {lead.phone}</div>}
                            {lead.email && <div>✉️ {lead.email}</div>}
                          </div>

                          {/* Follow-up flag */}
                          {lead.follow_up_date && (
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 4,
                                fontSize: '0.7rem',
                                padding: '3px 6px',
                                borderRadius: 4,
                                backgroundColor: isOverdue ? '#fee2e2' : '#f1f5f9',
                                color: isOverdue ? '#dc2626' : '#475569',
                                fontWeight: 600
                              }}
                            >
                              {isOverdue ? <AlertTriangle size={12} /> : <Calendar size={12} />}
                              <span>Follow-up: {formatDate(lead.follow_up_date)}</span>
                            </div>
                          )}

                          {/* Stage Dropdown & Convert Button */}
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginTop: 4, paddingTop: 6, borderTop: '1px solid #f1f5f9' }}>
                            <select
                              value={lead.status}
                              onChange={(e) => handleStageChange(lead, e.target.value)}
                              style={{
                                fontSize: '0.75rem',
                                padding: '3px 6px',
                                borderRadius: 4,
                                border: '1px solid #cbd5e1',
                                background: '#f8fafc',
                                color: '#334155',
                                maxWidth: '120px'
                              }}
                            >
                              {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>

                            {lead.status !== 'Won' && (
                              <button
                                onClick={() => handleConvertToCustomer(lead)}
                                title="Convert to Customer"
                                className="btn btn-secondary btn-sm"
                                style={{ padding: '3px 8px', fontSize: '0.7rem', color: '#059669', borderColor: '#a7f3d0' }}
                              >
                                <UserCheck size={12} />
                                <span>Convert</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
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
                <th style={{ padding: '12px 16px' }}>Name</th>
                <th style={{ padding: '12px 16px' }}>Company</th>
                <th style={{ padding: '12px 16px' }}>Contact</th>
                <th style={{ padding: '12px 16px' }}>Stage</th>
                <th style={{ padding: '12px 16px' }}>Source</th>
                <th style={{ padding: '12px 16px' }}>Follow-up</th>
                <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {leads.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '32px', textAlign: 'center', color: '#94a3b8' }}>
                    No leads found matching criteria.
                  </td>
                </tr>
              ) : (
                leads.map((lead) => {
                  const isOverdue = lead.follow_up_date && lead.follow_up_date < todayStr && lead.status !== 'Won' && lead.status !== 'Lost';
                  return (
                    <tr key={lead.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '12px 16px', fontWeight: 600, color: '#0f172a' }}>{lead.name}</td>
                      <td style={{ padding: '12px 16px', color: '#475569' }}>{lead.company || '-'}</td>
                      <td style={{ padding: '12px 16px', color: '#475569', fontSize: '0.8125rem' }}>
                        <div>{lead.email}</div>
                        <div>{lead.phone}</div>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <StatusBadge status={lead.status} />
                      </td>
                      <td style={{ padding: '12px 16px', color: '#64748b' }}>{lead.source || '-'}</td>
                      <td style={{ padding: '12px 16px' }}>
                        {lead.follow_up_date ? (
                          <span style={{ color: isOverdue ? '#dc2626' : '#475569', fontWeight: isOverdue ? 700 : 500 }}>
                            {formatDate(lead.follow_up_date)}
                            {isOverdue && ' (Overdue!)'}
                          </span>
                        ) : '-'}
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: 6 }}>
                          <button
                            onClick={() => handleOpenCallLog(lead)}
                            className="btn btn-secondary btn-sm"
                            title="Log Call"
                          >
                            <PhoneCall size={13} color="#4f46e5" />
                          </button>
                          {lead.status !== 'Won' && (
                            <button
                              onClick={() => handleConvertToCustomer(lead)}
                              className="btn btn-secondary btn-sm"
                              title="Convert to Customer"
                              style={{ color: '#059669' }}
                            >
                              <UserCheck size={13} />
                            </button>
                          )}
                          <button
                            onClick={() => handleOpenEdit(lead)}
                            className="btn btn-secondary btn-sm"
                            title="Edit"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            onClick={() => handleDelete(lead.id, lead.name)}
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

      {/* Add / Edit Lead Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingLead ? `Edit Lead: ${editingLead.name}` : 'Create New Lead'}
        maxWidth="640px"
      >
        <form onSubmit={handleFormSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name <span className="required">*</span></label>
            <input
              className="form-control"
              required
              placeholder="e.g. Michael Vance"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                className="form-control"
                type="email"
                placeholder="michael@company.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                className="form-control"
                placeholder="+1 (555) 234-5678"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Company Name</label>
              <input
                className="form-control"
                placeholder="Apex Industries"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Pipeline Stage</label>
              <select
                className="form-control"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Lead Source</label>
              <select
                className="form-control"
                value={formData.source}
                onChange={(e) => setFormData({ ...formData, source: e.target.value })}
              >
                {SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Follow-up Date</label>
              <input
                type="date"
                className="form-control"
                value={formData.follow_up_date}
                onChange={(e) => setFormData({ ...formData, follow_up_date: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Notes & Requirements</label>
            <textarea
              className="form-control"
              rows={3}
              placeholder="Notes from initial outreach or specific client requirements..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <button type="button" onClick={() => setIsFormOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingLead ? 'Update Lead' : 'Create Lead'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Log Call Modal */}
      <Modal
        isOpen={isCallModalOpen}
        onClose={() => setIsCallModalOpen(false)}
        title={`Log Call with ${callLead ? callLead.name : ''}`}
        maxWidth="500px"
      >
        <form onSubmit={handleCallSubmit}>
          <div className="form-group">
            <label className="form-label">Contact Name</label>
            <input
              className="form-control"
              required
              value={callData.contact_name}
              onChange={(e) => setCallData({ ...callData, contact_name: e.target.value })}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Duration</label>
              <input
                className="form-control"
                placeholder="e.g. 10 mins"
                value={callData.duration}
                onChange={(e) => setCallData({ ...callData, duration: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Outcome</label>
              <select
                className="form-control"
                value={callData.outcome}
                onChange={(e) => setCallData({ ...callData, outcome: e.target.value })}
              >
                <option value="Interested">Interested</option>
                <option value="Left Voicemail">Left Voicemail</option>
                <option value="Follow-up Scheduled">Follow-up Scheduled</option>
                <option value="No Answer">No Answer</option>
                <option value="Not Interested">Not Interested</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Call Notes</label>
            <textarea
              className="form-control"
              rows={3}
              placeholder="Summary of discussion points..."
              value={callData.notes}
              onChange={(e) => setCallData({ ...callData, notes: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <button type="button" onClick={() => setIsCallModalOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Call Log
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
