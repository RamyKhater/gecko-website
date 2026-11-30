import 'server-only';
import { getDb } from './db';
import { auditLog } from './db/schema';

export async function audit(userId: number | null, action: string, target = '', detail?: Record<string, unknown>) {
  try {
    const db = await getDb();
    await db.insert(auditLog).values({ userId, action, target, detail });
  } catch (e) {
    console.error('audit failed', e); // never block the action on the audit write
  }
}
