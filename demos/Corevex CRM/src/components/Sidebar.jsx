import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Building2,
  TrendingUp,
  CheckSquare,
  Package,
  FileSpreadsheet,
  Receipt,
  BarChart3,
  Settings as SettingsIcon,
  HardDriveDownload,
  ShieldCheck
} from 'lucide-react';

import logoImg from '../assets/logo.png';

const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/leads', label: 'Leads', icon: Users },
  { path: '/customers', label: 'Customers', icon: Building2 },
  { path: '/deals', label: 'Deals', icon: TrendingUp },
  { path: '/tasks', label: 'Tasks', icon: CheckSquare },
  { path: '/products', label: 'Products', icon: Package },
  { path: '/quotations', label: 'Quotations', icon: FileSpreadsheet },
  { path: '/invoices', label: 'Invoices', icon: Receipt },
  { path: '/reports', label: 'Reports', icon: BarChart3 },
  { path: '/settings', label: 'Settings', icon: SettingsIcon },
];

export default function Sidebar() {
  return (
    <aside
      style={{
        width: 'var(--sidebar-width)',
        backgroundColor: '#ffffff',
        borderRight: '1px solid var(--border-subtle)',
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        userSelect: 'none'
      }}
    >
      {/* Brand Header */}
      <div
        style={{
          padding: '20px 20px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          borderBottom: '1px solid #f1f5f9'
        }}
      >
        <img
          src={logoImg}
          alt="CoreVex CRM"
          style={{
            width: 40,
            height: 40,
            objectFit: 'contain',
            borderRadius: 8
          }}
        />
        <div>
          <div style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
            CoreVex CRM
          </div>
          <div style={{ fontSize: '0.6875rem', fontWeight: 600, color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#10b981' }} />
            100% Offline
          </div>
        </div>
      </div>

      {/* Navigation List */}
      <nav
        style={{
          flex: 1,
          padding: '16px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
          overflowY: 'auto'
        }}
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '9px 14px',
                borderRadius: 8,
                fontSize: '0.875rem',
                fontWeight: isActive ? 600 : 500,
                color: isActive ? '#4f46e5' : '#475569',
                backgroundColor: isActive ? '#eef2ff' : 'transparent',
                textDecoration: 'none',
                transition: 'all 0.15s ease'
              })}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer Info Box */}
      <div
        style={{
          padding: '16px',
          margin: '12px',
          backgroundColor: '#f8fafc',
          borderRadius: 10,
          border: '1px solid #e2e8f0',
          fontSize: '0.75rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#334155', fontWeight: 600, marginBottom: 2 }}>
          <ShieldCheck size={14} color="#10b981" />
          <span>Local Data Storage</span>
        </div>
        <p style={{ color: '#64748b', fontSize: '0.6875rem' }}>
          Database stored locally in SQLite. No cloud syncing or tracking.
        </p>
      </div>
    </aside>
  );
}
