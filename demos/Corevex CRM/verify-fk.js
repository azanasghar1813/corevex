const Database = require('./electron/database');
const db = new Database('/tmp/fkverify.db');
db.init().then(() => {
  const pragma = db.get('PRAGMA foreign_keys');
  console.log('1. pragma foreign_keys (must be {"foreign_keys":1}):', JSON.stringify(pragma));

  db.run('INSERT INTO quotations (quotation_number) VALUES (?)', ['QUO-2099-0001']);
  const q = db.get('SELECT id FROM quotations WHERE quotation_number=?', ['QUO-2099-0001']);
  db.run('INSERT INTO quotation_items (quotation_id, description, quantity, price, total) VALUES (?,?,?,?,?)',
    [q.id, 'test item', 1, 100, 100]);
  db.run('DELETE FROM quotations WHERE id=?', [q.id]);
  const orphaned = db.get('SELECT COUNT(*) c FROM quotation_items WHERE quotation_id=?', [q.id]).c;
  console.log('2. orphaned quotation_items after parent delete (must be 0):', orphaned);

  db.run('INSERT INTO customers (name) VALUES (?)', ['FK Test Co']);
  const c = db.get('SELECT id FROM customers WHERE name=?', ['FK Test Co']);
  db.run('INSERT INTO deals (title, customer_id) VALUES (?,?)', ['FK Deal', c.id]);
  db.run('DELETE FROM customers WHERE id=?', [c.id]);
  const d = db.get('SELECT customer_id FROM deals WHERE title=?', ['FK Deal']);
  console.log('3. deal.customer_id after customer delete (must be null):', JSON.stringify(d.customer_id));

  db.close();
  const ok = pragma.foreign_keys === 1 && orphaned === 0 && d.customer_id === null;
  console.log(ok ? 'ALL FK CHECKS PASSED' : 'FK CHECKS FAILED');
  process.exit(ok ? 0 : 1);
}).catch(e => { console.error('FATAL:', e.message); process.exit(2); });
