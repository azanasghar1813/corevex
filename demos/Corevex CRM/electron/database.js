const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

class Database {
  constructor(dbPath) {
    this.dbPath = dbPath;
    this.db = null;
    this.SQL = null;
  }

  async init() {
    // Locate the WASM file with multiple fallbacks:
    // 1. Inside unpacked asar (if packaged)
    // 2. Relative to node_modules/sql.js/dist/sql-wasm.wasm
    // 3. Process cwd fallback for dev
    const possibleWasmPaths = [
      path.join(__dirname, '../node_modules/sql.js/dist/sql-wasm.wasm').replace('app.asar', 'app.asar.unpacked'),
      path.join(__dirname, '../node_modules/sql.js/dist/sql-wasm.wasm'),
      path.join(process.cwd(), 'node_modules/sql.js/dist/sql-wasm.wasm'),
      path.join(__dirname, 'sql-wasm.wasm')
    ];

    let wasmBinaryPath = possibleWasmPaths.find(p => fs.existsSync(p));

    this.SQL = await initSqlJs({
      locateFile: () => wasmBinaryPath || 'sql-wasm.wasm'
    });

    // Ensure parent directory exists
    const dbDir = path.dirname(this.dbPath);
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }

    if (fs.existsSync(this.dbPath)) {
      try {
        const fileBuffer = fs.readFileSync(this.dbPath);
        this.db = new this.SQL.Database(fileBuffer);
      } catch (err) {
        console.error('Failed to load existing database file, starting fresh:', err);
        this.db = new this.SQL.Database();
      }
    } else {
      this.db = new this.SQL.Database();
    }

