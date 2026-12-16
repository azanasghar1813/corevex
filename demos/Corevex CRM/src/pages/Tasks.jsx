import React, { useState, useEffect } from 'react';
import {
  CheckSquare,
  Plus,
  Search,
  AlertCircle,
  Clock,
  CheckCircle2,
  Calendar,
  Edit2,
  Trash2,
  Bell,
  Link as LinkIcon
} from 'lucide-react';
import api from '../utils/api';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { formatDate } from '../utils/formatters';
import toast from 'react-hot-toast';

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'overdue', 'Pending', 'In Progress', 'Completed'
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');

  // Related entities for linking polymorphic tasks
  const [leads, setLeads] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [deals, setDeals] = useState([]);

  // Add / Edit Modal
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    due_date: '',
    status: 'Pending',
    priority: 'Medium',
    related_type: '',
    related_id: ''
  });

  const todayStr = new Date().toISOString().split('T')[0];

  const loadTasks = async () => {
    try {
      setLoading(true);
      const [taskData, leadData, custData, dealData] = await Promise.all([
        api.invoke('tasks:getAll', {
          search,
          priority: priorityFilter !== 'All' ? priorityFilter : undefined,
          status: ['Pending', 'In Progress', 'Completed'].includes(activeTab) ? activeTab : undefined,
          overdue: activeTab === 'overdue' ? true : undefined
        }),
        api.invoke('leads:getAll'),
        api.invoke('customers:getAll'),
        api.invoke('deals:getAll'),
      ]);

      const loadedTasks = taskData || [];
      setTasks(loadedTasks);
      setLeads(leadData || []);
      setCustomers(custData || []);
      setDeals(dealData || []);

      // Check for overdue tasks and fire native OS notification if any exist
      const overdueList = loadedTasks.filter(t => t.due_date && t.due_date < todayStr && t.status !== 'Completed');
      if (overdueList.length > 0 && activeTab === 'overdue') {
        api.invoke('notify', 'CoreVex CRM: Overdue Tasks Alert', `You have ${overdueList.length} overdue task(s) needing attention.`);
      }
    } catch (err) {
      toast.error('Failed to load tasks: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, [activeTab, priorityFilter, search]);

  const handleOpenCreate = () => {
    setEditingTask(null);
    setFormData({
      title: '',
      description: '',
      due_date: todayStr,
      status: 'Pending',
      priority: 'Medium',
      related_type: '',
      related_id: ''
    });
    setIsFormOpen(true);
  };

  const handleOpenEdit = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title || '',
      description: task.description || '',
      due_date: task.due_date || '',
      status: task.status || 'Pending',
      priority: task.priority || 'Medium',
      related_type: task.related_type || '',
      related_id: task.related_id || ''
    });
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast.error('Task Title is required');
      return;
    }

    try {
      const payload = {
        ...formData,
        related_type: formData.related_type || null,
        related_id: formData.related_id ? parseInt(formData.related_id, 10) : null
      };

      if (editingTask) {
        await api.invoke('tasks:update', editingTask.id, payload);
        toast.success(`Task "${formData.title}" updated`);
      } else {
        await api.invoke('tasks:create', payload);
        toast.success(`Task "${formData.title}" created`);
      }
      setIsFormOpen(false);
      loadTasks();
      window.dispatchEvent(new CustomEvent('crm:data-changed'));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete task "${title}"?`)) return;
    try {
      await api.invoke('tasks:delete', id);
      toast.success('Task deleted');
      loadTasks();
      window.dispatchEvent(new CustomEvent('crm:data-changed'));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleToggleStatus = async (task) => {
    const nextStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
    try {
      await api.invoke('tasks:update', task.id, { ...task, status: nextStatus });
      toast.success(`Task marked as ${nextStatus}`);
      loadTasks();
      window.dispatchEvent(new CustomEvent('crm:data-changed'));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSendOverdueNotification = () => {
    const overdueCount = tasks.filter(t => t.due_date && t.due_date < todayStr && t.status !== 'Completed').length;
    api.invoke('notify', 'CoreVex CRM Task Reminder', `You have ${overdueCount} task(s) past their due date.`);
    toast.success('Native notification triggered');
  };

  // Helper to format related record name
  const getRelatedLabel = (type, id) => {
    if (!type || !id) return null;
    if (type === 'lead') {
      const l = leads.find(x => x.id === id);
      return l ? `Lead: ${l.name}` : `Lead #${id}`;
    }
    if (type === 'customer') {
      const c = customers.find(x => x.id === id);
      return c ? `Customer: ${c.name}` : `Customer #${id}`;
    }
    if (type === 'deal') {
      const d = deals.find(x => x.id === id);
      return d ? `Deal: ${d.title}` : `Deal #${id}`;
    }
    return `${type} #${id}`;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.625rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
            Task Management
          </h1>
          <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
            Track business deliverables, follow-ups, and customer-linked action items with native OS reminders.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={handleSendOverdueNotification} className="btn btn-secondary btn-sm" title="Test Native OS Notification">
            <Bell size={15} />
            <span>Notify Overdue</span>
          </button>
          <button onClick={handleOpenCreate} className="btn btn-primary btn-sm">
            <Plus size={15} />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {/* Tabs Bar */}
      <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid #e2e8f0', paddingBottom: 2 }}>
        {[
          { id: 'all', label: 'All Tasks' },
          { id: 'overdue', label: 'Overdue Alerts', alert: true },
          { id: 'Pending', label: 'Pending' },
          { id: 'In Progress', label: 'In Progress' },
          { id: 'Completed', label: 'Completed' }
        ].map(tab => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '8px 16px',
                border: 'none',
                backgroundColor: 'transparent',
                borderBottom: isActive ? '2px solid #4f46e5' : '2px solid transparent',
                color: isActive ? '#4f46e5' : tab.alert ? '#dc2626' : '#64748b',
                fontWeight: isActive ? 700 : 500,
                cursor: 'pointer',
                fontSize: '0.875rem',
                display: 'flex',
                alignItems: 'center',
                gap: 6
              }}
            >
              {tab.alert && <AlertCircle size={14} color="#dc2626" />}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Filter and Search Bar */}
      <div className="card" style={{ padding: '12px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ position: 'relative', width: 340 }}>
          <Search size={15} color="#94a3b8" style={{ position: 'absolute', left: 10, top: 10 }} />
          <input
            type="text"
            className="form-control"
            placeholder="Search tasks by title or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: 32, height: 36 }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: '0.8125rem', color: '#64748b' }}>Priority:</span>
          <select
            className="form-control"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            style={{ width: 130, height: 36 }}
          >
            <option value="All">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {/* Tasks Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase' }}>
              <th style={{ width: 44, padding: '12px 16px' }}>Done</th>
              <th style={{ padding: '12px 16px' }}>Task Title</th>
              <th style={{ padding: '12px 16px' }}>Linked Record</th>
              <th style={{ padding: '12px 16px' }}>Due Date</th>
              <th style={{ padding: '12px 16px' }}>Priority</th>
              <th style={{ padding: '12px 16px' }}>Status</th>
              <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: '36px', textAlign: 'center', color: '#94a3b8' }}>
                  No tasks found in this view.
                </td>
              </tr>
            ) : (
              tasks.map((task) => {
                const isOverdue = task.due_date && task.due_date < todayStr && task.status !== 'Completed';
                const relatedText = getRelatedLabel(task.related_type, task.related_id);
                return (
                  <tr key={task.id} style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: isOverdue ? '#fffbfb' : '#ffffff' }}>
                    <td style={{ padding: '12px 16px' }}>
                      <input
                        type="checkbox"
                        checked={task.status === 'Completed'}
                        onChange={() => handleToggleStatus(task)}
                        style={{ width: 16, height: 16, cursor: 'pointer', accentColor: '#4f46e5' }}
                      />
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ fontWeight: 600, color: task.status === 'Completed' ? '#94a3b8' : '#0f172a', textDecoration: task.status === 'Completed' ? 'line-through' : 'none' }}>
                        {task.title}
                      </div>
                      {task.description && (
                        <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 2 }}>
                          {task.description}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      {relatedText ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.75rem', backgroundColor: '#eef2ff', color: '#4338ca', padding: '2px 8px', borderRadius: 4, fontWeight: 600 }}>
                          <LinkIcon size={11} />
                          {relatedText}
                        </span>
                      ) : '-'}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      {task.due_date ? (
                        <span style={{ color: isOverdue ? '#dc2626' : '#475569', fontWeight: isOverdue ? 700 : 500, display: 'flex', alignItems: 'center', gap: 4 }}>
                          {isOverdue && <AlertCircle size={13} color="#dc2626" />}
                          {formatDate(task.due_date)}
                        </span>
                      ) : '-'}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <StatusBadge status={task.priority} />
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <StatusBadge status={task.status} />
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        <button
                          onClick={() => handleOpenEdit(task)}
                          className="btn btn-secondary btn-sm"
                          title="Edit"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => handleDelete(task.id, task.title)}
                          className="btn btn-danger btn-sm"
                          title="Delete"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Task Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingTask ? `Edit Task: ${editingTask.title}` : 'Create New Task'}
        maxWidth="600px"
      >
        <form onSubmit={handleFormSubmit}>
          <div className="form-group">
            <label className="form-label">Task Title <span className="required">*</span></label>
            <input
              className="form-control"
              required
              placeholder="e.g. Prepare quote presentation for Acme Corp"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description / Details</label>
            <textarea
              className="form-control"
              rows={3}
              placeholder="Specific checklist or notes for this task..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Due Date</label>
              <input
                type="date"
                className="form-control"
                value={formData.due_date}
                onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select
                className="form-control"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-control"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          {/* Polymorphic Linking */}
          <div style={{ padding: '14px', backgroundColor: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0', marginTop: 4 }}>
            <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#334155', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
              <LinkIcon size={14} color="#4f46e5" />
              <span>Link Task to CRM Record (Optional)</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 12 }}>
              <div>
                <select
                  className="form-control"
                  value={formData.related_type}
                  onChange={(e) => setFormData({ ...formData, related_type: e.target.value, related_id: '' })}
                >
                  <option value="">None (General Task)</option>
                  <option value="lead">Lead</option>
                  <option value="customer">Customer</option>
                  <option value="deal">Deal</option>
                </select>
              </div>
              <div>
                <select
                  className="form-control"
                  disabled={!formData.related_type}
                  value={formData.related_id}
                  onChange={(e) => setFormData({ ...formData, related_id: e.target.value })}
                >
                  <option value="">Select linked record...</option>
                  {formData.related_type === 'lead' && leads.map(l => (
                    <option key={l.id} value={l.id}>{l.name} {l.company ? `(${l.company})` : ''}</option>
                  ))}
                  {formData.related_type === 'customer' && customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name} {c.company ? `(${c.company})` : ''}</option>
                  ))}
                  {formData.related_type === 'deal' && deals.map(d => (
                    <option key={d.id} value={d.id}>{d.title} (${d.value})</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <button type="button" onClick={() => setIsFormOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingTask ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
