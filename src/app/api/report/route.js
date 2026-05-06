export const runtime = 'edge';

export async function GET() {
  const { getDB, json, error } = await import('@/lib/db');
  const db = await getDB();
  if (!db) return json({});
  const today = await db.prepare(`
    SELECT COUNT(*) as orders, COALESCE(SUM(total),0) as revenue
    FROM orders WHERE date(created_at) = date('now') AND status = 'paid'
  `).first();
  const topMenu = await db.prepare(`
    SELECT m.id, m.name, COUNT(*) as sold, SUM(oi.qty * oi.price) as revenue
    FROM order_items oi JOIN menu_items m ON oi.menu_item_id = m.id
    JOIN orders o ON oi.order_id = o.id
    WHERE o.status = 'paid' AND date(o.created_at) = date('now')
    GROUP BY m.id ORDER BY sold DESC LIMIT 10
  `).all();
  const lowStock = await db.prepare(
    'SELECT name, stock_qty, alert_threshold FROM ingredients WHERE stock_qty < alert_threshold'
  ).all();
  return json({ today, topMenu: topMenu.results, lowStock: lowStock.results });
}