    this.db.run('PRAGMA foreign_keys = ON;');
    this.createTables();
    this.runMigrations();
    this.seedDefaults();
    this.save();
    console.log('Database initialized successfully at:', this.dbPath);
  }

  createTables() {
    const schema = `
      CREATE TABLE IF NOT EXISTS leads (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL, email TEXT, phone TEXT, company TEXT,
        status TEXT DEFAULT 'New', source TEXT, follow_up_date TEXT, notes TEXT,
        assigned_to INTEGER,
        created_at DATETIME DEFAULT (datetime('now')),
        updated_at DATETIME DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL, email TEXT, phone TEXT, company TEXT,
        address TEXT, city TEXT, state TEXT, zip TEXT, notes TEXT,
        created_at DATETIME DEFAULT (datetime('now')),
        updated_at DATETIME DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS deals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL, customer_id INTEGER, value REAL DEFAULT 0,
        stage TEXT DEFAULT 'Prospect', expected_close_date TEXT, notes TEXT,
        created_at DATETIME DEFAULT (datetime('now')),
        updated_at DATETIME DEFAULT (datetime('now')),
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
      );

      CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL, description TEXT, assigned_to INTEGER,
        due_date TEXT, status TEXT DEFAULT 'Pending', priority TEXT DEFAULT 'Medium',
        related_type TEXT, related_id INTEGER,
        created_at DATETIME DEFAULT (datetime('now')),
        updated_at DATETIME DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL, description TEXT, price REAL DEFAULT 0,
        category TEXT, stock_quantity INTEGER DEFAULT 0, is_active INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT (datetime('now')),
        updated_at DATETIME DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS quotations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        quotation_number TEXT UNIQUE NOT NULL, customer_id INTEGER,
        date TEXT, valid_until TEXT, status TEXT DEFAULT 'Draft', notes TEXT,
        subtotal REAL DEFAULT 0, tax_rate REAL DEFAULT 0, tax REAL DEFAULT 0, total REAL DEFAULT 0,
        created_at DATETIME DEFAULT (datetime('now')),
        updated_at DATETIME DEFAULT (datetime('now')),
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
      );

      CREATE TABLE IF NOT EXISTS quotation_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        quotation_id INTEGER NOT NULL, product_id INTEGER,
        description TEXT, quantity REAL DEFAULT 1, price REAL DEFAULT 0, total REAL DEFAULT 0,
        FOREIGN KEY (quotation_id) REFERENCES quotations(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
      );

      CREATE TABLE IF NOT EXISTS invoices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        invoice_number TEXT UNIQUE NOT NULL, customer_id INTEGER, quotation_id INTEGER,
        date TEXT, due_date TEXT, status TEXT DEFAULT 'Unpaid', notes TEXT,
        subtotal REAL DEFAULT 0, tax_rate REAL DEFAULT 0, tax REAL DEFAULT 0, total REAL DEFAULT 0,
        created_at DATETIME DEFAULT (datetime('now')),
        updated_at DATETIME DEFAULT (datetime('now')),
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
        FOREIGN KEY (quotation_id) REFERENCES quotations(id) ON DELETE SET NULL
      );

      CREATE TABLE IF NOT EXISTS invoice_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        invoice_id INTEGER NOT NULL, product_id INTEGER,
        description TEXT, quantity REAL DEFAULT 1, price REAL DEFAULT 0, total REAL DEFAULT 0,
        FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
      );

      CREATE TABLE IF NOT EXISTS activity_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT, description TEXT, related_type TEXT, related_id INTEGER, user_id INTEGER,
        created_at DATETIME DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS call_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        task_id INTEGER, customer_id INTEGER, contact_name TEXT,
        duration TEXT, outcome TEXT, notes TEXT,
        created_at DATETIME DEFAULT (datetime('now')),
        FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE SET NULL,
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
      );

      CREATE TABLE IF NOT EXISTS settings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        key TEXT UNIQUE NOT NULL, value TEXT
      );

      CREATE TABLE IF NOT EXISTS schema_migrations (
        version INTEGER PRIMARY KEY,
        applied_at DATETIME DEFAULT (datetime('now'))
      );
    `;

    this.db.run(schema);
  }

  runMigrations() {
    // Migration manager: versioned updates guarded to run once
    const migrations = [
      {
        version: 1,
        up: () => {
          // Initial baseline already in createTables
        }
      }
    ];

    for (const m of migrations) {
      const applied = this.get('SELECT version FROM schema_migrations WHERE version = ?', [m.version]);
      if (!applied) {
        m.up();
        this.run('INSERT INTO schema_migrations (version) VALUES (?)', [m.version]);
      }
    }
  }

  seedDefaults() {
    const defaults = {
      tax_rate: '10',
      currency: 'USD',
      date_format: 'YYYY-MM-DD',
      primary_color: '#4f46e5',
      company_name: '',
      company_owner: '',
      company_type: '',
      company_address: '',
      company_city: '',
      company_country: 'United States',
      company_phone: '',
      company_email: '',
      company_logo: '',
      onboarding_completed: 'false'
    };

    for (const [key, value] of Object.entries(defaults)) {
      const existing = this.get('SELECT value FROM settings WHERE key = ?', [key]);
      if (!existing) {
        this.run('INSERT INTO settings (key, value) VALUES (?, ?)', [key, value]);
      }
    }
  }

  save() {
    if (!this.db) return;
    try {
      const data = this.db.export();
      // sql.js export() resets PRAGMA foreign_keys to OFF — re-enable it so
      // ON DELETE CASCADE / SET NULL constraints stay enforced.
      this.db.exec('PRAGMA foreign_keys = ON;');
      const buffer = Buffer.from(data);
      // Atomic write using temp file
      const tempPath = `${this.dbPath}.tmp`;
      fs.writeFileSync(tempPath, buffer);
      fs.renameSync(tempPath, this.dbPath);
    } catch (err) {
      console.error('Failed to save database to disk:', err);
    }
  }

  run(sql, params = []) {
    const stmt = this.db.prepare(sql);
    try {
      stmt.bind(params);
      stmt.step();
    } finally {
      stmt.free();
    }

    const res = this.db.exec('SELECT last_insert_rowid() AS id, changes() AS changes');
    const lastInsertRowid = res[0]?.values[0]?.[0] || 0;
    const changes = res[0]?.values[0]?.[1] || 0;

    this.save();
    return { lastInsertRowid, changes };
  }

  get(sql, params = []) {
    const stmt = this.db.prepare(sql);
    try {
      stmt.bind(params);
      if (stmt.step()) {
        return stmt.getAsObject();
      }
      return null;
    } finally {
      stmt.free();
    }
  }

  all(sql, params = []) {
    const stmt = this.db.prepare(sql);
    try {
      stmt.bind(params);
      const rows = [];
      while (stmt.step()) {
        rows.push(stmt.getAsObject());
      }
      return rows;
    } finally {
      stmt.free();
    }
  }

  getSetting(key) {
    const row = this.get('SELECT value FROM settings WHERE key = ?', [key]);
    return row ? row.value : null;
  }

  setSetting(key, value) {
    const existing = this.get('SELECT id FROM settings WHERE key = ?', [key]);
    if (existing) {
      this.run('UPDATE settings SET value = ? WHERE key = ?', [String(value), key]);
    } else {
      this.run('INSERT INTO settings (key, value) VALUES (?, ?)', [key, String(value)]);
    }
    return true;
  }

  getAllSettings() {
    const rows = this.all('SELECT key, value FROM settings');
    const settings = {};
    for (const r of rows) {
      settings[r.key] = r.value;
    }
    return settings;
  }

  createBackup(targetPath) {
    this.save();
    fs.copyFileSync(this.dbPath, targetPath);
    return true;
  }

  restoreBackup(sourcePath) {
    if (!fs.existsSync(sourcePath)) {
      throw new Error('Backup source file does not exist');
    }
    const fileBuffer = fs.readFileSync(sourcePath);
    // Validate that it's a valid SQLite database
    const testDb = new this.SQL.Database(fileBuffer);
    testDb.close();

    // Replace current database
    if (this.db) {
      this.db.close();
    }
    fs.copyFileSync(sourcePath, this.dbPath);
    this.db = new this.SQL.Database(fileBuffer);
    this.db.run('PRAGMA foreign_keys = ON;');
    return true;
  }

  logActivity(type, description, related_type = null, related_id = null, user_id = null) {
    this.run(
      'INSERT INTO activity_log (type, description, related_type, related_id, user_id) VALUES (?, ?, ?, ?, ?)',
      [type, description, related_type, related_id, user_id]
    );
  }

  close() {
    if (this.db) {
      this.save();
      this.db.close();
      this.db = null;
    }
  }
}

module.exports = Database;
