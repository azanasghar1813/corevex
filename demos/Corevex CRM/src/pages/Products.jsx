import React, { useState, useEffect } from 'react';
import {
  Package,
  Plus,
  Search,
  Download,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  Tag
} from 'lucide-react';
import api from '../utils/api';
import Modal from '../components/Modal';
import { exportToCsv } from '../utils/csvExporter';
import { formatCurrency } from '../utils/formatters';
import toast from 'react-hot-toast';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [currency, setCurrency] = useState('USD');

  // Add / Edit Modal
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    stock_quantity: 0,
    is_active: true
  });

  const loadProducts = async () => {
    try {
      setLoading(true);
      const [data, settings] = await Promise.all([
        api.invoke('products:getAll', {
          search,
          category: categoryFilter !== 'All' ? categoryFilter : undefined
        }),
        api.invoke('settings:getAll')
      ]);
      setProducts(data || []);
      setCurrency(settings?.currency || 'USD');
    } catch (err) {
      toast.error('Failed to load products: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [categoryFilter, search]);

  // Extract unique categories
  const categories = Array.from(new Set(products.map(p => p.category).filter(Boolean)));

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      category: 'Services',
      stock_quantity: 10,
      is_active: true
    });
    setIsFormOpen(true);
  };

  const handleOpenEdit = (p) => {
    setEditingProduct(p);
    setFormData({
      name: p.name || '',
      description: p.description || '',
      price: p.price || '',
      category: p.category || '',
      stock_quantity: p.stock_quantity || 0,
      is_active: Boolean(p.is_active)
    });
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error('Product / Service Name is required');
      return;
    }

    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price) || 0,
        stock_quantity: parseInt(formData.stock_quantity, 10) || 0,
        is_active: formData.is_active ? 1 : 0
      };

      if (editingProduct) {
        await api.invoke('products:update', editingProduct.id, payload);
        toast.success(`Product "${formData.name}" updated`);
      } else {
        await api.invoke('products:create', payload);
        toast.success(`Product "${formData.name}" created`);
      }
      setIsFormOpen(false);
      loadProducts();
      window.dispatchEvent(new CustomEvent('crm:data-changed'));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete product "${name}"?`)) return;
    try {
      await api.invoke('products:delete', id);
      toast.success('Product removed');
      loadProducts();
      window.dispatchEvent(new CustomEvent('crm:data-changed'));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleToggleActive = async (p) => {
    try {
      const newActive = p.is_active ? 0 : 1;
      await api.invoke('products:update', p.id, { ...p, is_active: newActive });
      toast.success(`Product marked as ${newActive ? 'Active' : 'Inactive'}`);
      loadProducts();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleExportCsv = () => {
    const data = products.map(p => ({
      ID: p.id,
      Name: p.name,
      Description: p.description,
      Price: p.price,
      Category: p.category,
      StockQuantity: p.stock_quantity,
      IsActive: p.is_active ? 'Yes' : 'No',
      CreatedAt: p.created_at
    }));
    exportToCsv(data, `products-catalogue-${new Date().toISOString().split('T')[0]}.csv`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.625rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
            Product & Service Catalogue
          </h1>
          <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
            Central repository of goods and services reusable directly in Quotations and Invoices.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={handleExportCsv} className="btn btn-secondary btn-sm">
            <Download size={15} />
            <span>Export CSV</span>
          </button>
          <button onClick={handleOpenCreate} className="btn btn-primary btn-sm">
            <Plus size={15} />
            <span>Add Item</span>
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
            placeholder="Search items by name, category, description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: 32, height: 36 }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: '0.8125rem', color: '#64748b' }}>Category:</span>
          <select
            className="form-control"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            style={{ width: 150, height: 36 }}
          >
            <option value="All">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase' }}>
              <th style={{ padding: '12px 18px' }}>Product / Service Name</th>
              <th style={{ padding: '12px 18px' }}>Category</th>
              <th style={{ padding: '12px 18px' }}>Unit Price</th>
              <th style={{ padding: '12px 18px' }}>Stock Quantity</th>
              <th style={{ padding: '12px 18px' }}>Status</th>
              <th style={{ padding: '12px 18px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: '36px', textAlign: 'center', color: '#94a3b8' }}>
                  No products or services found. Click "Add Item" to populate your catalogue.
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px 18px' }}>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>{p.name}</div>
                    {p.description && (
                      <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 2 }}>
                        {p.description}
                      </div>
                    )}
                  </td>
                  <td style={{ padding: '12px 18px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.75rem', backgroundColor: '#f1f5f9', color: '#475569', padding: '2px 8px', borderRadius: 4, fontWeight: 600 }}>
                      <Tag size={11} />
                      {p.category || 'General'}
                    </span>
                  </td>
                  <td style={{ padding: '12px 18px', fontWeight: 700, color: '#0f172a' }}>
                    {formatCurrency(p.price, currency)}
                  </td>
                  <td style={{ padding: '12px 18px', color: '#475569' }}>
                    {p.stock_quantity !== null && p.stock_quantity !== undefined ? p.stock_quantity : 'Unlimited'}
                  </td>
                  <td style={{ padding: '12px 18px' }}>
                    <button
                      onClick={() => handleToggleActive(p)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        color: p.is_active ? '#059669' : '#94a3b8'
                      }}
                    >
                      {p.is_active ? <CheckCircle size={15} color="#059669" /> : <XCircle size={15} color="#94a3b8" />}
                      <span>{p.is_active ? 'Active' : 'Inactive'}</span>
                    </button>
                  </td>
                  <td style={{ padding: '12px 18px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      <button
                        onClick={() => handleOpenEdit(p)}
                        className="btn btn-secondary btn-sm"
                        title="Edit"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        onClick={() => handleDelete(p.id, p.name)}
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

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingProduct ? `Edit Item: ${editingProduct.name}` : 'Add Product / Service'}
        maxWidth="580px"
      >
        <form onSubmit={handleFormSubmit}>
          <div className="form-group">
            <label className="form-label">Item Name <span className="required">*</span></label>
            <input
              className="form-control"
              required
              placeholder="e.g. Website Design Package or Server Hardware"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-control"
              rows={2}
              placeholder="Detailed description that will appear on quote/invoice line items..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Unit Price ({currency}) <span className="required">*</span></label>
              <input
                type="number"
                step="0.01"
                required
                className="form-control"
                placeholder="250.00"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <input
                className="form-control"
                placeholder="e.g. Consulting, Software, Hardware"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Stock Quantity</label>
              <input
                type="number"
                className="form-control"
                placeholder="0"
                value={formData.stock_quantity}
                onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
              />
            </div>
            <div className="form-group" style={{ display: 'flex', alignItems: 'center', marginTop: 24, gap: 8 }}>
              <input
                type="checkbox"
                id="is_active_toggle"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                style={{ width: 16, height: 16, accentColor: '#4f46e5' }}
              />
              <label htmlFor="is_active_toggle" style={{ fontSize: '0.875rem', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
                Item is Active for Quotations/Invoices
              </label>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <button type="button" onClick={() => setIsFormOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingProduct ? 'Update Item' : 'Save Item'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
