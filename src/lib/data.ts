import 'server-only';
import { unstable_cache } from 'next/cache';
import { and, asc, eq, isNotNull } from 'drizzle-orm';
import { getDb } from './db';
import { contentItems, settings, type ContentType, type SiteSettings, type TeamKey } from './db/schema';
import type { DataFor } from './content-types';

/** Public reads go through Next's data cache; admin writes call revalidateTag('content' | 'settings'). */
export type PublicItem<T extends ContentType> = { id: number; slug: string; team: TeamKey; featured: boolean; data: DataFor<T>; publishedAt: string | null };

export const getSettings = unstable_cache(async (): Promise<SiteSettings> => {
  const db = await getDb();
  const [row] = await db.select().from(settings).where(eq(settings.id, 1)).limit(1);
  return row?.data ?? { contactEmail: '', phone: '', uaeCity: '', egyptCity: '', recipients: { creative: '', tech: '', marketing: '', unsure: '' }, linkedin: '', instagram: '' };
}, ['settings'], { tags: ['settings'] });

const listPublished = unstable_cache(async (type: ContentType) => {
  const db = await getDb();
  const rows = await db.select().from(contentItems)
    .where(and(eq(contentItems.type, type), isNotNull(contentItems.published)))
    .orderBy(asc(contentItems.sort), asc(contentItems.id));
  return rows.map((r) => ({ id: r.id, slug: r.slug, team: r.team, featured: r.featured, data: r.published as Record<string, unknown>, publishedAt: r.publishedAt ? new Date(r.publishedAt).toISOString() : null }));
}, ['published'], { tags: ['content'] });

export async function getPublished<T extends ContentType>(type: T): Promise<PublicItem<T>[]> {
  return (await listPublished(type)) as unknown as PublicItem<T>[];
}
export async function getPublishedBySlug<T extends ContentType>(type: T, slug: string): Promise<PublicItem<T> | undefined> {
  return (await getPublished(type)).find((i) => i.slug === slug);
}

/** Bracketed placeholder shown when a setting is not filled in yet (kept visible, per CLAUDE.md). */
export const orPlaceholder = (v: string | undefined, placeholder: string) => (v && v.trim() ? v : placeholder);
