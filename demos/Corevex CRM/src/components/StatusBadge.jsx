import React from 'react';

const STATUS_CONFIGS = {
  // Lead Stages
  'New': { bg: '#e0e7ff', text: '#3730a3', border: '#c7d2fe' },
  'Contacted': { bg: '#e0f2fe', text: '#0369a1', border: '#bae6fd' },
  'Qualified': { bg: '#fef3c7', text: '#92400e', border: '#fde68a' },
  'Proposal': { bg: '#ede9fe', text: '#6d28d9', border: '#ddd6fe' },
  'Negotiation': { bg: '#ffedd5', text: '#c2410c', border: '#fed7aa' },
  'Won': { bg: '#dcfce7', text: '#15803d', border: '#bbf7d0' },
  'Lost': { bg: '#fee2e2', text: '#b91c1c', border: '#fecaca' },

  // Deal Stages
  'Prospect': { bg: '#f1f5f9', text: '#475569', border: '#e2e8f0' },
  'Qualification': { bg: '#e0f2fe', text: '#0369a1', border: '#bae6fd' },

  // Task Statuses
  'Pending': { bg: '#fef3c7', text: '#92400e', border: '#fde68a' },
  'In Progress': { bg: '#e0e7ff', text: '#3730a3', border: '#c7d2fe' },
  'Completed': { bg: '#dcfce7', text: '#15803d', border: '#bbf7d0' },

  // Priorities
  'Low': { bg: '#f1f5f9', text: '#475569', border: '#e2e8f0' },
  'Medium': { bg: '#fef3c7', text: '#92400e', border: '#fde68a' },
  'High': { bg: '#fee2e2', text: '#b91c1c', border: '#fecaca' },

  // Invoice / Quote Status
  'Draft': { bg: '#f1f5f9', text: '#475569', border: '#e2e8f0' },
  'Accepted': { bg: '#dcfce7', text: '#15803d', border: '#bbf7d0' },
  'Rejected': { bg: '#fee2e2', text: '#b91c1c', border: '#fecaca' },
  'Unpaid': { bg: '#fee2e2', text: '#b91c1c', border: '#fecaca' },
  'Partial': { bg: '#ffedd5', text: '#c2410c', border: '#fed7aa' },
  'Paid': { bg: '#dcfce7', text: '#15803d', border: '#bbf7d0' }
};

export default function StatusBadge({ status }) {
  if (!status) return null;
  const config = STATUS_CONFIGS[status] || { bg: '#f1f5f9', text: '#475569', border: '#e2e8f0' };

  return (
    <span
      className="badge"
      style={{
        backgroundColor: config.bg,
        color: config.text,
        border: `1px solid ${config.border}`,
        fontWeight: 600
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          backgroundColor: config.text,
          display: 'inline-block'
        }}
      />
      {status}
    </span>
  );
}
