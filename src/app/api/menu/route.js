export const runtime = 'edge';

export async function GET() {
  const { getDB, json, error } = await import('@/lib/db');
  const db = await getDB();
  if (!db) return json([]);
  const items = await db.prepare(`
    SELECT m.*, c.name as category_name
    FROM menu_items m JOIN categories c ON m.category_id = c.id
    WHERE m.status = 'active'
    ORDER BY c.sort_order, m.sort_order
  `).all();
  return json(items.results);
}
