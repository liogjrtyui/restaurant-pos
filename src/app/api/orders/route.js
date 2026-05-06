export const runtime = 'edge';

export async function POST(req) {
  const { getDB, json, error } = await import('@/lib/db');
  const db = await getDB();
  if (!db) return error('Database not available', 500);
  const { table_id, items, note } = await req.json();
  if (!items?.length) return error('请选择菜品');

  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  const order = await db.prepare(
    'INSERT INTO orders (table_id, total, note) VALUES (?, ?, ?) RETURNING *'
  ).bind(table_id, total, note || null).first();

  for (const item of items) {
    await db.prepare(
      'INSERT INTO order_items (order_id, menu_item_id, qty, price) VALUES (?, ?, ?, ?)'
    ).bind(order.id, item.id, item.qty, item.price).run();
    const recipe = await db.prepare(
      'SELECT ingredient_id, qty FROM recipe WHERE menu_item_id = ?'
    ).bind(item.id).all();
    for (const r of recipe.results) {
      await db.prepare(
        'UPDATE ingredients SET stock_qty = stock_qty - ? WHERE id = ? AND stock_qty >= ?'
      ).bind(r.qty * item.qty, r.ingredient_id, r.qty * item.qty).run();
    }
  }
  await db.prepare('UPDATE tables SET status = ? WHERE id = ?').bind('occupied', table_id).run();
  return json(order, 201);
}

export async function GET() {
  const { getDB, json, error } = await import('@/lib/db');
  const db = await getDB();
  if (!db) return json([]);
  const orders = await db.prepare(`
    SELECT o.*, t.label as table_label
    FROM orders o JOIN tables t ON o.table_id = t.id
    ORDER BY o.created_at DESC
  `).all();
  return json(orders.results);
}
