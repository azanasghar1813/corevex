import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import QuickActionModal from './QuickActionModal';

export default function Layout() {
  const navigate = useNavigate();
  const [quickNewType, setQuickNewType] = useState(null);

  const handleQuickNew = (type) => {
    if (type === 'quotation') {
      navigate('/quotations', { state: { createNew: true } });
    } else if (type === 'invoice') {
      navigate('/invoices', { state: { createNew: true } });
    } else {
      setQuickNewType(type);
    }
  };

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content-wrapper">
        <Topbar onQuickNew={handleQuickNew} />
        <main className="page-container">
          <Outlet />
        </main>
      </div>

      <QuickActionModal
        type={quickNewType}
        isOpen={Boolean(quickNewType)}
        onClose={() => setQuickNewType(null)}
        onSuccess={() => {
          // Trigger a re-render or window refresh event if needed
          window.dispatchEvent(new CustomEvent('crm:data-changed'));
        }}
      />
    </div>
  );
}
