import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  FileSpreadsheet,
  Plus,
  Search,
  Download,
  FileText,
  Trash2,
  Edit2,
  CheckCircle,
  ArrowRight,
  User,
  Calendar,
  Layers
} from 'lucide-react';
import api from '../utils/api';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { formatCurrency, formatDate } from '../utils/formatters';
import { generateDocumentPdf } from '../utils/pdfGenerator';
import toast from 'react-hot-toast';

export default function Quotations() {
  const location = useLocation();
  const [quotations, setQuotations] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Builder modal
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingQuoteId, setEditingQuoteId] = useState(null);
  const [formData, setFormData] = useState({
    quotation_number: '',
    customer_id: '',
    date: new Date().toISOString().split('T')[0],
    valid_until: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'Draft',
    notes: 'Thank you for your business. This quotation is valid for 30 days from the issue date.',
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
      const [quotesData, custData, prodData, settData] = await Promise.all([
        api.invoke('quotations:getAll', {
          status: statusFilter !== 'All' ? statusFilter : undefined,
          search
        }),
        api.invoke('customers:getAll'),
        api.invoke('products:getAll', { active_only: 1 }),
        api.invoke('settings:getAll')
      ]);

      setQuotations(quotesData || []);
      setCustomers(custData || []);
      setProducts(prodData || []);
      setSettings(settData || {});
    } catch (err) {
      toast.error('Failed to load quotations: ' + err.message);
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
    setEditingQuoteId(null);
    setFormData({
      quotation_number: '',
      customer_id: customers[0]?.id || '',
      date: new Date().toISOString().split('T')[0],
      valid_until: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'Draft',
      notes: 'Thank you for your business. This quotation is valid for 30 days from the issue date.',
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

  const handleOpenEdit = async (q) => {
    try {
      const fullQuote = await api.invoke('quotations:getById', q.id);
      setEditingQuoteId(fullQuote.id);
      setFormData({
        quotation_number: fullQuote.quotation_number || '',
        customer_id: fullQuote.customer_id || '',
        date: fullQuote.date || '',
        valid_until: fullQuote.valid_until || '',
        status: fullQuote.status || 'Draft',
        notes: fullQuote.notes || '',
        subtotal: fullQuote.subtotal || 0,
        tax_rate: fullQuote.tax_rate || 0,
        tax: fullQuote.tax || 0,
        total: fullQuote.total || 0,
        items: fullQuote.items?.length > 0 ? fullQuote.items : [
          { product_id: '', description: '', quantity: 1, price: 0, total: 0 }
        ]
      });
      setIsFormOpen(true);
    } catch (err) {
      toast.error('Failed to fetch quotation details: ' + err.message);
    }
  };

  // Recalculate totals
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

    // When product is selected from dropdown, fill description and price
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
    setFormData(prev => ({
      ...prev,
      items: updatedItems
    }));
  };

  const handleRemoveItem = (index) => {
    if (formData.items.length === 1) {
      toast.error('Quotation must contain at least one line item');
      return;
    }
    const updatedItems = formData.items.filter((_, i) => i !== index);
    const totals = recalculateTotals(updatedItems, formData.tax_rate);
    setFormData(prev => ({
      ...prev,
      items: updatedItems,
      ...totals
    }));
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
        tax_rate: parseFloat(formData.tax_rate) || 0
      };

      if (editingQuoteId) {
        await api.invoke('quotations:update', editingQuoteId, payload);
        toast.success('Quotation updated');
      } else {
        await api.invoke('quotations:create', payload);
        toast.success('Quotation created');
      }
      setIsFormOpen(false);
      loadData();
      window.dispatchEvent(new CustomEvent('crm:data-changed'));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id, quoteNumber) => {
    if (!window.confirm(`Delete quotation "${quoteNumber}"?`)) return;
    try {
      await api.invoke('quotations:delete', id);
      toast.success('Quotation deleted');
      loadData();
      window.dispatchEvent(new CustomEvent('crm:data-changed'));
    } catch (err) {
      toast.error(err.message);
    }
  };

  // Convert to Invoice
  const handleConvertToInvoice = async (quote) => {
    if (!window.confirm(`Convert Quotation ${quote.quotation_number} to Invoice?`)) return;
    try {
      const res = await api.invoke('quotations:convertToInvoice', quote.id);
      toast.success(`Generated Invoice ${res.invoice_number}!`);
      loadData();
      window.dispatchEvent(new CustomEvent('crm:data-changed'));
    } catch (err) {
      toast.error('Conversion failed: ' + err.message);
    }
  };

  // Generate Branded PDF
  const handleDownloadPdf = async (q) => {
    try {
      const fullQuote = await api.invoke('quotations:getById', q.id);
      generateDocumentPdf('quotation', fullQuote, settings);
      toast.success(`PDF downloaded for ${fullQuote.quotation_number}`);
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
            Quotations
          </h1>
          <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
            Create professional multi-item quotes, export print-ready branded PDFs, and convert to invoices in one click.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={handleOpenCreate} className="btn btn-primary btn-sm">
            <Plus size={15} />
            <span>Create Quotation</span>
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
            placeholder="Search quotations by number, customer, notes..."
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
            <option value="All">All Statuses</option>
            <option value="Draft">Draft</option>
            <option value="Pending">Pending</option>
            <option value="Accepted">Accepted</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Quotations Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase' }}>
              <th style={{ padding: '12px 18px' }}>Quotation #</th>
              <th style={{ padding: '12px 18px' }}>Customer</th>
              <th style={{ padding: '12px 18px' }}>Date</th>
              <th style={{ padding: '12px 18px' }}>Valid Until</th>
              <th style={{ padding: '12px 18px' }}>Total Amount</th>
              <th style={{ padding: '12px 18px' }}>Status</th>
              <th style={{ padding: '12px 18px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {quotations.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: '36px', textAlign: 'center', color: '#94a3b8' }}>
                  No quotations found. Click "Create Quotation" to draft your first proposal.
                </td>
              </tr>
            ) : (
              quotations.map((q) => (
                <tr key={q.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px 18px', fontWeight: 700, color: '#4f46e5' }}>
                    {q.quotation_number}
                  </td>
                  <td style={{ padding: '12px 18px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>{q.customer_name || 'Unassigned'}</div>
                    {q.customer_company && <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{q.customer_company}</div>}
                  </td>
                  <td style={{ padding: '12px 18px', color: '#475569' }}>{formatDate(q.date)}</td>
                  <td style={{ padding: '12px 18px', color: '#64748b' }}>{formatDate(q.valid_until)}</td>
                  <td style={{ padding: '12px 18px', fontWeight: 800, color: '#0f172a' }}>
                    {formatCurrency(q.total, currency)}
                  </td>
                  <td style={{ padding: '12px 18px' }}>
                    <StatusBadge status={q.status} />
                  </td>
                  <td style={{ padding: '12px 18px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      <button
                        onClick={() => handleDownloadPdf(q)}
                        className="btn btn-secondary btn-sm"
                        title="Download Branded PDF"
                      >
                        <Download size={13} color="#4f46e5" />
                        <span>PDF</span>
                      </button>

                      {q.status !== 'Accepted' && (
                        <button
                          onClick={() => handleConvertToInvoice(q)}
                          className="btn btn-secondary btn-sm"
                          style={{ color: '#059669', borderColor: '#a7f3d0' }}
                          title="Convert to Invoice"
                        >
                          <ArrowRight size={13} />
                          <span>To Invoice</span>
                        </button>
                      )}

                      <button
                        onClick={() => handleOpenEdit(q)}
                        className="btn btn-secondary btn-sm"
                        title="Edit Quotation"
                      >
                        <Edit2 size={13} />
                      </button>

                      <button
                        onClick={() => handleDelete(q.id, q.quotation_number)}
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

      {/* Full Quotation Builder Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingQuoteId ? `Edit Quotation ${formData.quotation_number}` : 'New Quotation Builder'}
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
              <label className="form-label">Date</label>
              <input
                type="date"
                className="form-control"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Valid Until</label>
              <input
                type="date"
                className="form-control"
                value={formData.valid_until}
                onChange={(e) => setFormData({ ...formData, valid_until: e.target.value })}
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Status</label>
              <select
                className="form-control"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="Draft">Draft</option>
                <option value="Pending">Pending</option>
                <option value="Accepted">Accepted</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* Line Items Table */}
          <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 12, backgroundColor: '#f8fafc', marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#1e293b' }}>
                Line Items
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
                  {/* Product Picker */}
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

                  {/* Free-text Description */}
                  <input
                    className="form-control"
                    style={{ fontSize: '0.8125rem' }}
                    placeholder="Item description..."
                    value={item.description}
                    onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                  />

                  {/* Quantity */}
                  <input
                    type="number"
                    min="1"
                    className="form-control"
                    placeholder="Qty"
                    value={item.quantity}
                    onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                  />

                  {/* Unit Price */}
                  <input
                    type="number"
                    step="0.01"
                    className="form-control"
                    placeholder="Price"
                    value={item.price}
                    onChange={(e) => handleItemChange(index, 'price', e.target.value)}
                  />

                  {/* Line Total */}
                  <div style={{ fontWeight: 700, fontSize: '0.875rem', textAlign: 'right', color: '#0f172a' }}>
                    {formatCurrency(item.total, currency)}
                  </div>

                  {/* Remove Button */}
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
              <label className="form-label">Notes & Terms</label>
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
                <span style={{ fontSize: '0.875rem', color: '#64748b' }}>Tax Rate (%):</span>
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
                <span>Total:</span>
                <span>{formatCurrency(formData.total, currency)}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <button type="button" onClick={() => setIsFormOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingQuoteId ? 'Update Quotation' : 'Save Quotation'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
