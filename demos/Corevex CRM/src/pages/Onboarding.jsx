import React, { useState } from 'react';
import { countries } from 'countries-list';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Building, ShieldCheck, Mail, ArrowRight } from 'lucide-react';
import logoImg from '../assets/logo.png';

export default function Onboarding({ onComplete }) {
  const [formData, setFormData] = useState({
    businessName: '',
    ownerName: '',
    businessType: 'Consulting / Agency',
    country: 'United States',
    city: '',
    phone: '',
    email: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Extract sorted country names
  const countryList = Object.values(countries)
    .map(c => c.name)
    .sort((a, b) => a.localeCompare(b));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.businessName.trim()) {
      toast.error('Business Name is required');
      return;
    }
    if (!formData.ownerName.trim()) {
      toast.error('Owner Name is required');
      return;
    }
    if (!formData.city.trim()) {
      toast.error('City is required');
      return;
    }
    if (!formData.phone.trim()) {
      toast.error('Phone or WhatsApp number is required');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('Please enter a valid business email address');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.invoke('onboarding:complete', formData);
      if (res && res.success) {
        toast.success('Workspace initialized successfully!');
        if (onComplete) onComplete();
      } else {
        throw new Error('Failed to complete onboarding');
      }
    } catch (err) {
      toast.error(err.message || 'Error completing setup');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100vw',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#0f172a',
        backgroundImage: 'radial-gradient(circle at 50% 10%, #1e1b4b 0%, #0f172a 100%)',
        padding: '32px 16px',
        userSelect: 'none'
      }}
    >
      <div
        className="card animate-fade-in"
        style={{
          width: '100%',
          maxWidth: '560px',
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.4)',
          overflow: 'hidden',
          border: '1px solid #334155'
        }}
      >
        {/* Header Banner */}
        <div
          style={{
            background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
            padding: '28px 32px',
            color: '#ffffff',
            position: 'relative'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
            <img
              src={logoImg}
              alt="CoreVex Logo"
              style={{
                width: 52,
                height: 52,
                objectFit: 'contain',
                backgroundColor: '#ffffff',
                borderRadius: 12,
                padding: 4,
                boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
              }}
            />
            <div style={{ display: 'inline-flex', padding: '6px 12px', borderRadius: '20px', backgroundColor: 'rgba(255,255,255,0.12)', fontSize: '0.75rem', fontWeight: 600, gap: 6, alignItems: 'center' }}>
              <ShieldCheck size={14} color="#34d399" />
              100% Private Offline Setup
            </div>
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 4 }}>
            Welcome to CoreVex CRM
          </h1>
          <p style={{ fontSize: '0.875rem', color: '#cbd5e1' }}>
            Configure your business profile to get started with quotations, invoicing, and sales pipeline.
          </p>
        </div>

        {/* Setup Form */}
        <form onSubmit={handleSubmit} style={{ padding: '28px 32px' }}>
          <div className="form-group">
            <label className="form-label">
              Business Name <span className="required">*</span>
            </label>
            <input
              className="form-control"
              name="businessName"
              required
              placeholder="e.g. Acme Solutions LLC"
              value={formData.businessName}
              onChange={handleChange}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">
                Owner / Primary Contact <span className="required">*</span>
              </label>
              <input
                className="form-control"
                name="ownerName"
                required
                placeholder="e.g. John Doe"
                value={formData.ownerName}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Business Type</label>
              <select
                className="form-control"
                name="businessType"
                value={formData.businessType}
                onChange={handleChange}
              >
                <option value="Consulting / Agency">Consulting / Agency</option>
                <option value="Software & IT Services">Software & IT Services</option>
                <option value="Retail & E-commerce">Retail & E-commerce</option>
                <option value="Manufacturing">Manufacturing</option>
                <option value="Real Estate">Real Estate</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Freelancer / Contractor">Freelancer / Contractor</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Country <span className="required">*</span></label>
              <select
                className="form-control"
                name="country"
                value={formData.country}
                onChange={handleChange}
              >
                {countryList.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">City <span className="required">*</span></label>
              <input
                className="form-control"
                name="city"
                required
                placeholder="e.g. New York"
                value={formData.city}
                onChange={handleChange}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">
                Phone / WhatsApp <span className="required">*</span>
              </label>
              <input
                className="form-control"
                name="phone"
                required
                placeholder="+1 (555) 019-2834"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Business Email <span className="required">*</span>
              </label>
              <input
                className="form-control"
                name="email"
                type="email"
                required
                placeholder="owner@mycompany.com"
                value={formData.email}
                onChange={handleChange}
              />
            </div>
          </div>

          <div
            style={{
              padding: '12px 14px',
              backgroundColor: '#f8fafc',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              marginBottom: '20px',
              fontSize: '0.8125rem',
              color: '#475569',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 10
            }}
          >
            <Mail size={16} color="#4f46e5" style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              Your profile will be used to automatically brand your Quotations and Tax Invoices. If SMTP is configured, a copy of these setup details will be delivered to your email.
            </span>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary"
            style={{ width: '100%', height: '44px', fontSize: '0.9375rem', fontWeight: 700 }}
          >
            {isSubmitting ? 'Configuring CRM...' : (
              <>
                <span>Complete Setup & Launch CRM</span>
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
