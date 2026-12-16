import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Seeds the full demo menu (categories, products, and variants)
 * when the products table is empty.
 *
 * @param {Object} db
 * @returns {Object}
 */
export const runCatalogSeeder = (db) => {
  const existingProds = db.prepare('SELECT COUNT(*) as c FROM products').get();
  if ((existingProds?.c || 0) > 0) {
    return { name: 'Catalog', inserted: 0 };
  }

  const dataPath = path.join(__dirname, 'flamecrustMenuData.json');
  const { categories = [], products = [], variants = [] } = JSON.parse(
    fs.readFileSync(dataPath, 'utf-8')
  );

  // Remove bare placeholder categories if no products exist yet so the full hierarchy seeds cleanly
  db.prepare('DELETE FROM categories').run();

  const insertCategory = db.prepare(`
    INSERT OR IGNORE INTO categories (id, name, parent_id, display_order, lifecycle_state, visibility, color_code)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const insertProduct = db.prepare(`
    INSERT OR IGNORE INTO products (
      id, category_id, product_code, name, display_name, short_name,
      description, price, cost, barcode, lifecycle_state, track_inventory,
      keywords, preparation_time, is_popular, is_suggested, visibility, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertVariant = db.prepare(`
    INSERT OR IGNORE INTO product_variants (
      id, product_id, name, product_code, sku, price, preparation_time, lifecycle_state, display_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  let inserted = 0;

  // Insert root categories first, then child categories
  const roots = categories.filter((c) => !c.parent_id);
  const children = categories.filter((c) => !!c.parent_id);
  for (const cat of [...roots, ...children]) {
    const res = insertCategory.run(
      cat.id,
      cat.name,
      cat.parent_id || null,
      cat.display_order ?? 0,
      cat.lifecycle_state || 'ACTIVE',
      cat.visibility || 'VISIBLE',
      cat.color_code || '#F97316'
    );
    if (res.changes > 0) inserted++;
  }

  for (const prod of products) {
    if (prod.deleted_at) continue;
    const res = insertProduct.run(
      prod.id,
      prod.category_id,
      prod.product_code,
      prod.name,
      prod.display_name || prod.name,
      prod.short_name || prod.name,
      prod.description || '',
      prod.price ?? 0,
      prod.cost ?? 0,
      prod.barcode || null,
      prod.lifecycle_state || 'ACTIVE',
      prod.track_inventory ?? 0,
      prod.keywords || '',
      prod.preparation_time ?? 10,
      prod.is_popular ?? 0,
      prod.is_suggested ?? 0,
      prod.visibility || 'VISIBLE',
      prod.status || 'ACTIVE'
    );
    if (res.changes > 0) inserted++;
  }

  for (const v of variants) {
    const res = insertVariant.run(
      v.id,
      v.product_id,
      v.name,
      v.product_code || null,
      v.sku || null,
      v.price ?? 0,
      v.preparation_time ?? 10,
      v.lifecycle_state || 'ACTIVE',
      v.display_order ?? 0
    );
    if (res.changes > 0) inserted++;
  }

  return { name: 'Catalog', inserted };
};
