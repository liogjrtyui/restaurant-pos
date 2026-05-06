export const runtime = 'edge';

export async function GET() {
  const { getDB, json, error } = await import('@/lib/db');
  const db = await getDB();
  if (!db) return json({ ingredients: [], alerts: [] });
  const ingredients = await db.prepare(`
    SELECT i.*, s.name as supplier_name
    FROM ingredients i LEFT JOIN suppliers s ON i.supplier_id = s.id
    ORDER BY i.name
  `).all();
  const alerts = ingredients.results.filter(i => i.stock_qty < i.alert_threshold);
  return json({ ingredients: ingredients.results, alerts });
}

export async function POST(req) {
  const { getDB, json, error } = await import('@/lib/db');
  const db = await getDB();
  if (!db) return error('Database not available', 500);
  const { ingredient_id, type, qty, note } = await req.json();
  await db.prepare('INSERT INTO stock_log (ingredient_id, type, qty, note) VALUES (?, ?, ?, ?)')
    .bind(ingredient_id, type, qty, note || null).run();
  const sign = type === 'in' ? '+' : '-';
  await db.prepare(`UPDATE ingredients SET stock_qty = stock_qty ${sign} ? WHERE id = ?`)
    .bind(qty, ingredient_id).run();
  return json({ ok: true }, 201);
}
