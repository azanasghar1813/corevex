import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Download,
  Users,
  PieChart as PieChartIcon,
  CheckCircle,
  Building,
  Calendar
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import api from '../utils/api';
import KpiCard from '../components/KpiCard';
import { exportToCsv } from '../utils/csvExporter';
import { formatCurrency } from '../utils/formatters';
import toast from 'react-hot-toast';

const STAGE_DONUT_COLORS = ['#6366f1', '#06b6d4', '#eab308', '#8b5cf6', '#f97316', '#10b981', '#ef4444'];

export default function Reports() {
  const [activeReportTab, setActiveReportTab] = useState('sales'); // 'sales', 'revenue', 'leads'
  const [salesReport, setSalesReport] = useState(null);
  const [revenueReport, setRevenueReport] = useState([]);
  const [leadsReport, setLeadsReport] = useState(null);
  const [currency, setCurrency] = useState('USD');
  const [loading, setLoading] = useState(true);

  const loadReports = async () => {
    try {
      setLoading(true);
      const [sales, rev, leads, sett] = await Promise.all([
        api.invoke('reports:sales'),
        api.invoke('reports:revenue'),
        api.invoke('reports:leads'),
        api.invoke('settings:getAll')
      ]);

      setSalesReport(sales);
      setRevenueReport(rev || []);
      setLeadsReport(leads);
      setCurrency(sett?.currency || 'USD');
    } catch (err) {
      toast.error('Failed to load reports: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  // Export handlers
  const handleExportSalesCsv = () => {
    if (!salesReport) return;
    const exportData = (salesReport.topCustomers || []).map(c => ({
      CustomerID: c.id,
      CustomerName: c.name,
      Company: c.company || '',
      TotalSpent: c.total_spent,
      InvoicesCount: c.invoices_count
    }));
    exportToCsv(exportData, `sales-report-${new Date().toISOString().split('T')[0]}.csv`);
  };

  const handleExportRevenueCsv = () => {
    const exportData = (revenueReport || []).map(r => ({
      Month: r.month,
      PaidRevenue: r.revenue,
      TotalInvoiced: r.invoiced,
      InvoiceCount: r.invoice_count
    }));
    exportToCsv(exportData, `revenue-trends-${new Date().toISOString().split('T')[0]}.csv`);
  };

  const handleExportLeadsCsv = () => {
    if (!leadsReport) return;
    const exportData = (leadsReport.stageBreakdown || []).map(s => ({
      Stage: s.stage,
      Count: s.count,
      Percentage: `${s.percentage}%`
    }));
    exportToCsv(exportData, `lead-conversion-report-${new Date().toISOString().split('T')[0]}.csv`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.625rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
            Analytics & Reports
          </h1>
          <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
            Comprehensive business performance analytics, revenue trends, and conversion funnels.
          </p>
        </div>
        <div>
          {activeReportTab === 'sales' && (
            <button onClick={handleExportSalesCsv} className="btn btn-secondary btn-sm">
              <Download size={15} />
              <span>Export Sales CSV</span>
            </button>
          )}
          {activeReportTab === 'revenue' && (
            <button onClick={handleExportRevenueCsv} className="btn btn-secondary btn-sm">
              <Download size={15} />
              <span>Export Revenue CSV</span>
            </button>
          )}
          {activeReportTab === 'leads' && (
            <button onClick={handleExportLeadsCsv} className="btn btn-secondary btn-sm">
              <Download size={15} />
              <span>Export Leads CSV</span>
            </button>
          )}
        </div>
      </div>

      {/* Report Tabs Bar */}
      <div style={{ display: 'flex', gap: 10, borderBottom: '1px solid #e2e8f0', paddingBottom: 2 }}>
        {[
          { id: 'sales', label: 'Sales Performance', icon: DollarSign },
          { id: 'revenue', label: 'Revenue Trends', icon: TrendingUp },
          { id: 'leads', label: 'Lead Conversion Analysis', icon: Users },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeReportTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveReportTab(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 18px',
                border: 'none',
                backgroundColor: 'transparent',
                borderBottom: isActive ? '2px solid #4f46e5' : '2px solid transparent',
                color: isActive ? '#4f46e5' : '#64748b',
                fontWeight: isActive ? 700 : 500,
                cursor: 'pointer',
                fontSize: '0.9375rem'
              }}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: SALES PERFORMANCE */}
      {activeReportTab === 'sales' && salesReport && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* KPI Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            <KpiCard
              title="Total Invoiced"
              value={formatCurrency(salesReport.summary?.total_sales || 0, currency)}
              subtext={`Across ${salesReport.summary?.total_invoices || 0} invoices`}
              icon={DollarSign}
              color="#4f46e5"
            />
            <KpiCard
              title="Total Collected"
              value={formatCurrency(salesReport.summary?.total_collected || 0, currency)}
              subtext="Settled & paid invoices"
              icon={CheckCircle}
              color="#10b981"
            />
            <KpiCard
              title="Outstanding Due"
              value={formatCurrency(salesReport.summary?.total_outstanding || 0, currency)}
              subtext="Unpaid & partial invoices"
              icon={TrendingUp}
              color="#f59e0b"
            />
          </div>

          {/* Breakdown Tables Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 20 }}>
            {/* By Status */}
            <div className="card" style={{ padding: '20px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: 12 }}>
                Invoicing by Payment Status
              </h3>
              <table style={{ width: '100%', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ color: '#64748b', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>
                    <th style={{ padding: '8px 0' }}>Status</th>
                    <th style={{ padding: '8px 0' }}>Count</th>
                    <th style={{ padding: '8px 0', textAlign: 'right' }}>Total Volume</th>
                  </tr>
                </thead>
                <tbody>
                  {(salesReport.byStatus || []).map(s => (
                    <tr key={s.status} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '10px 0', fontWeight: 600 }}>{s.status}</td>
                      <td style={{ padding: '10px 0', color: '#64748b' }}>{s.count}</td>
                      <td style={{ padding: '10px 0', textAlign: 'right', fontWeight: 700, color: '#0f172a' }}>
                        {formatCurrency(s.total, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Top 10 Customers */}
            <div className="card" style={{ padding: '20px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: 12 }}>
                Top Customers by Revenue
              </h3>
              <table style={{ width: '100%', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ color: '#64748b', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>
                    <th style={{ padding: '8px 0' }}>Customer</th>
                    <th style={{ padding: '8px 0' }}>Invoices</th>
                    <th style={{ padding: '8px 0', textAlign: 'right' }}>Total Value</th>
                  </tr>
                </thead>
                <tbody>
                  {(salesReport.topCustomers || []).length === 0 ? (
                    <tr><td colSpan={3} style={{ padding: '20px', textAlign: 'center', color: '#94a3b8' }}>No customer sales data.</td></tr>
                  ) : (
                    salesReport.topCustomers.map(c => (
                      <tr key={c.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '10px 0' }}>
                          <strong style={{ color: '#0f172a' }}>{c.name}</strong>
                          {c.company && <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{c.company}</div>}
                        </td>
                        <td style={{ padding: '10px 0', color: '#64748b' }}>{c.invoices_count}</td>
                        <td style={{ padding: '10px 0', textAlign: 'right', fontWeight: 700, color: '#4f46e5' }}>
                          {formatCurrency(c.total_spent, currency)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: REVENUE TRENDS */}
      {activeReportTab === 'revenue' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>
              Monthly Revenue Performance
            </h3>
            <span style={{ fontSize: '0.8125rem', color: '#64748b' }}>
              Historical comparison between total amounts billed and successfully collected payments
            </span>

            <div style={{ width: '100%', height: 320, marginTop: 20 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueReport} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} tickFormatter={(v) => `$${v}`} />
                  <Tooltip
                    formatter={(val) => [formatCurrency(val, currency), '']}
                    contentStyle={{ backgroundColor: '#ffffff', borderRadius: 8, border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                  />
                  <Legend />
                  <Bar dataKey="revenue" name="Paid Revenue" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="invoiced" name="Total Invoiced" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Monthly Details Table */}
          <div className="card" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: 12 }}>
              Monthly Ledger Summary
            </h3>
            <table style={{ width: '100%', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ color: '#64748b', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>
                  <th style={{ padding: '8px 12px' }}>Month</th>
                  <th style={{ padding: '8px 12px' }}>Invoices</th>
                  <th style={{ padding: '8px 12px' }}>Total Invoiced</th>
                  <th style={{ padding: '8px 12px', textAlign: 'right' }}>Collected Revenue</th>
                </tr>
              </thead>
              <tbody>
                {revenueReport.length === 0 ? (
                  <tr><td colSpan={4} style={{ padding: '20px', textAlign: 'center', color: '#94a3b8' }}>No recorded monthly invoices.</td></tr>
                ) : (
                  revenueReport.map(r => (
                    <tr key={r.month} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '10px 12px', fontWeight: 600 }}>{r.month}</td>
                      <td style={{ padding: '10px 12px', color: '#64748b' }}>{r.invoice_count}</td>
                      <td style={{ padding: '10px 12px', color: '#475569' }}>{formatCurrency(r.invoiced, currency)}</td>
                      <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 700, color: '#10b981' }}>
                        {formatCurrency(r.revenue, currency)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: LEADS CONVERSION ANALYSIS */}
      {activeReportTab === 'leads' && leadsReport && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Conversion KPIs */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            <KpiCard
              title="Total Leads"
              value={leadsReport.totalLeads}
              subtext="Total captured opportunities"
              icon={Users}
              color="#4f46e5"
            />
            <KpiCard
              title="Closed Won"
              value={leadsReport.wonLeads}
              subtext="Successful conversions"
              icon={CheckCircle}
              color="#10b981"
            />
            <KpiCard
              title="Conversion Rate"
              value={`${leadsReport.conversionRate}%`}
              subtext="Won / Total Leads percentage"
              icon={PieChartIcon}
              color="#06b6d4"
            />
          </div>

          {/* Donut Chart & Breakdown Table */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 20 }}>
            {/* Donut Breakdown */}
            <div className="card" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>
                Pipeline Stage Breakdown Donut
              </h3>
              <span style={{ fontSize: '0.8125rem', color: '#64748b' }}>
                Distribution of prospects by conversion milestone
              </span>

              <div style={{ width: '100%', height: 280, marginTop: 10 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={leadsReport.stageBreakdown}
                      dataKey="count"
                      nameKey="stage"
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={95}
                      paddingAngle={3}
                    >
                      {(leadsReport.stageBreakdown || []).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={STAGE_DONUT_COLORS[index % STAGE_DONUT_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val, name, props) => [`${val} (${props.payload.percentage}%)`, name]}
                      contentStyle={{ backgroundColor: '#ffffff', borderRadius: 8, border: '1px solid #e2e8f0' }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Conversion Details Table */}
            <div className="card" style={{ padding: '20px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: 12 }}>
                Stage Conversion Metrics
              </h3>
              <table style={{ width: '100%', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ color: '#64748b', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>
                    <th style={{ padding: '8px 0' }}>Stage</th>
                    <th style={{ padding: '8px 0' }}>Count</th>
                    <th style={{ padding: '8px 0', textAlign: 'right' }}>% of Total</th>
                  </tr>
                </thead>
                <tbody>
                  {(leadsReport.stageBreakdown || []).map((s, idx) => (
                    <tr key={s.stage} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '10px 0', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: STAGE_DONUT_COLORS[idx % STAGE_DONUT_COLORS.length] }} />
                        <span>{s.stage}</span>
                      </td>
                      <td style={{ padding: '10px 0', color: '#475569' }}>{s.count}</td>
                      <td style={{ padding: '10px 0', textAlign: 'right', fontWeight: 700, color: '#0f172a' }}>
                        {s.percentage}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
