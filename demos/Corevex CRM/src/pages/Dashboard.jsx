import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Building2,
  TrendingUp,
  DollarSign,
  AlertCircle,
  ArrowRight,
  Clock,
  CheckCircle2,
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
import KpiCard from '../components/KpiCard';
import api from '../utils/api';
import { formatCurrency, formatDateTime, formatDate } from '../utils/formatters';

const STAGE_COLORS = {
  'New': '#818cf8',
  'Contacted': '#38bdf8',
  'Qualified': '#fbbf24',
  'Proposal': '#a78bfa',
  'Negotiation': '#fb923c',
  'Won': '#34d399',
  'Lost': '#f87171'
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    totalLeads: 0,
    totalCustomers: 0,
    openDealsCount: 0,
    openDealsValue: 0,
    monthRevenue: 0,
    overdueTasksCount: 0,
  });
  const [pipelineData, setPipelineData] = useState([]);
  const [revenueData, setRevenueData] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [overdueTasks, setOverdueTasks] = useState([]);
  const [currency, setCurrency] = useState('USD');

  const loadDashboardData = async () => {
    try {
      const [
        leads,
        customers,
        deals,
        invoices,
        tasks,
        activities,
        settings
      ] = await Promise.all([
        api.invoke('leads:getAll'),
        api.invoke('customers:getAll'),
        api.invoke('deals:getAll'),
        api.invoke('invoices:getAll'),
        api.invoke('tasks:getAll'),
        api.invoke('activityLog:getAll', 15),
        api.invoke('settings:getAll')
      ]);

      const curr = settings?.currency || 'USD';
      setCurrency(curr);

      // KPI Calculations
      const totalLeads = leads ? leads.length : 0;
      const totalCustomers = customers ? customers.length : 0;

      // Open deals: stage not Won and not Lost
      const openDeals = (deals || []).filter(d => d.stage !== 'Won' && d.stage !== 'Lost');
      const openDealsCount = openDeals.length;
      const openDealsValue = openDeals.reduce((sum, d) => sum + (parseFloat(d.value) || 0), 0);

      // Month revenue (Paid invoices in current YYYY-MM)
      const currentMonthStr = new Date().toISOString().slice(0, 7);
      const monthRevenue = (invoices || [])
        .filter(i => i.status === 'Paid' && i.date && i.date.startsWith(currentMonthStr))
        .reduce((sum, i) => sum + (parseFloat(i.total) || 0), 0);

      // Overdue tasks
      const todayStr = new Date().toISOString().split('T')[0];
      const overdue = (tasks || []).filter(t => t.due_date && t.due_date < todayStr && t.status !== 'Completed');
      const overdueTasksCount = overdue.length;
      setOverdueTasks(overdue);

      setMetrics({
        totalLeads,
        totalCustomers,
        openDealsCount,
        openDealsValue,
        monthRevenue,
        overdueTasksCount
      });

      // Pipeline stage distribution
      const stages = ['New', 'Contacted', 'Qualified', 'Proposal', 'Negotiation', 'Won', 'Lost'];
      const countsByStage = {};
      stages.forEach(s => countsByStage[s] = 0);
      (leads || []).forEach(l => {
        if (countsByStage[l.status] !== undefined) countsByStage[l.status]++;
      });
      const pipeChart = stages.map(stage => ({
        name: stage,
        count: countsByStage[stage] || 0
      }));
      setPipelineData(pipeChart);

      // Revenue Trend: Aggregate paid invoices by month
      const monthlyMap = {};
      (invoices || []).forEach(inv => {
        if (!inv.date) return;
        const m = inv.date.slice(0, 7);
        if (!monthlyMap[m]) monthlyMap[m] = { month: m, revenue: 0, invoiced: 0 };
        monthlyMap[m].invoiced += parseFloat(inv.total) || 0;
        if (inv.status === 'Paid') {
          monthlyMap[m].revenue += parseFloat(inv.total) || 0;
        }
      });
      const sortedMonths = Object.keys(monthlyMap).sort();
      const revChart = sortedMonths.slice(-6).map(m => monthlyMap[m]);
      setRevenueData(revChart.length > 0 ? revChart : [{ month: currentMonthStr, revenue: 0, invoiced: 0 }]);

      setRecentActivities(activities || []);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
    const handleDataChanged = () => loadDashboardData();
    window.addEventListener('crm:data-changed', handleDataChanged);
    return () => window.removeEventListener('crm:data-changed', handleDataChanged);
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Top Welcome Title */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.625rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
            Dashboard
          </h1>
          <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
            Live overview of your sales pipeline, revenue metrics, and pending tasks.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => navigate('/leads')} className="btn btn-secondary btn-sm">
            View Pipeline
          </button>
          <button onClick={() => navigate('/invoices')} className="btn btn-primary btn-sm">
            Create Invoice
          </button>
        </div>
      </div>

      {/* Prominent Overdue Task Alert Banner (if any) */}
      {metrics.overdueTasksCount > 0 && (
        <div
          className="card"
          style={{
            backgroundColor: '#fef2f2',
            borderColor: '#fecaca',
            padding: '14px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderLeft: '4px solid #ef4444'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <AlertCircle size={22} color="#dc2626" />
            <div>
              <strong style={{ color: '#991b1b', fontSize: '0.9375rem' }}>
                {metrics.overdueTasksCount} Overdue Task{metrics.overdueTasksCount > 1 ? 's' : ''} Require Immediate Attention
              </strong>
              <div style={{ color: '#b91c1c', fontSize: '0.8125rem' }}>
                {overdueTasks.slice(0, 2).map(t => t.title).join(' • ')}
                {overdueTasks.length > 2 ? ` and ${overdueTasks.length - 2} more` : ''}
              </div>
            </div>
          </div>
          <button
            onClick={() => navigate('/tasks')}
            className="btn btn-danger btn-sm"
            style={{ fontWeight: 600 }}
          >
            Review Tasks
          </button>
        </div>
      )}

      {/* Real-time KPI Cards Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 16
        }}
      >
        <KpiCard
          title="Total Leads"
          value={metrics.totalLeads}
          subtext="Prospects in pipeline"
          icon={Users}
          color="#4f46e5"
          onClick={() => navigate('/leads')}
        />
        <KpiCard
          title="Total Customers"
          value={metrics.totalCustomers}
          subtext="Active business accounts"
          icon={Building2}
          color="#059669"
          onClick={() => navigate('/customers')}
        />
        <KpiCard
          title="Open Deals"
          value={metrics.openDealsCount}
          subtext={`${formatCurrency(metrics.openDealsValue, currency)} in pipeline`}
          icon={TrendingUp}
          color="#d97706"
          onClick={() => navigate('/deals')}
        />
        <KpiCard
          title="Revenue (This Month)"
          value={formatCurrency(metrics.monthRevenue, currency)}
          subtext="Collected paid invoices"
          icon={DollarSign}
          color="#10b981"
          onClick={() => navigate('/invoices')}
        />
        <KpiCard
          title="Overdue Tasks"
          value={metrics.overdueTasksCount}
          subtext={metrics.overdueTasksCount === 0 ? 'All tasks on schedule' : 'Needs attention'}
          icon={AlertCircle}
          color={metrics.overdueTasksCount > 0 ? '#ef4444' : '#64748b'}
          onClick={() => navigate('/tasks')}
        />
      </div>

      {/* Charts Section */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 20 }}>
        {/* Revenue Trend Chart */}
        <div className="card" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>Revenue Trend</h3>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Paid revenue & invoiced volume by month</span>
            </div>
            <button onClick={() => navigate('/reports')} className="btn btn-secondary btn-sm">
              Full Report
            </button>
          </div>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} tickFormatter={(v) => `$${v}`} />
                <Tooltip
                  formatter={(val) => [formatCurrency(val, currency), '']}
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: 8, border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="revenue" name="Paid Revenue" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                <Bar dataKey="invoiced" name="Total Invoiced" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Lead Pipeline Distribution */}
        <div className="card" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>Pipeline Distribution</h3>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Active leads across 7 stages</span>
            </div>
          </div>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pipelineData} layout="vertical" margin={{ top: 5, right: 20, left: 25, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis type="category" dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} width={75} />
                <Tooltip
                  formatter={(val) => [`${val} Leads`, 'Count']}
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: 8, border: '1px solid #e2e8f0' }}
                />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {pipelineData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={STAGE_COLORS[entry.name] || '#6366f1'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity Feed */}
      <div className="card" style={{ padding: '22px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>Recent Activity Feed</h3>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Local audit log of CRM actions</span>
          </div>
        </div>

        {recentActivities.length === 0 ? (
          <div style={{ padding: '32px', textAlign: 'center', color: '#94a3b8', fontSize: '0.875rem' }}>
            No activity recorded yet. Create leads, customers, or invoices to see live updates.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {recentActivities.slice(0, 10).map((act) => (
              <div
                key={act.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  backgroundColor: '#f8fafc',
                  borderRadius: 8,
                  border: '1px solid #f1f5f9'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      backgroundColor: '#e0e7ff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#4f46e5'
                    }}
                  >
                    <CheckCircle2 size={15} />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1e293b' }}>
                      {act.description}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      Type: <code style={{ color: '#4f46e5', background: '#eef2ff', padding: '1px 4px', borderRadius: 4 }}>{act.type}</code>
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.75rem', color: '#94a3b8' }}>
                  <Clock size={12} />
                  <span>{formatDateTime(act.created_at)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
