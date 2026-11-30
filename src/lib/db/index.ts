import * as schema from './schema';

// Production: Neon Postgres (DATABASE_URL, set by Vercel's Neon integration); migrated during the build.
// Local dev: embedded PGlite in .pglite/, migrated and bootstrapped on first use. Same schema and queries.
export type DB = import('drizzle-orm/pglite').PgliteDatabase<typeof schema>;

const g = globalThis as unknown as { __geckoDb?: Promise<DB> };

export const databaseUrl = () => process.env.DATABASE_URL || process.env.POSTGRES_URL || '';

async function createDb(): Promise<DB> {
  const url = databaseUrl();
  if (url) {
    const { drizzle } = await import('drizzle-orm/neon-http');
    const { neon } = await import('@neondatabase/serverless');
    return drizzle(neon(url), { schema }) as unknown as DB;
  }
  if (process.env.VERCEL) throw new Error('No database connected: add Neon in Vercel (Storage) so DATABASE_URL is set, then redeploy.');
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const db = drizzle(new PGlite(process.env.PGLITE_DIR || '.pglite'), { schema });
  await migrate(db, { migrationsFolder: 'drizzle' });
  const { bootstrap } = await import('./bootstrap');
  await bootstrap(db as unknown as DB);
  return db as unknown as DB;
}

export function getDb(): Promise<DB> {
  if (!g.__geckoDb) g.__geckoDb = createDb().catch((e) => { g.__geckoDb = undefined; throw e; });
  return g.__geckoDb;
}

export { schema };
