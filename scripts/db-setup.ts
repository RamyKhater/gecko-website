/**
 * Runs during `npm run build` (and `npm run db:setup`): applies migrations to Neon and
 * runs the idempotent bootstrap (settings row, starting content, first admin from ADMIN_EMAIL).
 * Without DATABASE_URL it does nothing: local dev migrates PGlite on first use instead.
 */
import { databaseUrl } from '../src/lib/db';

async function main() {
  const url = databaseUrl();
  if (!url) { console.log('db-setup: no DATABASE_URL, skipping (local PGlite migrates on first use).'); return; }
  const { drizzle } = await import('drizzle-orm/neon-http');
  const { migrate } = await import('drizzle-orm/neon-http/migrator');
  const { neon } = await import('@neondatabase/serverless');
  const schema = await import('../src/lib/db/schema');
  const db = drizzle(neon(process.env.DATABASE_URL_UNPOOLED || url), { schema });
  await migrate(db, { migrationsFolder: 'drizzle' });
  console.log('db-setup: migrations applied.');
  const { bootstrap } = await import('../src/lib/db/bootstrap');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await bootstrap(db as any);
}
main().catch((e) => { console.error('db-setup failed:', e); process.exit(1); });
