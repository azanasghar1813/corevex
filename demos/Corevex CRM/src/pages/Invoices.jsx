import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Receipt,
  Plus,
  Search,
  Download,
  FileText,
  Trash2,
  Edit2,
  CheckCircle,
  Calendar,
  DollarSign
} from 'lucide-react';
import api from '../utils/api';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { formatCurrency, formatDate } from '../utils/formatters';
import { generateDocumentPdf } from '../utils/pdfGenerator';
import toast from 'react-hot-toast';

export default function Invoices() {
  const location = useLocation();
  const [invoices, setInvoices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Builder modal
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingInvoiceId, setEditingInvoiceId] = useState(null);
  const [formData, setFormData] = useState({
    invoice_number: '',
    customer_id: '',
    quotation_id: '',
    date: new Date().toISOString().split('T')[0],
    due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'Unpaid',
    notes: 'Payment is due within 30 days of invoice date. Thank you for your business.',
    subtotal: 0,
    tax_rate: 10,
    tax: 0,
    total: 0,
    items: [
      { product_id: '', description: '', quantity: 1, price: 0, total: 0 }
    ]
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [invData, custData, prodData, quoteData, settData] = await Promise.all([
        api.invoke('invoices:getAll', {
          status: statusFilter !== 'All' ? statusFilter : undefined,
          search
        }),
        api.invoke('customers:getAll'),
        api.invoke('products:getAll', { active_only: 1 }),
        api.invoke('quotations:getAll'),
        api.invoke('settings:getAll')
      ]);

      setInvoices(invData || []);
      setCustomers(custData || []);
      setProducts(prodData || []);
      setQuotations(quoteData || []);
      setSettings(settData || {});
    } catch (err) {
      toast.error('Failed to load invoices: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter, search]);

  useEffect(() => {
    if (location.state?.createNew) {
      handleOpenCreate();
    }
  }, [location.state]);

  const currency = settings.currency || 'USD';

  const handleOpenCreate = () => {
    const defaultTaxRate = parseFloat(settings.tax_rate) || 10;
    setEditingInvoiceId(null);
    setFormData({
      invoice_number: '',
      customer_id: customers[0]?.id || '',
      quotation_id: '',
      date: new Date().toISOString().split('T')[0],
      due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'Unpaid',
      notes: 'Payment is due within 30 days of invoice date. Thank you for your business.',
      subtotal: 0,
      tax_rate: defaultTaxRate,
      tax: 0,
      total: 0,
      items: [
        { product_id: '', description: '', quantity: 1, price: 0, total: 0 }
      ]
    });
    setIsFormOpen(true);
  };

  const handleOpenEdit = async (inv) => {
    try {
      const fullInvoice = await api.invoke('invoices:getById', inv.id);
      setEditingInvoiceId(fullInvoice.id);
      setFormData({
        invoice_number: fullInvoice.invoice_number || '',
        customer_id: fullInvoice.customer_id || '',
        quotation_id: fullInvoice.quotation_id || '',
        date: fullInvoice.date || '',
        due_date: fullInvoice.due_date || '',
        status: fullInvoice.status || 'Unpaid',
        notes: fullInvoice.notes || '',
        subtotal: fullInvoice.subtotal || 0,
        tax_rate: fullInvoice.tax_rate || 0,
        tax: fullInvoice.tax || 0,
        total: fullInvoice.total || 0,
        items: fullInvoice.items?.length > 0 ? fullInvoice.items : [
          { product_id: '', description: '', quantity: 1, price: 0, total: 0 }
        ]
      });
      setIsFormOpen(true);
    } catch (err) {
      toast.error('Failed to fetch invoice details: ' + err.message);
    }
  };

  const recalculateTotals = (items, taxRate) => {
    const subtotal = items.reduce((sum, item) => {
      const q = parseFloat(item.quantity) || 0;
      const p = parseFloat(item.price) || 0;
      return sum + (q * p);
    }, 0);
    const tax = subtotal * ((parseFloat(taxRate) || 0) / 100);
    const total = subtotal + tax;

    return {
      subtotal: parseFloat(subtotal.toFixed(2)),
      tax: parseFloat(tax.toFixed(2)),
      total: parseFloat(total.toFixed(2))
    };
  };

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...formData.items];
    const item = { ...updatedItems[index], [field]: value };

    if (field === 'product_id' && value) {
      const prod = products.find(p => p.id === parseInt(value, 10));
      if (prod) {
        item.description = prod.name + (prod.description ? ` - ${prod.description}` : '');
        item.price = prod.price;
      }
    }

    const qty = parseFloat(item.quantity) || 0;
    const price = parseFloat(item.price) || 0;
    item.total = parseFloat((qty * price).toFixed(2));
    updatedItems[index] = item;

    const totals = recalculateTotals(updatedItems, formData.tax_rate);
    setFormData(prev => ({
      ...prev,
      items: updatedItems,
      ...totals
    }));
  };

  const handleTaxRateChange = (rate) => {
    const totals = recalculateTotals(formData.items, rate);
    setFormData(prev => ({
      ...prev,
      tax_rate: rate,
      ...totals
    }));
  };

  const handleAddItem = () => {
    const updatedItems = [
      ...formData.items,
      { product_id: '', description: '', quantity: 1, price: 0, total: 0 }
    ];
    setFormData(prev => ({ ...prev, items: updatedItems }));
  };

  const handleRemoveItem = (index) => {
    if (formData.items.length === 1) {
      toast.error('Invoice must contain at least one line item');
      return;
    }
    const updatedItems = formData.items.filter((_, i) => i !== index);
    const totals = recalculateTotals(updatedItems, formData.tax_rate);
    setFormData(prev => ({ ...prev, items: updatedItems, ...totals }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.customer_id) {
      toast.error('Please select a customer');
      return;
    }
    if (formData.items.some(it => !it.description?.trim())) {
      toast.error('Please provide a description for all line items');
      return;
    }

    try {
      const payload = {
        ...formData,
        customer_id: parseInt(formData.customer_id, 10),
        quotation_id: formData.quotation_id ? parseInt(formData.quotation_id, 10) : null,
        tax_rate: parseFloat(formData.tax_rate) || 0
      };

      if (editingInvoiceId) {
        await api.invoke('invoices:update', editingInvoiceId, payload);
        toast.success('Invoice updated');
      } else {
        await api.invoke('invoices:create', payload);
        toast.success('Invoice created');
      }
      setIsFormOpen(false);
      loadData();
      window.dispatchEvent(new CustomEvent('crm:data-changed'));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleQuickStatusChange = async (inv, newStatus) => {
    try {
      await api.invoke('invoices:update', inv.id, { ...inv, status: newStatus });
      toast.success(`Invoice marked as ${newStatus}`);
      loadData();
      window.dispatchEvent(new CustomEvent('crm:data-changed'));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id, invoiceNumber) => {
    if (!window.confirm(`Delete invoice "${invoiceNumber}"?`)) return;
    try {
      await api.invoke('invoices:delete', id);
      toast.success('Invoice deleted');
      loadData();
      window.dispatchEvent(new CustomEvent('crm:data-changed'));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDownloadPdf = async (inv) => {
    try {
      const fullInvoice = await api.invoke('invoices:getById', inv.id);
      generateDocumentPdf('invoice', fullInvoice, settings);
      toast.success(`PDF downloaded for ${fullInvoice.invoice_number}`);
    } catch (err) {
      toast.error('Failed to generate PDF: ' + err.message);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.625rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
            Tax Invoicing
          </h1>
          <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
            Issue GST/VAT tax invoices, record customer payments, and generate branded PDF invoices.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={handleOpenCreate} className="btn btn-primary btn-sm">
            <Plus size={15} />
            <span>Create Invoice</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="card" style={{ padding: '12px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ position: 'relative', width: 340 }}>
          <Search size={15} color="#94a3b8" style={{ position: 'absolute', left: 10, top: 10 }} />
          <input
            type="text"
            className="form-control"
            placeholder="Search invoices by number, customer, notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: 32, height: 36 }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: '0.8125rem', color: '#64748b' }}>Status:</span>
          <select
            className="form-control"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ width: 140, height: 36 }}
          >
            <option value="All">All Invoices</option>
            <option value="Unpaid">Unpaid</option>
            <option value="Partial">Partial</option>
            <option value="Paid">Paid</option>
          </select>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase' }}>
              <th style={{ padding: '12px 18px' }}>Invoice #</th>
              <th style={{ padding: '12px 18px' }}>Customer</th>
              <th style={{ padding: '12px 18px' }}>Issue Date</th>
              <th style={{ padding: '12px 18px' }}>Due Date</th>
              <th style={{ padding: '12px 18px' }}>Total Amount</th>
              <th style={{ padding: '12px 18px' }}>Payment Status</th>
              <th style={{ padding: '12px 18px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {invoices.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: '36px', textAlign: 'center', color: '#94a3b8' }}>
                  No invoices found. Click "Create Invoice" to bill your clients.
                </td>
              </tr>
            ) : (
              invoices.map((inv) => (
                <tr key={inv.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px 18px', fontWeight: 700, color: '#4f46e5' }}>
                    {inv.invoice_number}
                    {inv.quotation_number && (
                      <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
                        Ref: {inv.quotation_number}
                      </div>
                    )}
                  </td>
                  <td style={{ padding: '12px 18px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>{inv.customer_name || 'Unassigned'}</div>
                    {inv.customer_company && <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{inv.customer_company}</div>}
                  </td>
                  <td style={{ padding: '12px 18px', color: '#475569' }}>{formatDate(inv.date)}</td>
                  <td style={{ padding: '12px 18px', color: '#64748b' }}>{formatDate(inv.due_date)}</td>
                  <td style={{ padding: '12px 18px', fontWeight: 800, color: '#0f172a' }}>
                    {formatCurrency(inv.total, currency)}
                  </td>
                  <td style={{ padding: '12px 18px' }}>
                    <select
                      value={inv.status}
                      onChange={(e) => handleQuickStatusChange(inv, e.target.value)}
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        padding: '4px 8px',
                        borderRadius: 6,
                        border: '1px solid #cbd5e1',
                        backgroundColor: inv.status === 'Paid' ? '#dcfce7' : inv.status === 'Partial' ? '#ffedd5' : '#fee2e2',
                        color: inv.status === 'Paid' ? '#15803d' : inv.status === 'Partial' ? '#c2410c' : '#b91c1c'
                      }}
                    >
                      <option value="Unpaid">Unpaid</option>
                      <option value="Partial">Partial</option>
                      <option value="Paid">Paid</option>
                    </select>
                  </td>
                  <td style={{ padding: '12px 18px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      <button
                        onClick={() => handleDownloadPdf(inv)}
                        className="btn btn-secondary btn-sm"
                        title="Download Branded PDF"
                      >
                        <Download size={13} color="#4f46e5" />
                        <span>PDF</span>
                      </button>

                      <button
                        onClick={() => handleOpenEdit(inv)}
                        className="btn btn-secondary btn-sm"
                        title="Edit Invoice"
                      >
                        <Edit2 size={13} />
                      </button>

                      <button
                        onClick={() => handleDelete(inv.id, inv.invoice_number)}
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

      {/* Full Invoice Builder Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingInvoiceId ? `Edit Invoice ${formData.invoice_number}` : 'New Tax Invoice Builder'}
        maxWidth="840px"
      >
        <form onSubmit={handleFormSubmit}>
          {/* Header Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Customer Account <span className="required">*</span></label>
              <select
                className="form-control"
                required
                value={formData.customer_id}
                onChange={(e) => setFormData({ ...formData, customer_id: e.target.value })}
              >
                <option value="">Select customer...</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>{c.name} {c.company ? `(${c.company})` : ''}</option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Issue Date</label>
              <input
                type="date"
                className="form-control"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Due Date</label>
              <input
                type="date"
                className="form-control"
                value={formData.due_date}
                onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Payment Status</label>
              <select
                className="form-control"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="Unpaid">Unpaid</option>
                <option value="Partial">Partial</option>
                <option value="Paid">Paid</option>
              </select>
            </div>
          </div>

          {/* Quotation link (optional) */}
          <div className="form-group">
            <label className="form-label">Link Quotation (Optional)</label>
            <select
              className="form-control"
              value={formData.quotation_id}
              onChange={(e) => setFormData({ ...formData, quotation_id: e.target.value })}
            >
              <option value="">None (Independent Invoice)</option>
              {quotations.map(q => (
                <option key={q.id} value={q.id}>{q.quotation_number} - {q.customer_name} (${q.total})</option>
              ))}
            </select>
          </div>

          {/* Line Items Table */}
          <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 12, backgroundColor: '#f8fafc', marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#1e293b' }}>
                Line Items & Services
              </span>
              <button
                type="button"
                onClick={handleAddItem}
                className="btn btn-secondary btn-sm"
              >
                <Plus size={13} />
                <span>Add Item</span>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {formData.items.map((item, index) => (
                <div
                  key={index}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1.2fr 2fr 70px 100px 90px 32px',
                    gap: 8,
                    alignItems: 'center',
                    backgroundColor: '#ffffff',
                    padding: '8px 10px',
                    borderRadius: 6,
                    border: '1px solid #e2e8f0'
                  }}
                >
                  <select
                    className="form-control"
                    style={{ fontSize: '0.75rem', padding: '6px' }}
                    value={item.product_id || ''}
                    onChange={(e) => handleItemChange(index, 'product_id', e.target.value)}
                  >
                    <option value="">Catalogue Item...</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.name} ({formatCurrency(p.price, currency)})</option>
                    ))}
                  </select>

                  <input
                    className="form-control"
                    style={{ fontSize: '0.8125rem' }}
                    placeholder="Item description..."
                    value={item.description}
                    onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                  />

                  <input
                    type="number"
                    min="1"
                    className="form-control"
                    placeholder="Qty"
                    value={item.quantity}
                    onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                  />

                  <input
                    type="number"
                    step="0.01"
                    className="form-control"
                    placeholder="Price"
                    value={item.price}
                    onChange={(e) => handleItemChange(index, 'price', e.target.value)}
                  />

                  <div style={{ fontWeight: 700, fontSize: '0.875rem', textAlign: 'right', color: '#0f172a' }}>
                    {formatCurrency(item.total, currency)}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveItem(index)}
                    style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#ef4444' }}
                    title="Remove item"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Totals & Notes Section */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 20 }}>
            <div className="form-group">
              <label className="form-label">Payment Instructions & Terms</label>
              <textarea
                className="form-control"
                rows={4}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>

            <div style={{ backgroundColor: '#f8fafc', padding: 14, borderRadius: 8, border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: '#64748b' }}>
                <span>Subtotal:</span>
                <strong style={{ color: '#0f172a' }}>{formatCurrency(formData.subtotal, currency)}</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.875rem', color: '#64748b' }}>Tax Rate (VAT/GST %):</span>
                <input
                  type="number"
                  step="0.1"
                  className="form-control"
                  style={{ width: 80, height: 30, textAlign: 'right' }}
                  value={formData.tax_rate}
                  onChange={(e) => handleTaxRateChange(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: '#64748b' }}>
                <span>Tax Amount:</span>
                <strong style={{ color: '#0f172a' }}>{formatCurrency(formData.tax, currency)}</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', fontWeight: 800, borderTop: '2px solid #e2e8f0', paddingTop: 6, color: '#4f46e5' }}>
                <span>Total Due:</span>
                <span>{formatCurrency(formData.total, currency)}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <button type="button" onClick={() => setIsFormOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingInvoiceId ? 'Update Invoice' : 'Save Invoice'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
