export const runtime = 'edge';

export async function POST(req) {
  const { getDB, createToken, json, error } = await import('@/lib/db');
  try {
    const { username, password } = await req.json();
    const db = await getDB();
    if (!db) return error('Database not available', 500);
    const user = await db.prepare('SELECT * FROM users WHERE name = ?').bind(username).first();
    if (!user) return error('用户不存在', 401);

    // Simple password verification for Edge runtime
    // In production, use proper bcrypt via Cloudflare Pages function
    const { hashPassword, verifyPassword } = await import('@/lib/auth');
    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) return error('密码错误', 401);

    const token = await createToken(user);
    return json({ token, user: { id: user.id, name: user.name, role: user.role } });
  } catch (e) { return error(e.message, 500); }
}
