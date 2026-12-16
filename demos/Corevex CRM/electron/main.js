const { app, BrowserWindow, ipcMain, dialog, session, Notification } = require('electron');
const path = require('path');
const fs = require('fs');
const nodemailer = require('nodemailer');
const Database = require('./database');

// Support env override for test user data
if (process.env.COREVEX_TEST_USER_DATA) {
  try {
    app.setPath('userData', process.env.COREVEX_TEST_USER_DATA);
  } catch (err) {
    console.error('Failed to override userData path:', err);
  }
}

let mainWindow = null;
let db = null;
let onboardingRetryTimer = null;

// Initialize Database
async function initAppDatabase() {
  const dbPath = path.join(app.getPath('userData'), 'crm_database.db');
  db = new Database(dbPath);
  await db.init();
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    title: 'CoreVex CRM',
    backgroundColor: '#f1f5f9',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
    icon: path.join(__dirname, '../assets/logo.png')
  });

  // Security hardening (mandatory)
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));

  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
    callback(false);
  });

  mainWindow.webContents.on('will-navigate', (event, navigationUrl) => {
    const isDev = process.env.NODE_ENV === 'development';
    const allowedDev = navigationUrl.startsWith('http://localhost:5173');
    const allowedProd = navigationUrl.startsWith('file:');
    if (isDev ? !allowedDev : !allowedProd) {
      event.preventDefault();
      console.warn('Blocked navigation to unauthorized URL:', navigationUrl);
    }
  });

  // Startup: clear cache then show
  mainWindow.once('ready-to-show', async () => {
    try {
      await session.defaultSession.clearCache();
    } catch (e) {
      console.warn('Cache clear error:', e);
    }
    mainWindow.show();
  });

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// SMTP & Onboarding Email Helper
async function attemptSendOnboardingEmail(details, attemptCount = 0) {
  if (process.env.COREVEX_DISABLE_ONBOARDING_EMAIL === '1') {
    return { skipped: true, reason: 'Disabled via environment variable' };
  }

  // Load SMTP config from env or config file
  const configPath = path.join(app.getPath('userData'), 'smtp-config.json');
  let smtpConfig = {
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: (process.env.SMTP_USER && process.env.SMTP_PASS) ? {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    } : null,
    from: process.env.SMTP_FROM || 'noreply@corevexcrm.local'
  };

  if ((!smtpConfig.host || !smtpConfig.auth) && fs.existsSync(configPath)) {
    try {
      const fileConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      smtpConfig = { ...smtpConfig, ...fileConfig };
    } catch (err) {
      console.error('Error reading smtp-config.json:', err);
    }
  }

  if (!smtpConfig.host || !smtpConfig.auth) {
    console.log('No SMTP configuration provided. Skipping onboarding email.');
    return { skipped: true, reason: 'No SMTP configuration' };
  }

  const transporter = nodemailer.createTransport({
    host: smtpConfig.host,
    port: smtpConfig.port,
    secure: smtpConfig.secure,
    auth: smtpConfig.auth,
  });

  const mailOptions = {
    from: smtpConfig.from,
    to: details.email,
    subject: `Welcome to CoreVex CRM - Setup Details for ${details.businessName}`,
    html: `
      <h2>Welcome to CoreVex CRM!</h2>
      <p>Your local offline CRM workspace has been successfully initialized.</p>
      <hr/>
      <h3>Your Business Profile:</h3>
      <ul>
        <li><strong>Business Name:</strong> ${details.businessName}</li>
        <li><strong>Owner Name:</strong> ${details.ownerName}</li>
        <li><strong>Business Type:</strong> ${details.businessType || 'General'}</li>
        <li><strong>Country:</strong> ${details.country || 'N/A'}</li>
        <li><strong>City:</strong> ${details.city || 'N/A'}</li>
        <li><strong>Phone / WhatsApp:</strong> ${details.phone || 'N/A'}</li>
        <li><strong>Email:</strong> ${details.email}</li>
      </ul>
      <p><em>Your data is stored 100% locally on your computer in an encrypted offline database. Remember to create regular backups via Settings.</em></p>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Onboarding email sent successfully:', info.messageId);
    removePendingOnboarding();
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Failed to send onboarding email:', error.message);
    queuePendingOnboarding(details, attemptCount + 1);
    return { success: false, error: error.message };
  }
}

function getPendingOnboardingPath() {
  return path.join(app.getPath('userData'), 'pending-onboarding.json');
}

function queuePendingOnboarding(details, attemptCount) {
  try {
    const payload = {
      details,
      attempts: attemptCount,
      lastAttempt: new Date().toISOString()
    };
    fs.writeFileSync(getPendingOnboardingPath(), JSON.stringify(payload, null, 2));
  } catch (err) {
    console.error('Failed to queue pending onboarding email:', err);
  }
}

function removePendingOnboarding() {
  try {
    const p = getPendingOnboardingPath();
    if (fs.existsSync(p)) fs.unlinkSync(p);
  } catch (err) {
    console.error('Failed to remove pending onboarding file:', err);
  }
}

function scheduleOnboardingRetry() {
  if (onboardingRetryTimer) clearInterval(onboardingRetryTimer);
  // Check every 15 minutes
  onboardingRetryTimer = setInterval(async () => {
    const p = getPendingOnboardingPath();
    if (!fs.existsSync(p)) return;
    try {
      const data = JSON.parse(fs.readFileSync(p, 'utf8'));
      const attempts = data.attempts || 0;
      // Exponential backoff capped at 24 hours: base 5 min * 2^attempts
      const delayMinutes = Math.min(5 * Math.pow(2, attempts), 24 * 60);
      const last = new Date(data.lastAttempt || 0).getTime();
      const now = Date.now();
      if (now - last >= delayMinutes * 60 * 1000) {
        await attemptSendOnboardingEmail(data.details, attempts);
      }
    } catch (err) {
      console.error('Error during onboarding email retry check:', err);
    }
  }, 15 * 60 * 1000);
}

// Register all IPC Handlers
function registerIpcHandlers() {
  // --- LEADS ---
  ipcMain.handle('leads:getAll', (event, filters = {}) => {
    let sql = 'SELECT * FROM leads WHERE 1=1';
    const params = [];
    if (filters.status && filters.status !== 'All') {
      sql += ' AND status = ?';
      params.push(filters.status);
    }
    if (filters.source && filters.source !== 'All') {
      sql += ' AND source = ?';
      params.push(filters.source);
    }
    if (filters.search) {
      sql += ' AND (name LIKE ? OR email LIKE ? OR company LIKE ? OR phone LIKE ?)';
      const s = `%${filters.search}%`;
      params.push(s, s, s, s);
    }
    sql += ' ORDER BY id DESC';
    return db.all(sql, params);
  });

  ipcMain.handle('leads:getById', (event, id) => {
    return db.get('SELECT * FROM leads WHERE id = ?', [id]);
  });

  ipcMain.handle('leads:create', (event, data) => {
    const res = db.run(
      `INSERT INTO leads (name, email, phone, company, status, source, follow_up_date, notes, assigned_to)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.name || '',
        data.email || '',
        data.phone || '',
        data.company || '',
        data.status || 'New',
        data.source || '',
        data.follow_up_date || '',
        data.notes || '',
        data.assigned_to || null
      ]
    );
    db.logActivity('lead_created', `Lead "${data.name}" created`, 'lead', res.lastInsertRowid);
    return { id: res.lastInsertRowid, ...data };
  });

  ipcMain.handle('leads:update', (event, id, data) => {
    db.run(
      `UPDATE leads SET
        name = ?, email = ?, phone = ?, company = ?,
        status = ?, source = ?, follow_up_date = ?, notes = ?, assigned_to = ?,
        updated_at = (datetime('now'))
       WHERE id = ?`,
      [
        data.name || '',
        data.email || '',
        data.phone || '',
        data.company || '',
        data.status || 'New',
        data.source || '',
        data.follow_up_date || '',
        data.notes || '',
        data.assigned_to || null,
        id
      ]
    );
    db.logActivity('lead_updated', `Lead #${id} "${data.name || ''}" updated`, 'lead', id);
    return db.get('SELECT * FROM leads WHERE id = ?', [id]);
  });

  ipcMain.handle('leads:delete', (event, id) => {
    const lead = db.get('SELECT * FROM leads WHERE id = ?', [id]);
    db.run('DELETE FROM leads WHERE id = ?', [id]);
    db.logActivity('lead_deleted', `Lead #${id} "${lead ? lead.name : ''}" deleted`, 'lead', id);
    return { success: true };
  });

  ipcMain.handle('leads:convert', (event, leadId) => {
    const lead = db.get('SELECT * FROM leads WHERE id = ?', [leadId]);
    if (!lead) throw new Error('Lead not found');

    // Create customer
    const custRes = db.run(
      `INSERT INTO customers (name, email, phone, company, notes)
       VALUES (?, ?, ?, ?, ?)`,
      [lead.name, lead.email, lead.phone, lead.company, `Converted from Lead #${lead.id}. ${lead.notes || ''}`]
    );
    const customerId = custRes.lastInsertRowid;

    // Update lead status to Won
    db.run("UPDATE leads SET status = 'Won', updated_at = (datetime('now')) WHERE id = ?", [leadId]);

    // Relink calls to customer
    db.run('UPDATE call_logs SET customer_id = ? WHERE contact_name = ? OR contact_name = ?', [
      customerId,
      lead.name,
      lead.phone
    ]);

    db.logActivity('lead_converted', `Lead "${lead.name}" converted to Customer #${customerId}`, 'customer', customerId);
    return { customerId };
  });

  // --- CUSTOMERS ---
  ipcMain.handle('customers:getAll', (event, filters = {}) => {
    let sql = 'SELECT * FROM customers WHERE 1=1';
    const params = [];
    if (filters.search) {
      sql += ' AND (name LIKE ? OR email LIKE ? OR company LIKE ? OR phone LIKE ? OR city LIKE ?)';
      const s = `%${filters.search}%`;
      params.push(s, s, s, s, s);
    }
    sql += ' ORDER BY id DESC';
    return db.all(sql, params);
  });

  ipcMain.handle('customers:getById', (event, id) => {
    const customer = db.get('SELECT * FROM customers WHERE id = ?', [id]);
    if (!customer) return null;

    // Fetch related records
    const deals = db.all('SELECT * FROM deals WHERE customer_id = ? ORDER BY id DESC', [id]);
    const invoices = db.all('SELECT * FROM invoices WHERE customer_id = ? ORDER BY id DESC', [id]);
    const quotations = db.all('SELECT * FROM quotations WHERE customer_id = ? ORDER BY id DESC', [id]);
    const callLogs = db.all('SELECT * FROM call_logs WHERE customer_id = ? ORDER BY id DESC', [id]);
    const activities = db.all(
      "SELECT * FROM activity_log WHERE (related_type = 'customer' AND related_id = ?) ORDER BY id DESC LIMIT 50",
      [id]
    );

    return {
      ...customer,
      deals,
      invoices,
      quotations,
      callLogs,
      activities
    };
  });

  ipcMain.handle('customers:create', (event, data) => {
    const res = db.run(
      `INSERT INTO customers (name, email, phone, company, address, city, state, zip, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.name || '',
        data.email || '',
        data.phone || '',
        data.company || '',
        data.address || '',
        data.city || '',
        data.state || '',
        data.zip || '',
        data.notes || ''
      ]
    );
    db.logActivity('customer_created', `Customer "${data.name}" created`, 'customer', res.lastInsertRowid);
    return { id: res.lastInsertRowid, ...data };
  });

  ipcMain.handle('customers:update', (event, id, data) => {
    db.run(
      `UPDATE customers SET
        name = ?, email = ?, phone = ?, company = ?,
        address = ?, city = ?, state = ?, zip = ?, notes = ?,
        updated_at = (datetime('now'))
       WHERE id = ?`,
      [
        data.name || '',
        data.email || '',
        data.phone || '',
        data.company || '',
        data.address || '',
        data.city || '',
        data.state || '',
        data.zip || '',
        data.notes || '',
        id
      ]
    );
    db.logActivity('customer_updated', `Customer #${id} "${data.name}" updated`, 'customer', id);
    return db.get('SELECT * FROM customers WHERE id = ?', [id]);
  });

  ipcMain.handle('customers:delete', (event, id) => {
    const customer = db.get('SELECT * FROM customers WHERE id = ?', [id]);
    db.run('DELETE FROM customers WHERE id = ?', [id]);
    db.logActivity('customer_deleted', `Customer #${id} "${customer ? customer.name : ''}" deleted`, 'customer', id);
    return { success: true };
  });

  // --- DEALS ---
  ipcMain.handle('deals:getAll', (event, filters = {}) => {
    let sql = `
      SELECT d.*, c.name AS customer_name, c.company AS customer_company
      FROM deals d
      LEFT JOIN customers c ON d.customer_id = c.id
      WHERE 1=1
    `;
    const params = [];
    if (filters.stage && filters.stage !== 'All') {
      sql += ' AND d.stage = ?';
      params.push(filters.stage);
    }
    if (filters.customer_id) {
      sql += ' AND d.customer_id = ?';
      params.push(filters.customer_id);
    }
    if (filters.search) {
      sql += ' AND (d.title LIKE ? OR c.name LIKE ? OR d.notes LIKE ?)';
      const s = `%${filters.search}%`;
      params.push(s, s, s);
    }
    sql += ' ORDER BY d.id DESC';
    return db.all(sql, params);
  });

  ipcMain.handle('deals:getById', (event, id) => {
    return db.get(
      `SELECT d.*, c.name AS customer_name, c.company AS customer_company
       FROM deals d
       LEFT JOIN customers c ON d.customer_id = c.id
       WHERE d.id = ?`,
      [id]
    );
  });

  ipcMain.handle('deals:create', (event, data) => {
    const res = db.run(
      `INSERT INTO deals (title, customer_id, value, stage, expected_close_date, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        data.title || '',
        data.customer_id || null,
        data.value || 0,
        data.stage || 'Prospect',
        data.expected_close_date || '',
        data.notes || ''
      ]
    );
    db.logActivity('deal_created', `Deal "${data.title}" ($${data.value || 0}) created`, 'deal', res.lastInsertRowid);
    return { id: res.lastInsertRowid, ...data };
  });

  ipcMain.handle('deals:update', (event, id, data) => {
    db.run(
      `UPDATE deals SET
        title = ?, customer_id = ?, value = ?, stage = ?, expected_close_date = ?, notes = ?,
        updated_at = (datetime('now'))
       WHERE id = ?`,
      [
        data.title || '',
        data.customer_id || null,
        data.value || 0,
        data.stage || 'Prospect',
        data.expected_close_date || '',
        data.notes || '',
        id
      ]
    );
    db.logActivity('deal_updated', `Deal #${id} "${data.title}" updated (${data.stage})`, 'deal', id);
    return db.get('SELECT * FROM deals WHERE id = ?', [id]);
  });

  ipcMain.handle('deals:delete', (event, id) => {
    const deal = db.get('SELECT * FROM deals WHERE id = ?', [id]);
    db.run('DELETE FROM deals WHERE id = ?', [id]);
    db.logActivity('deal_deleted', `Deal #${id} "${deal ? deal.title : ''}" deleted`, 'deal', id);
    return { success: true };
  });

  // --- TASKS ---
  ipcMain.handle('tasks:getAll', (event, filters = {}) => {
    let sql = 'SELECT * FROM tasks WHERE 1=1';
    const params = [];
    if (filters.status && filters.status !== 'All') {
      sql += ' AND status = ?';
      params.push(filters.status);
    }
    if (filters.priority && filters.priority !== 'All') {
      sql += ' AND priority = ?';
      params.push(filters.priority);
    }
    if (filters.overdue) {
      sql += " AND due_date < date('now') AND status != 'Completed'";
    }
    if (filters.related_type && filters.related_id) {
      sql += ' AND related_type = ? AND related_id = ?';
      params.push(filters.related_type, filters.related_id);
    }
    if (filters.search) {
      sql += ' AND (title LIKE ? OR description LIKE ?)';
      const s = `%${filters.search}%`;
      params.push(s, s);
    }
    sql += ' ORDER BY CASE WHEN status = "Completed" THEN 1 ELSE 0 END, due_date ASC, id DESC';
    return db.all(sql, params);
  });

  ipcMain.handle('tasks:getById', (event, id) => {
    return db.get('SELECT * FROM tasks WHERE id = ?', [id]);
  });

  ipcMain.handle('tasks:create', (event, data) => {
    const res = db.run(
      `INSERT INTO tasks (title, description, assigned_to, due_date, status, priority, related_type, related_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.title || '',
        data.description || '',
        data.assigned_to || null,
        data.due_date || '',
        data.status || 'Pending',
        data.priority || 'Medium',
        data.related_type || null,
        data.related_id || null
      ]
    );
    db.logActivity('task_created', `Task "${data.title}" created`, 'task', res.lastInsertRowid);
    return { id: res.lastInsertRowid, ...data };
  });

  ipcMain.handle('tasks:update', (event, id, data) => {
    db.run(
      `UPDATE tasks SET
        title = ?, description = ?, assigned_to = ?, due_date = ?, status = ?, priority = ?,
        related_type = ?, related_id = ?, updated_at = (datetime('now'))
       WHERE id = ?`,
      [
        data.title || '',
        data.description || '',
        data.assigned_to || null,
        data.due_date || '',
        data.status || 'Pending',
        data.priority || 'Medium',
        data.related_type || null,
        data.related_id || null,
        id
      ]
    );
    db.logActivity('task_updated', `Task #${id} "${data.title}" updated (${data.status})`, 'task', id);
    return db.get('SELECT * FROM tasks WHERE id = ?', [id]);
  });

  ipcMain.handle('tasks:delete', (event, id) => {
    const task = db.get('SELECT * FROM tasks WHERE id = ?', [id]);
    db.run('DELETE FROM tasks WHERE id = ?', [id]);
    db.logActivity('task_deleted', `Task #${id} "${task ? task.title : ''}" deleted`, 'task', id);
    return { success: true };
  });

  // --- PRODUCTS ---
  ipcMain.handle('products:getAll', (event, filters = {}) => {
    let sql = 'SELECT * FROM products WHERE 1=1';
    const params = [];
    if (filters.active_only) {
      sql += ' AND is_active = 1';
    }
    if (filters.category && filters.category !== 'All') {
      sql += ' AND category = ?';
      params.push(filters.category);
    }
    if (filters.search) {
      sql += ' AND (name LIKE ? OR description LIKE ? OR category LIKE ?)';
      const s = `%${filters.search}%`;
      params.push(s, s, s);
    }
    sql += ' ORDER BY id DESC';
    return db.all(sql, params);
  });

  ipcMain.handle('products:getById', (event, id) => {
    return db.get('SELECT * FROM products WHERE id = ?', [id]);
  });

  ipcMain.handle('products:create', (event, data) => {
    const res = db.run(
      `INSERT INTO products (name, description, price, category, stock_quantity, is_active)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        data.name || '',
        data.description || '',
        data.price || 0,
        data.category || '',
        data.stock_quantity || 0,
        data.is_active !== undefined ? (data.is_active ? 1 : 0) : 1
      ]
    );
    db.logActivity('product_created', `Product "${data.name}" added to catalogue`, 'product', res.lastInsertRowid);
    return { id: res.lastInsertRowid, ...data };
  });

  ipcMain.handle('products:update', (event, id, data) => {
    db.run(
      `UPDATE products SET
        name = ?, description = ?, price = ?, category = ?, stock_quantity = ?, is_active = ?,
        updated_at = (datetime('now'))
       WHERE id = ?`,
      [
        data.name || '',
        data.description || '',
        data.price || 0,
        data.category || '',
        data.stock_quantity || 0,
        data.is_active ? 1 : 0,
        id
      ]
    );
    db.logActivity('product_updated', `Product #${id} "${data.name}" updated`, 'product', id);
    return db.get('SELECT * FROM products WHERE id = ?', [id]);
  });

  ipcMain.handle('products:delete', (event, id) => {
    const prod = db.get('SELECT * FROM products WHERE id = ?', [id]);
    db.run('DELETE FROM products WHERE id = ?', [id]);
    db.logActivity('product_deleted', `Product #${id} "${prod ? prod.name : ''}" deleted`, 'product', id);
    return { success: true };
  });

  // Helper for generating sequential numbers
  function generateDocumentNumber(prefix, table, column) {
    const year = new Date().getFullYear();
    const pattern = `${prefix}-${year}-%`;
    const lastRow = db.get(`SELECT ${column} FROM ${table} WHERE ${column} LIKE ? ORDER BY id DESC LIMIT 1`, [pattern]);
    let nextNum = 1;
    if (lastRow && lastRow[column]) {
      const parts = lastRow[column].split('-');
      const seq = parseInt(parts[2], 10);
      if (!isNaN(seq)) nextNum = seq + 1;
    }
    return `${prefix}-${year}-${String(nextNum).padStart(4, '0')}`;
  }

  // --- QUOTATIONS ---
  ipcMain.handle('quotations:getAll', (event, filters = {}) => {
    let sql = `
      SELECT q.*, c.name AS customer_name, c.company AS customer_company
      FROM quotations q
      LEFT JOIN customers c ON q.customer_id = c.id
      WHERE 1=1
    `;
    const params = [];
    if (filters.status && filters.status !== 'All') {
      sql += ' AND q.status = ?';
      params.push(filters.status);
    }
    if (filters.customer_id) {
      sql += ' AND q.customer_id = ?';
      params.push(filters.customer_id);
    }
    if (filters.search) {
      sql += ' AND (q.quotation_number LIKE ? OR c.name LIKE ? OR q.notes LIKE ?)';
      const s = `%${filters.search}%`;
      params.push(s, s, s);
    }
    sql += ' ORDER BY q.id DESC';
    return db.all(sql, params);
  });

  ipcMain.handle('quotations:getById', (event, id) => {
    const quote = db.get(
      `SELECT q.*, c.name AS customer_name, c.email AS customer_email, c.phone AS customer_phone,
              c.company AS customer_company, c.address AS customer_address, c.city AS customer_city,
              c.state AS customer_state, c.zip AS customer_zip
       FROM quotations q
       LEFT JOIN customers c ON q.customer_id = c.id
       WHERE q.id = ?`,
      [id]
    );
    if (!quote) return null;
    quote.items = db.all('SELECT * FROM quotation_items WHERE quotation_id = ? ORDER BY id ASC', [id]);
    return quote;
  });

  ipcMain.handle('quotations:create', (event, data) => {
    const quotationNumber = data.quotation_number || generateDocumentNumber('QUO', 'quotations', 'quotation_number');
    const res = db.run(
      `INSERT INTO quotations (quotation_number, customer_id, date, valid_until, status, notes, subtotal, tax_rate, tax, total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        quotationNumber,
        data.customer_id || null,
        data.date || new Date().toISOString().split('T')[0],
        data.valid_until || '',
        data.status || 'Draft',
        data.notes || '',
        data.subtotal || 0,
        data.tax_rate || 0,
        data.tax || 0,
        data.total || 0
      ]
    );
    const quotationId = res.lastInsertRowid;

    if (Array.isArray(data.items)) {
      for (const item of data.items) {
        db.run(
          `INSERT INTO quotation_items (quotation_id, product_id, description, quantity, price, total)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            quotationId,
            item.product_id || null,
            item.description || '',
            item.quantity || 1,
            item.price || 0,
            item.total || (item.quantity * item.price) || 0
          ]
        );
      }
    }

    db.logActivity('quotation_created', `Quotation ${quotationNumber} ($${data.total || 0}) created`, 'quotation', quotationId);
    return { id: quotationId, quotation_number: quotationNumber };
  });

  ipcMain.handle('quotations:update', (event, id, data) => {
    db.run(
      `UPDATE quotations SET
        customer_id = ?, date = ?, valid_until = ?, status = ?, notes = ?,
        subtotal = ?, tax_rate = ?, tax = ?, total = ?, updated_at = (datetime('now'))
       WHERE id = ?`,
      [
        data.customer_id || null,
        data.date || '',
        data.valid_until || '',
        data.status || 'Draft',
        data.notes || '',
        data.subtotal || 0,
        data.tax_rate || 0,
        data.tax || 0,
        data.total || 0,
        id
      ]
    );

    if (Array.isArray(data.items)) {
      db.run('DELETE FROM quotation_items WHERE quotation_id = ?', [id]);
      for (const item of data.items) {
        db.run(
          `INSERT INTO quotation_items (quotation_id, product_id, description, quantity, price, total)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            id,
            item.product_id || null,
            item.description || '',
            item.quantity || 1,
            item.price || 0,
            item.total || (item.quantity * item.price) || 0
          ]
        );
      }
    }

    db.logActivity('quotation_updated', `Quotation #${id} updated (${data.status})`, 'quotation', id);
    return db.get('SELECT * FROM quotations WHERE id = ?', [id]);
  });

  ipcMain.handle('quotations:delete', (event, id) => {
    const q = db.get('SELECT * FROM quotations WHERE id = ?', [id]);
    db.run('DELETE FROM quotations WHERE id = ?', [id]);
    db.logActivity('quotation_deleted', `Quotation #${id} (${q ? q.quotation_number : ''}) deleted`, 'quotation', id);
    return { success: true };
  });

  ipcMain.handle('quotations:convertToInvoice', (event, quotationId) => {
    const quote = db.get('SELECT * FROM quotations WHERE id = ?', [quotationId]);
    if (!quote) throw new Error('Quotation not found');

    const items = db.all('SELECT * FROM quotation_items WHERE quotation_id = ?', [quotationId]);
    const invoiceNumber = generateDocumentNumber('INV', 'invoices', 'invoice_number');

    const invRes = db.run(
      `INSERT INTO invoices (invoice_number, customer_id, quotation_id, date, due_date, status, notes, subtotal, tax_rate, tax, total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        invoiceNumber,
        quote.customer_id,
        quote.id,
        new Date().toISOString().split('T')[0],
        new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        'Unpaid',
        `Generated from Quotation ${quote.quotation_number}. ${quote.notes || ''}`,
        quote.subtotal,
        quote.tax_rate,
        quote.tax,
        quote.total
      ]
    );
    const invoiceId = invRes.lastInsertRowid;

    for (const item of items) {
      db.run(
        `INSERT INTO invoice_items (invoice_id, product_id, description, quantity, price, total)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [invoiceId, item.product_id, item.description, item.quantity, item.price, item.total]
      );
    }

    db.run("UPDATE quotations SET status = 'Accepted', updated_at = (datetime('now')) WHERE id = ?", [quotationId]);
    db.logActivity('quotation_converted', `Quotation ${quote.quotation_number} converted to Invoice ${invoiceNumber}`, 'invoice', invoiceId);

    return { invoiceId, invoice_number: invoiceNumber };
  });

  // --- INVOICES ---
  ipcMain.handle('invoices:getAll', (event, filters = {}) => {
    let sql = `
      SELECT i.*, c.name AS customer_name, c.company AS customer_company, q.quotation_number
      FROM invoices i
      LEFT JOIN customers c ON i.customer_id = c.id
      LEFT JOIN quotations q ON i.quotation_id = q.id
      WHERE 1=1
    `;
    const params = [];
    if (filters.status && filters.status !== 'All') {
      sql += ' AND i.status = ?';
      params.push(filters.status);
    }
    if (filters.customer_id) {
      sql += ' AND i.customer_id = ?';
      params.push(filters.customer_id);
    }
    if (filters.search) {
      sql += ' AND (i.invoice_number LIKE ? OR c.name LIKE ? OR i.notes LIKE ?)';
      const s = `%${filters.search}%`;
      params.push(s, s, s);
    }
    sql += ' ORDER BY i.id DESC';
    return db.all(sql, params);
  });

  ipcMain.handle('invoices:getById', (event, id) => {
    const invoice = db.get(
      `SELECT i.*, c.name AS customer_name, c.email AS customer_email, c.phone AS customer_phone,
              c.company AS customer_company, c.address AS customer_address, c.city AS customer_city,
              c.state AS customer_state, c.zip AS customer_zip, q.quotation_number
       FROM invoices i
       LEFT JOIN customers c ON i.customer_id = c.id
       LEFT JOIN quotations q ON i.quotation_id = q.id
       WHERE i.id = ?`,
      [id]
    );
    if (!invoice) return null;
    invoice.items = db.all('SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY id ASC', [id]);
    return invoice;
  });

  ipcMain.handle('invoices:create', (event, data) => {
    const invoiceNumber = data.invoice_number || generateDocumentNumber('INV', 'invoices', 'invoice_number');
    const res = db.run(
      `INSERT INTO invoices (invoice_number, customer_id, quotation_id, date, due_date, status, notes, subtotal, tax_rate, tax, total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        invoiceNumber,
        data.customer_id || null,
        data.quotation_id || null,
        data.date || new Date().toISOString().split('T')[0],
        data.due_date || '',
        data.status || 'Unpaid',
        data.notes || '',
        data.subtotal || 0,
        data.tax_rate || 0,
        data.tax || 0,
        data.total || 0
      ]
    );
    const invoiceId = res.lastInsertRowid;

    if (Array.isArray(data.items)) {
      for (const item of data.items) {
        db.run(
          `INSERT INTO invoice_items (invoice_id, product_id, description, quantity, price, total)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            invoiceId,
            item.product_id || null,
            item.description || '',
            item.quantity || 1,
            item.price || 0,
            item.total || (item.quantity * item.price) || 0
          ]
        );
      }
    }

    db.logActivity('invoice_created', `Invoice ${invoiceNumber} ($${data.total || 0}) created`, 'invoice', invoiceId);
    return { id: invoiceId, invoice_number: invoiceNumber };
  });

  ipcMain.handle('invoices:update', (event, id, data) => {
    db.run(
      `UPDATE invoices SET
        customer_id = ?, quotation_id = ?, date = ?, due_date = ?, status = ?, notes = ?,
        subtotal = ?, tax_rate = ?, tax = ?, total = ?, updated_at = (datetime('now'))
       WHERE id = ?`,
      [
        data.customer_id || null,
        data.quotation_id || null,
        data.date || '',
        data.due_date || '',
        data.status || 'Unpaid',
        data.notes || '',
        data.subtotal || 0,
        data.tax_rate || 0,
        data.tax || 0,
        data.total || 0,
        id
      ]
    );

    if (Array.isArray(data.items)) {
      db.run('DELETE FROM invoice_items WHERE invoice_id = ?', [id]);
      for (const item of data.items) {
        db.run(
          `INSERT INTO invoice_items (invoice_id, product_id, description, quantity, price, total)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            id,
            item.product_id || null,
            item.description || '',
            item.quantity || 1,
            item.price || 0,
            item.total || (item.quantity * item.price) || 0
          ]
        );
      }
    }

    db.logActivity('invoice_updated', `Invoice #${id} updated (${data.status})`, 'invoice', id);
    return db.get('SELECT * FROM invoices WHERE id = ?', [id]);
  });

  ipcMain.handle('invoices:delete', (event, id) => {
    const inv = db.get('SELECT * FROM invoices WHERE id = ?', [id]);
    db.run('DELETE FROM invoices WHERE id = ?', [id]);
    db.logActivity('invoice_deleted', `Invoice #${id} (${inv ? inv.invoice_number : ''}) deleted`, 'invoice', id);
    return { success: true };
  });

  // --- CALL LOGS ---
  ipcMain.handle('callLogs:getAll', (event, filters = {}) => {
    let sql = 'SELECT * FROM call_logs WHERE 1=1';
    const params = [];
    if (filters.customer_id) {
      sql += ' AND customer_id = ?';
      params.push(filters.customer_id);
    }
    if (filters.task_id) {
      sql += ' AND task_id = ?';
      params.push(filters.task_id);
    }
    sql += ' ORDER BY id DESC';
    return db.all(sql, params);
  });

  ipcMain.handle('callLogs:create', (event, data) => {
    const res = db.run(
      `INSERT INTO call_logs (task_id, customer_id, contact_name, duration, outcome, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        data.task_id || null,
        data.customer_id || null,
        data.contact_name || '',
        data.duration || '',
        data.outcome || '',
        data.notes || ''
      ]
    );
    db.logActivity('call_logged', `Call logged with "${data.contact_name}" (${data.outcome})`, 'call', res.lastInsertRowid);
    return { id: res.lastInsertRowid, ...data };
  });

  // --- ACTIVITY LOG ---
  ipcMain.handle('activityLog:getAll', (event, limit = 20) => {
    return db.all('SELECT * FROM activity_log ORDER BY id DESC LIMIT ?', [limit]);
  });

  // --- REPORTS ---
  ipcMain.handle('reports:leads', () => {
    const stages = ['New', 'Contacted', 'Qualified', 'Proposal', 'Negotiation', 'Won', 'Lost'];
    const stageCounts = {};
    for (const s of stages) stageCounts[s] = 0;

    const rows = db.all('SELECT status, COUNT(*) AS count FROM leads GROUP BY status');
    let totalLeads = 0;
    let wonLeads = 0;

    for (const r of rows) {
      if (stageCounts[r.status] !== undefined) {
        stageCounts[r.status] = r.count;
      } else {
        stageCounts[r.status] = r.count;
      }
      totalLeads += r.count;
      if (r.status === 'Won') wonLeads += r.count;
    }

    const conversionRate = totalLeads > 0 ? ((wonLeads / totalLeads) * 100).toFixed(1) : 0;
    const stageBreakdown = Object.entries(stageCounts).map(([stage, count]) => ({
      stage,
      count,
      percentage: totalLeads > 0 ? ((count / totalLeads) * 100).toFixed(1) : 0
    }));

    return {
      totalLeads,
      wonLeads,
      conversionRate,
      stageBreakdown
    };
  });

  ipcMain.handle('reports:revenue', () => {
    // Group invoices by Month (YYYY-MM)
    const monthlyInvoices = db.all(`
      SELECT strftime('%Y-%m', date) AS month,
             SUM(CASE WHEN status = 'Paid' THEN total ELSE 0 END) AS paid_revenue,
             SUM(total) AS total_invoiced,
             COUNT(*) AS invoice_count
      FROM invoices
      WHERE date IS NOT NULL AND date != ''
      GROUP BY strftime('%Y-%m', date)
      ORDER BY month ASC
    `);

    return monthlyInvoices;
  });

  ipcMain.handle('reports:sales', () => {
    // Total sales metrics
    const summary = db.get(`
      SELECT
        COUNT(*) AS total_invoices,
        SUM(total) AS total_sales,
        SUM(CASE WHEN status = 'Paid' THEN total ELSE 0 END) AS total_collected,
        SUM(CASE WHEN status != 'Paid' THEN total ELSE 0 END) AS total_outstanding
      FROM invoices
    `) || { total_invoices: 0, total_sales: 0, total_collected: 0, total_outstanding: 0 };

    const byStatus = db.all(`
      SELECT status, COUNT(*) AS count, SUM(total) AS total
      FROM invoices
      GROUP BY status
    `);

    const topCustomers = db.all(`
      SELECT c.id, c.name, c.company, SUM(i.total) AS total_spent, COUNT(i.id) AS invoices_count
      FROM invoices i
      JOIN customers c ON i.customer_id = c.id
      GROUP BY c.id
      ORDER BY total_spent DESC
      LIMIT 10
    `);

    return {
      summary,
      byStatus,
      topCustomers
    };
  });

  // --- SETTINGS ---
  ipcMain.handle('settings:get', (event, key) => {
    return db.getSetting(key);
  });

  ipcMain.handle('settings:set', (event, key, value) => {
    db.setSetting(key, value);
    db.logActivity('setting_updated', `Setting "${key}" updated`);
    return true;
  });

  ipcMain.handle('settings:getAll', () => {
    return db.getAllSettings();
  });

  // --- ONBOARDING ---
  ipcMain.handle('onboarding:complete', async (event, data) => {
    db.setSetting('company_name', data.businessName || '');
    db.setSetting('company_owner', data.ownerName || '');
    db.setSetting('company_type', data.businessType || '');
    db.setSetting('company_country', data.country || '');
    db.setSetting('company_city', data.city || '');
    db.setSetting('company_phone', data.phone || '');
    db.setSetting('company_email', data.email || '');
    db.setSetting('onboarding_completed', 'true');

    db.logActivity('onboarding_completed', `Onboarding completed for "${data.businessName}"`);

    // Dispatch setup email in background
    attemptSendOnboardingEmail(data, 0).catch(err => {
      console.error('Onboarding email dispatch failed:', err);
    });

    return { success: true };
  });

  // --- BACKUP & RESTORE ---
  ipcMain.handle('backup:create', async () => {
    const today = new Date().toISOString().split('T')[0];
    const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
      title: 'Create CoreVex CRM Database Backup',
      defaultPath: `crm-backup-${today}.db`,
      filters: [{ name: 'SQLite Database', extensions: ['db', 'sqlite'] }]
    });

    if (canceled || !filePath) return { success: false };

    try {
      db.createBackup(filePath);
      return { success: true, filePath };
    } catch (err) {
      console.error('Backup creation error:', err);
      throw err;
    }
  });

  ipcMain.handle('backup:restore', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
      title: 'Restore CoreVex CRM Database',
      properties: ['openFile'],
      filters: [{ name: 'SQLite Database', extensions: ['db', 'sqlite'] }]
    });

    if (canceled || !filePaths || filePaths.length === 0) return { success: false };

    const selectedPath = filePaths[0];
    try {
      db.restoreBackup(selectedPath);
      // Reload main window to reflect restored data
      if (mainWindow) {
        mainWindow.reload();
      }
      return { success: true };
    } catch (err) {
      console.error('Restore error:', err);
      throw err;
    }
  });

  // --- CSV EXPORT ---
  ipcMain.handle('export:csv', async (event, defaultName, content) => {
    const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
      title: 'Export CSV',
      defaultPath: defaultName || 'export.csv',
      filters: [{ name: 'CSV File', extensions: ['csv'] }]
    });

    if (canceled || !filePath) return { success: false };

    fs.writeFileSync(filePath, content, 'utf8');
    return { success: true, filePath };
  });

  // --- NATIVE OS NOTIFICATION ---
  ipcMain.handle('notify', (event, title, body) => {
    if (Notification.isSupported()) {
      new Notification({
        title: title || 'CoreVex CRM',
        body: body || '',
        icon: path.join(__dirname, '../assets/logo.png')
      }).show();
      return true;
    }
    return false;
  });
}

// App Lifecycle
app.whenReady().then(async () => {
  await initAppDatabase();
  registerIpcHandlers();
  createWindow();
  scheduleOnboardingRetry();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (onboardingRetryTimer) clearInterval(onboardingRetryTimer);
  if (db) {
    db.close();
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
