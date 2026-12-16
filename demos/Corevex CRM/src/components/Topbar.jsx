import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, User, Building, TrendingUp, CheckSquare, Receipt, X } from 'lucide-react';
import api from '../utils/api';

export default function Topbar({ onQuickNew }) {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef(null);

  const [showNewMenu, setShowNewMenu] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowResults(false);
      }
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowNewMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Live global search
  useEffect(() => {
    if (!searchTerm.trim()) {
      setSearchResults(null);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const query = searchTerm.trim();
        const [leads, customers, deals, tasks, invoices] = await Promise.all([
          api.invoke('leads:getAll', { search: query }),
          api.invoke('customers:getAll', { search: query }),
          api.invoke('deals:getAll', { search: query }),
          api.invoke('tasks:getAll', { search: query }),
          api.invoke('invoices:getAll', { search: query }),
        ]);

        setSearchResults({
          leads: (leads || []).slice(0, 3),
          customers: (customers || []).slice(0, 3),
          deals: (deals || []).slice(0, 3),
          tasks: (tasks || []).slice(0, 3),
          invoices: (invoices || []).slice(0, 3)
        });
        setShowResults(true);
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setIsSearching(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const hasAnyResults = searchResults && (
    searchResults.leads.length > 0 ||
    searchResults.customers.length > 0 ||
    searchResults.deals.length > 0 ||
    searchResults.tasks.length > 0 ||
    searchResults.invoices.length > 0
  );

  return (
    <header
      style={{
        height: 'var(--header-height)',
        backgroundColor: '#ffffff',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 32px',
        userSelect: 'none'
      }}
    >
      {/* Global Search */}
      <div ref={searchRef} style={{ position: 'relative', width: '380px' }}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: 12 }} />
          <input
            type="text"
            className="form-control"
            placeholder="Search leads, customers, deals, tasks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onFocus={() => { if (searchTerm.trim()) setShowResults(true); }}
            style={{
              paddingLeft: 36,
              paddingRight: 32,
              borderRadius: 20,
              backgroundColor: '#f8fafc',
              height: 38
            }}
          />
          {searchTerm && (
            <button
              onClick={() => { setSearchTerm(''); setSearchResults(null); }}
              style={{
                position: 'absolute',
                right: 10,
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center'
              }}
            >
              <X size={14} color="#94a3b8" />
            </button>
          )}
        </div>

        {/* Search Results Dropdown */}
        {showResults && (
          <div
            className="card animate-fade-in"
            style={{
              position: 'absolute',
              top: 'calc(100% + 8px)',
              left: 0,
              right: 0,
              backgroundColor: '#ffffff',
              borderRadius: 12,
              boxShadow: 'var(--shadow-xl)',
              maxHeight: '400px',
              overflowY: 'auto',
              zIndex: 1000,
              padding: '12px'
            }}
          >
            {!hasAnyResults && !isSearching && (
              <div style={{ padding: '16px', textAlign: 'center', color: '#64748b', fontSize: '0.8125rem' }}>
                No records found for "{searchTerm}"
              </div>
            )}

            {isSearching && (
              <div style={{ padding: '16px', textAlign: 'center', color: '#64748b', fontSize: '0.8125rem' }}>
                Searching offline database...
              </div>
            )}

            {hasAnyResults && (
              <>
                {searchResults.leads.length > 0 && (
                  <div style={{ marginBottom: 10 }}>
                    <div style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 4, paddingLeft: 8 }}>
                      Leads
                    </div>
                    {searchResults.leads.map(lead => (
                      <div
                        key={lead.id}
                        onClick={() => { setShowResults(false); navigate('/leads'); }}
                        style={{
                          padding: '6px 8px',
                          borderRadius: 6,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          fontSize: '0.8125rem',
                          color: '#1e293b'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <User size={14} color="#4f46e5" />
                        <strong>{lead.name}</strong>
                        {lead.company && <span style={{ color: '#64748b' }}>({lead.company})</span>}
                      </div>
                    ))}
                  </div>
                )}

                {searchResults.customers.length > 0 && (
                  <div style={{ marginBottom: 10 }}>
                    <div style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 4, paddingLeft: 8 }}>
                      Customers
                    </div>
                    {searchResults.customers.map(c => (
                      <div
                        key={c.id}
                        onClick={() => { setShowResults(false); navigate('/customers'); }}
                        style={{
                          padding: '6px 8px',
                          borderRadius: 6,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          fontSize: '0.8125rem',
                          color: '#1e293b'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <Building size={14} color="#059669" />
                        <strong>{c.name}</strong>
                        {c.company && <span style={{ color: '#64748b' }}>({c.company})</span>}
                      </div>
                    ))}
                  </div>
                )}

                {searchResults.deals.length > 0 && (
                  <div style={{ marginBottom: 10 }}>
                    <div style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 4, paddingLeft: 8 }}>
                      Deals
                    </div>
                    {searchResults.deals.map(d => (
                      <div
                        key={d.id}
                        onClick={() => { setShowResults(false); navigate('/deals'); }}
                        style={{
                          padding: '6px 8px',
                          borderRadius: 6,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          fontSize: '0.8125rem',
                          color: '#1e293b'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <TrendingUp size={14} color="#d97706" />
                        <strong>{d.title}</strong>
                        <span style={{ color: '#64748b' }}>- ${d.value}</span>
                      </div>
                    ))}
                  </div>
                )}

                {searchResults.tasks.length > 0 && (
                  <div style={{ marginBottom: 10 }}>
                    <div style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 4, paddingLeft: 8 }}>
                      Tasks
                    </div>
                    {searchResults.tasks.map(t => (
                      <div
                        key={t.id}
                        onClick={() => { setShowResults(false); navigate('/tasks'); }}
                        style={{
                          padding: '6px 8px',
                          borderRadius: 6,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          fontSize: '0.8125rem',
                          color: '#1e293b'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <CheckSquare size={14} color="#7c3aed" />
                        <span>{t.title}</span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Right Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        {/* Quick New Dropdown */}
        <div ref={menuRef} style={{ position: 'relative' }}>
          <button
            onClick={() => setShowNewMenu(!showNewMenu)}
            className="btn btn-primary"
            style={{ borderRadius: 8, height: 38, padding: '0 16px' }}
          >
            <Plus size={16} />
            <span>New</span>
          </button>

          {showNewMenu && (
            <div
              className="card animate-fade-in"
              style={{
                position: 'absolute',
                top: 'calc(100% + 6px)',
                right: 0,
                backgroundColor: '#ffffff',
                borderRadius: 10,
                boxShadow: 'var(--shadow-xl)',
                minWidth: 170,
                padding: '6px',
                zIndex: 1000
              }}
            >
              {[
                { type: 'lead', label: 'Lead' },
                { type: 'customer', label: 'Customer' },
                { type: 'deal', label: 'Deal' },
                { type: 'task', label: 'Task' },
                { type: 'product', label: 'Product' },
                { type: 'quotation', label: 'Quotation' },
                { type: 'invoice', label: 'Invoice' },
              ].map(item => (
                <div
                  key={item.type}
                  onClick={() => {
                    setShowNewMenu(false);
                    if (onQuickNew) onQuickNew(item.type);
                  }}
                  style={{
                    padding: '8px 12px',
                    borderRadius: 6,
                    fontSize: '0.8125rem',
                    fontWeight: 500,
                    cursor: 'pointer',
                    color: '#334155'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  + New {item.label}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
