export const runtime = 'edge';

export async function GET() {
  const { getDB, json, error } = await import('@/lib/db');
  const db = await getDB();
  if (!db) return json([]);
  const suppliers = await db.prepare('SELECT * FROM suppliers ORDER BY name').all();
  return json(suppliers.results);
}
