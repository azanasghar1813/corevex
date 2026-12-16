import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function QuickActionModal({ type, isOpen, onClose, onSuccess }) {
  const [formData, setFormData] = useState({});
  const [customers, setCustomers] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setFormData({});
    if (type === 'deal' || type === 'task') {
      api.invoke('customers:getAll').then(data => setCustomers(data || []));
    }
  }, [type, isOpen]);

  if (!isOpen || !type) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (type === 'lead') {
        if (!formData.name) throw new Error('Lead Name is required');
        await api.invoke('leads:create', formData);
        toast.success('Lead created successfully');
      } else if (type === 'customer') {
        if (!formData.name) throw new Error('Customer Name is required');
        await api.invoke('customers:create', formData);
        toast.success('Customer created successfully');
      } else if (type === 'deal') {
        if (!formData.title) throw new Error('Deal Title is required');
        await api.invoke('deals:create', formData);
        toast.success('Deal created successfully');
      } else if (type === 'task') {
        if (!formData.title) throw new Error('Task Title is required');
        await api.invoke('tasks:create', formData);
        toast.success('Task created successfully');
      } else if (type === 'product') {
        if (!formData.name) throw new Error('Product Name is required');
        await api.invoke('products:create', formData);
        toast.success('Product added successfully');
      }
      onClose();
      if (onSuccess) onSuccess();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Create New ${type.charAt(0).toUpperCase() + type.slice(1)}`}
    >
      <form onSubmit={handleSubmit}>
        {type === 'lead' && (
          <>
            <div className="form-group">
              <label className="form-label">Full Name <span className="required">*</span></label>
              <input
                className="form-control"
                name="name"
                required
                value={formData.name || ''}
                onChange={handleChange}
                placeholder="e.g. Sarah Jenkins"
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  className="form-control"
                  name="email"
                  type="email"
                  value={formData.email || ''}
                  onChange={handleChange}
                  placeholder="sarah@example.com"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input
                  className="form-control"
                  name="phone"
                  value={formData.phone || ''}
                  onChange={handleChange}
                  placeholder="+1 (555) 019-2834"
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Company</label>
              <input
                className="form-control"
                name="company"
                value={formData.company || ''}
                onChange={handleChange}
                placeholder="Apex Technologies"
              />
            </div>
          </>
        )}

        {type === 'customer' && (
          <>
            <div className="form-group">
              <label className="form-label">Customer / Business Name <span className="required">*</span></label>
              <input
                className="form-control"
                name="name"
                required
                value={formData.name || ''}
                onChange={handleChange}
                placeholder="e.g. John Doe or Acme Corp"
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  className="form-control"
                  name="email"
                  type="email"
                  value={formData.email || ''}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input
                  className="form-control"
                  name="phone"
                  value={formData.phone || ''}
                  onChange={handleChange}
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Company</label>
              <input
                className="form-control"
                name="company"
                value={formData.company || ''}
                onChange={handleChange}
              />
            </div>
          </>
        )}

        {type === 'deal' && (
          <>
            <div className="form-group">
              <label className="form-label">Deal Title <span className="required">*</span></label>
              <input
                className="form-control"
                name="title"
                required
                value={formData.title || ''}
                onChange={handleChange}
                placeholder="e.g. Enterprise License Contract"
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Customer</label>
                <select
                  className="form-control"
                  name="customer_id"
                  value={formData.customer_id || ''}
                  onChange={handleChange}
                >
                  <option value="">Select a customer...</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name} {c.company ? `(${c.company})` : ''}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Deal Value ($)</label>
                <input
                  className="form-control"
                  name="value"
                  type="number"
                  step="0.01"
                  value={formData.value || ''}
                  onChange={handleChange}
                  placeholder="5000"
                />
              </div>
            </div>
          </>
        )}

        {type === 'task' && (
          <>
            <div className="form-group">
              <label className="form-label">Task Title <span className="required">*</span></label>
              <input
                className="form-control"
                name="title"
                required
                value={formData.title || ''}
                onChange={handleChange}
                placeholder="e.g. Follow up on software contract"
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Due Date</label>
                <input
                  className="form-control"
                  name="due_date"
                  type="date"
                  value={formData.due_date || ''}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select
                  className="form-control"
                  name="priority"
                  value={formData.priority || 'Medium'}
                  onChange={handleChange}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>
          </>
        )}

        {type === 'product' && (
          <>
            <div className="form-group">
              <label className="form-label">Product / Service Name <span className="required">*</span></label>
              <input
                className="form-control"
                name="name"
                required
                value={formData.name || ''}
                onChange={handleChange}
                placeholder="e.g. Cloud Security Audit"
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Unit Price ($)</label>
                <input
                  className="form-control"
                  name="price"
                  type="number"
                  step="0.01"
                  value={formData.price || ''}
                  onChange={handleChange}
                  placeholder="450.00"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <input
                  className="form-control"
                  name="category"
                  value={formData.category || ''}
                  onChange={handleChange}
                  placeholder="Services"
                />
              </div>
            </div>
          </>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}>
          <button type="button" onClick={onClose} className="btn btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={isSubmitting} className="btn btn-primary">
            {isSubmitting ? 'Creating...' : 'Create'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
