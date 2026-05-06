export const runtime = 'edge';

export async function GET() {
  const { getDB, json, error } = await import('@/lib/db');
  const db = await getDB();
  if (!db) return json([]);
  const tables = await db.prepare('SELECT * FROM tables ORDER BY id').all();
  return json(tables.results);
}

export async function PATCH(req) {
  const { getDB, json, error } = await import('@/lib/db');
  const db = await getDB();
  if (!db) return error('Database not available', 500);
  const { id, status } = await req.json();
  await db.prepare('UPDATE tables SET status = ? WHERE id = ?').bind(status, id).run();
  return json({ ok: true });
}
