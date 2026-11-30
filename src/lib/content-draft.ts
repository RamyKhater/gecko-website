import type { TeamKey } from './db/schema';

/** Page address, team and featured flag live inside the draft until publishing copies them to the item's columns. */
export type Meta = { slug: string; team: TeamKey; featured: boolean };

export function splitDraft(draft: Record<string, unknown>, fallback: Meta): { meta: Meta; data: Record<string, unknown> } {
  const { $meta, ...data } = draft as Record<string, unknown> & { $meta?: Meta };
  return { meta: { ...fallback, ...($meta || {}) }, data };
}

/** True when the draft differs from what is live. */
export function hasUnpublishedChanges(item: { draft: Record<string, unknown>; published: Record<string, unknown> | null; slug: string; team: TeamKey; featured: boolean }): boolean {
  if (!item.published) return false;
  const { meta, data } = splitDraft(item.draft, { slug: item.slug, team: item.team, featured: item.featured });
  const norm = (o: unknown): string => {
    if (Array.isArray(o)) return `[${o.map(norm).join(',')}]`;
    if (o && typeof o === 'object') return `{${Object.keys(o).sort().map((k) => `${JSON.stringify(k)}:${norm((o as Record<string, unknown>)[k])}`).join(',')}}`;
    return JSON.stringify(o ?? null);
  };
  return norm(data) !== norm(item.published) || meta.slug !== item.slug || meta.team !== item.team || meta.featured !== item.featured;
}
