export const runtime = 'edge';

export async function GET() {
  const { getDB, json, error } = await import('@/lib/db');
  const db = await getDB();
  if (!db) return json([]);
  const orders = await db.prepare(`
    SELECT o.*, t.label as table_label
    FROM orders o JOIN tables t ON o.table_id = t.id
    WHERE o.status IN ('pending','preparing') ORDER BY o.created_at
  `).all();

  for (const order of orders.results) {
    order.items = await db.prepare(`
      SELECT oi.*, m.name as menu_name
      FROM order_items oi JOIN menu_items m ON oi.menu_item_id = m.id
      WHERE oi.order_id = ? ORDER BY oi.id
    `).bind(order.id).all().then(r => r.results);
  }
  return json(orders.results);
}

export async function PATCH(req) {
  const { getDB, json, error } = await import('@/lib/db');
  const db = await getDB();
  if (!db) return error('Database not available', 500);
  const { item_id, status, order_id } = await req.json();
  await db.prepare('UPDATE order_items SET status = ? WHERE id = ?')
    .bind(status, item_id).run();
  if (status === 'done') {
    const pending = await db.prepare(
      "SELECT COUNT(*) as c FROM order_items WHERE order_id = ? AND status != 'done'"
    ).bind(order_id).first();
    if (pending.c === 0) {
      await db.prepare("UPDATE orders SET status = 'ready' WHERE id = ?").bind(order_id).run();
    }
  }
  return json({ ok: true });
}
