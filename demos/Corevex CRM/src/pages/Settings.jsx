import React, { useState, useEffect } from 'react';
import {
  Settings as SettingsIcon,
  Building,
  DollarSign,
  Palette,
  Database,
  HardDriveDownload,
  HardDriveUpload,
  Download,
  CheckCircle,
  Upload,
  ShieldAlert
} from 'lucide-react';
import api from '../utils/api';
import { exportToCsv } from '../utils/csvExporter';
import toast from 'react-hot-toast';

export default function Settings() {
  const [settings, setSettings] = useState({
    company_name: '',
    company_owner: '',
    company_email: '',
    company_phone: '',
    company_address: '',
    company_city: '',
    company_country: 'United States',
    company_logo: '',
    currency: 'USD',
    tax_rate: '10',
    date_format: 'YYYY-MM-DD',
    primary_color: '#4f46e5'
  });
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const data = await api.invoke('settings:getAll');
      if (data) {
        setSettings(prev => ({ ...prev, ...data }));
      }
    } catch (err) {
      toast.error('Failed to load settings: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (PNG, JPG, or SVG)');
      return;
    }

    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      const base64 = uploadEvent.target.result;
      setSettings(prev => ({ ...prev, company_logo: base64 }));
      toast.success('Logo uploaded and ready to save');
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      for (const [key, value] of Object.entries(settings)) {
        await api.invoke('settings:set', key, String(value ?? ''));
      }
      toast.success('Settings saved successfully');
      window.dispatchEvent(new CustomEvent('crm:data-changed'));
    } catch (err) {
      toast.error('Failed to save settings: ' + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  // Backup Database
  const handleBackupNow = async () => {
    try {
      const res = await api.invoke('backup:create');
      if (res && res.success) {
        toast.success(`Database backup saved: ${res.filePath}`);
      }
    } catch (err) {
      toast.error('Backup failed: ' + err.message);
    }
  };

  // Restore Database
  const handleRestoreBackup = async () => {
    if (!window.confirm('WARNING: Restoring a database file will overwrite your current local data and reload the application. Do you wish to continue?')) {
      return;
    }
    try {
      const res = await api.invoke('backup:restore');
      if (res && res.success) {
        toast.success('Database restored successfully! Reloading...');
      }
    } catch (err) {
      toast.error('Restore failed: ' + err.message);
    }
  };

  // Export All to CSV
  const handleExportAllCsv = async () => {
    try {
      toast('Fetching all records for export...');
      const [leads, customers, deals, products, invoices] = await Promise.all([
        api.invoke('leads:getAll'),
        api.invoke('customers:getAll'),
        api.invoke('deals:getAll'),
        api.invoke('products:getAll'),
        api.invoke('invoices:getAll')
      ]);

      const today = new Date().toISOString().split('T')[0];

      // Export customer and deals dataset
      const allData = (customers || []).map(c => {
        const linkedDeals = (deals || []).filter(d => d.customer_id === c.id);
        const linkedInvoices = (invoices || []).filter(i => i.customer_id === c.id);
        return {
          Customer: c.name,
          Company: c.company || '',
          Email: c.email || '',
          Phone: c.phone || '',
          City: c.city || '',
          TotalDeals: linkedDeals.length,
          DealsValue: linkedDeals.reduce((sum, d) => sum + (parseFloat(d.value) || 0), 0),
          TotalInvoices: linkedInvoices.length,
          TotalBilled: linkedInvoices.reduce((sum, i) => sum + (parseFloat(i.total) || 0), 0),
          CreatedAt: c.created_at
        };
      });

      exportToCsv(allData, `crm-full-export-${today}.csv`);
    } catch (err) {
      toast.error('Export failed: ' + err.message);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: '960px' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.625rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
          Settings & Local Data Management
        </h1>
        <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
          Configure company branding for PDF documents, currency, tax rates, and database backup / restore.
        </p>
      </div>

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {/* Company Profile Card */}
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18, borderBottom: '1px solid #e2e8f0', paddingBottom: 12 }}>
            <Building size={20} color="#4f46e5" />
            <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#0f172a' }}>
              Company Branding & Details
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Business / Trading Name <span className="required">*</span></label>
              <input
                className="form-control"
                name="company_name"
                required
                value={settings.company_name || ''}
                onChange={handleChange}
                placeholder="My Business Ltd."
              />
            </div>
            <div className="form-group">
              <label className="form-label">Owner / Managing Director</label>
              <input
                className="form-control"
                name="company_owner"
                value={settings.company_owner || ''}
                onChange={handleChange}
                placeholder="John Doe"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Official Email (Printed on PDFs)</label>
              <input
                className="form-control"
                name="company_email"
                type="email"
                value={settings.company_email || ''}
                onChange={handleChange}
                placeholder="billing@mybusiness.com"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Phone / WhatsApp</label>
              <input
                className="form-control"
                name="company_phone"
                value={settings.company_phone || ''}
                onChange={handleChange}
                placeholder="+1 (555) 019-2834"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Street Address</label>
              <input
                className="form-control"
                name="company_address"
                value={settings.company_address || ''}
                onChange={handleChange}
                placeholder="123 Business Street"
              />
            </div>
            <div className="form-group">
              <label className="form-label">City</label>
              <input
                className="form-control"
                name="company_city"
                value={settings.company_city || ''}
                onChange={handleChange}
                placeholder="New York"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Country</label>
              <input
                className="form-control"
                name="company_country"
                value={settings.company_country || ''}
                onChange={handleChange}
                placeholder="United States"
              />
            </div>
          </div>

          {/* Logo Upload */}
          <div className="form-group" style={{ marginTop: 8 }}>
            <label className="form-label">Company Logo (Used on Quotations & Invoices)</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              {settings.company_logo ? (
                <div style={{ width: 80, height: 80, borderRadius: 8, border: '1px solid #e2e8f0', padding: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc' }}>
                  <img src={settings.company_logo} alt="Logo Preview" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                </div>
              ) : (
                <div style={{ width: 80, height: 80, borderRadius: 8, border: '2px dashed #cbd5e1', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '0.7rem', textAlign: 'center' }}>
                  No Logo
                </div>
              )}
              <div>
                <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={14} />
                  <span>{settings.company_logo ? 'Change Logo' : 'Upload Logo'}</span>
                  <input type="file" accept="image/*" onChange={handleLogoUpload} style={{ display: 'none' }} />
                </label>
                {settings.company_logo && (
                  <button
                    type="button"
                    onClick={() => setSettings(prev => ({ ...prev, company_logo: '' }))}
                    className="btn btn-secondary btn-sm"
                    style={{ marginLeft: 8, color: '#ef4444' }}
                  >
                    Remove
                  </button>
                )}
                <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 6 }}>
                  PNG or JPG logo with transparent or light background recommended.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Financial & Regional Defaults */}
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18, borderBottom: '1px solid #e2e8f0', paddingBottom: 12 }}>
            <DollarSign size={20} color="#10b981" />
            <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#0f172a' }}>
              Financial & Localization Defaults
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Operating Currency</label>
              <select
                className="form-control"
                name="currency"
                value={settings.currency || 'USD'}
                onChange={handleChange}
              >
                <option value="USD">USD ($ - United States Dollar)</option>
                <option value="EUR">EUR (€ - Euro)</option>
                <option value="GBP">GBP (£ - British Pound)</option>
                <option value="CAD">CAD (CA$ - Canadian Dollar)</option>
                <option value="AUD">AUD (A$ - Australian Dollar)</option>
                <option value="PKR">PKR (Rs - Pakistani Rupee)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Default Tax Rate (%)</label>
              <input
                type="number"
                step="0.1"
                className="form-control"
                name="tax_rate"
                value={settings.tax_rate ?? '10'}
                onChange={handleChange}
                placeholder="10"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Date Format</label>
              <select
                className="form-control"
                name="date_format"
                value={settings.date_format || 'YYYY-MM-DD'}
                onChange={handleChange}
              >
                <option value="YYYY-MM-DD">YYYY-MM-DD (2026-10-22)</option>
                <option value="DD/MM/YYYY">DD/MM/YYYY (22/10/2026)</option>
                <option value="MM/DD/YYYY">MM/DD/YYYY (10/22/2026)</option>
              </select>
            </div>
          </div>

          <div className="form-group" style={{ maxWidth: 260 }}>
            <label className="form-label">Primary Brand Accent Color</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <input
                type="color"
                name="primary_color"
                value={settings.primary_color || '#4f46e5'}
                onChange={handleChange}
                style={{ width: 44, height: 38, padding: 2, borderRadius: 6, border: '1px solid #cbd5e1', cursor: 'pointer' }}
              />
              <input
                className="form-control"
                name="primary_color"
                value={settings.primary_color || '#4f46e5'}
                onChange={handleChange}
                placeholder="#4f46e5"
              />
            </div>
          </div>
        </div>

        {/* Save button */}
        <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
          <button type="submit" disabled={isSaving} className="btn btn-primary" style={{ padding: '10px 24px', fontWeight: 700 }}>
            <CheckCircle size={16} />
            <span>{isSaving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>

      {/* Database Backup & Data Ownership Section */}
      <div className="card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, borderBottom: '1px solid #e2e8f0', paddingBottom: 12 }}>
          <Database size={20} color="#6366f1" />
          <div>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#0f172a' }}>
              Data Ownership & Offline Backups
            </h2>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
              Your database is 100% portable and saved in local SQLite format.
            </span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16, marginTop: 16 }}>
          {/* Backup */}
          <div style={{ padding: 16, backgroundColor: '#f8fafc', borderRadius: 10, border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <strong style={{ color: '#0f172a', fontSize: '0.9375rem' }}>Create Database Backup</strong>
              <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 4 }}>
                Saves a snapshot copy of your entire offline SQLite database (.db file) to any directory or USB drive.
              </p>
            </div>
            <button onClick={handleBackupNow} className="btn btn-secondary btn-sm" style={{ marginTop: 14 }}>
              <HardDriveDownload size={14} color="#4f46e5" />
              <span>Backup Database Now</span>
            </button>
          </div>

          {/* Restore */}
          <div style={{ padding: 16, backgroundColor: '#f8fafc', borderRadius: 10, border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <strong style={{ color: '#0f172a', fontSize: '0.9375rem' }}>Restore from Backup</strong>
              <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 4 }}>
                Select a previously saved .db file to restore all leads, customers, deals, invoices, and settings.
              </p>
            </div>
            <button onClick={handleRestoreBackup} className="btn btn-secondary btn-sm" style={{ marginTop: 14, color: '#b91c1c' }}>
              <HardDriveUpload size={14} />
              <span>Restore Database</span>
            </button>
          </div>

          {/* Export all */}
          <div style={{ padding: 16, backgroundColor: '#f8fafc', borderRadius: 10, border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <strong style={{ color: '#0f172a', fontSize: '0.9375rem' }}>Export All Data to CSV</strong>
              <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 4 }}>
                Exports all customers, deals, invoices, and pipeline records into Excel-compatible CSV format.
              </p>
            </div>
            <button onClick={handleExportAllCsv} className="btn btn-secondary btn-sm" style={{ marginTop: 14 }}>
              <Download size={14} color="#059669" />
              <span>Export All to CSV</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
