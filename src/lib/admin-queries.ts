import 'server-only';
import { desc, eq, sql } from 'drizzle-orm';
import { getDb } from './db';
import { leads, newsletterSubscribers } from './db/schema';
import { teamScope, type SessionUser } from './auth';

export async function leadsFor(u: SessionUser) {
  const db = await getDb();
  const scope = teamScope(u);
  const q = db.select().from(leads).orderBy(desc(leads.createdAt)).limit(1000);
  return scope ? q.where(eq(leads.team, scope)) : q;
}
export async function newsletterCount() {
  const db = await getDb();
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(newsletterSubscribers);
  return n;
}
