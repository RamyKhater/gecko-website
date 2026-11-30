'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { and, eq, ne, sql } from 'drizzle-orm';
import { getDb } from '@/lib/db';
import { leads, contentItems, settings, users, sessions, LEAD_STATUSES, TEAM_KEYS, ROLES, CONTENT_TYPES, type TeamKey, type LeadStatus, type ContentType, type Role, type SiteSettings } from '@/lib/db/schema';
import { authorize, canTouchTeam, teamScope, startLogin, Forbidden, normalizeEmail, isEmail } from '@/lib/auth';
import { audit } from '@/lib/audit';
import { saveImage } from '@/lib/upload';
import { EMPTY, type DataFor } from '@/lib/content-types';
import type { Meta } from '@/lib/content-draft';

export type ActionResult = { ok: true; message?: string; url?: string } | { ok: false; error: string; field?: string };
const fail = (error: string, field?: string): ActionResult => ({ ok: false, error, field });
const isTeam = (t: unknown): t is TeamKey => (TEAM_KEYS as readonly string[]).includes(String(t));

async function guard<T>(fn: () => Promise<T>): Promise<T | ActionResult> {
  try { return await fn(); } catch (e) {
    if (e instanceof Forbidden) return fail(e.message);
    if (e && typeof e === 'object' && 'digest' in e && String((e as { digest: unknown }).digest).startsWith('NEXT_REDIRECT')) throw e;
    console.error(e);
    return fail('Something went wrong. Try again.');
  }
}

/* ---------------- Leads ---------------- */

export async function updateLead(id: number, patch: { status?: LeadStatus; note?: string; team?: TeamKey }): Promise<ActionResult> {
  return guard(async () => {
    const u = await authorize({ write: true });
    const db = await getDb();
    const [lead] = await db.select().from(leads).where(eq(leads.id, id)).limit(1);
    if (!lead || !canTouchTeam(u, lead.team)) return fail('Lead not found.');
    const set: Partial<typeof leads.$inferInsert> = { updatedAt: new Date() };
    if (patch.status !== undefined) { if (!LEAD_STATUSES.includes(patch.status)) return fail('Unknown status.'); set.status = patch.status; }
    if (patch.note !== undefined) set.note = String(patch.note).slice(0, 5000);
    if (patch.team !== undefined) { if (!isTeam(patch.team)) return fail('Unknown team.'); set.team = patch.team; }
    await db.update(leads).set(set).where(eq(leads.id, id));
    await audit(u.id, 'lead.update', `lead:${id}`, { ...patch, note: patch.note !== undefined ? '(edited)' : undefined });
    revalidatePath('/admin/leads/');
    return { ok: true } as ActionResult;
  }) as Promise<ActionResult>;
}

/* ---------------- Content ---------------- */

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function createItem(type: ContentType) {
  const u = await authorize({ write: true });
  if (!CONTENT_TYPES.includes(type)) throw new Error('bad type');
  const db = await getDb();
  const team: TeamKey = teamScope(u) ?? (type === 'article' || type === 'team' ? 'unsure' : 'tech');
  const slug = `untitled-${Date.now().toString(36)}`;
  const [{ max }] = await db.select({ max: sql<number>`coalesce(max(${contentItems.sort}), 0)::int` }).from(contentItems).where(eq(contentItems.type, type));
  const meta: Meta = { slug, team, featured: false };
  const [row] = await db.insert(contentItems).values({
    type, slug, team, sort: max + 1, draft: { ...EMPTY[type], $meta: meta } as Record<string, unknown>, updatedBy: u.id,
  }).returning({ id: contentItems.id });
  await audit(u.id, 'content.create', `${type}:${row.id}`);
  redirect(`/admin/content/${type}/${row.id}/`);
}

type SavePayload = { meta: Meta; data: Record<string, unknown> };

function cleanData(type: ContentType, raw: Record<string, unknown>): DataFor<ContentType> {
  const str = (v: unknown, n = 20000) => String(v ?? '').slice(0, n);
  if (type === 'case') return {
    client: str(raw.client, 200), project: str(raw.project, 200), kind: str(raw.kind, 80), summary: str(raw.summary, 400),
    challenge: str(raw.challenge), whatWeDid: str(raw.whatWeDid), cover: str(raw.cover, 1000), seoDescription: str(raw.seoDescription, 300),
    results: (Array.isArray(raw.results) ? raw.results : []).slice(0, 3).map((r) => ({ fig: str((r as Record<string, unknown>)?.fig, 40), label: str((r as Record<string, unknown>)?.label, 120) })),
  };
  if (type === 'article') return {
    title: str(raw.title, 300), body: str(raw.body, 100000), cover: str(raw.cover, 1000), readTime: str(raw.readTime, 10),
    publishDate: /^\d{4}-\d{2}-\d{2}$/.test(str(raw.publishDate)) ? str(raw.publishDate) : '', author: str(raw.author, 120), seoDescription: str(raw.seoDescription, 300),
  };
  return {
    name: str(raw.name, 120), role: str(raw.role, 160), bio: str(raw.bio, 3000), portrait: str(raw.portrait, 1000),
    tags: (Array.isArray(raw.tags) ? raw.tags : String(raw.tags ?? '').split(',')).map((t) => String(t).trim()).filter(Boolean).slice(0, 20).map((t) => t.slice(0, 60)),
  };
}

async function loadEditable(id: number) {
  const u = await authorize({ write: true });
  const db = await getDb();
  const [item] = await db.select().from(contentItems).where(eq(contentItems.id, id)).limit(1);
  if (!item || !canTouchTeam(u, item.team)) throw new Forbidden('Item not found.');
  return { u, db, item };
}

async function validate(db: Awaited<ReturnType<typeof getDb>>, u: Awaited<ReturnType<typeof authorize>>, id: number, type: ContentType, p: SavePayload): Promise<ActionResult | null> {
  const slug = String(p.meta.slug || '').trim().toLowerCase();
  if (!SLUG_RE.test(slug) || slug.length > 80) return fail('Use lowercase letters, numbers and hyphens, like client-project-name.', 'slug');
  if (!isTeam(p.meta.team)) return fail('Pick a team.', 'team');
  if (!canTouchTeam(u, p.meta.team)) return fail('Editors can only assign items to their own team.', 'team');
  const clash = await db.select({ id: contentItems.id, draft: contentItems.draft }).from(contentItems)
    .where(and(eq(contentItems.type, type), ne(contentItems.id, id)));
  if (clash.some((c) => (c.draft as { $meta?: Meta }).$meta?.slug === slug)) return fail('Another item already uses this page address.', 'slug');
  const [byCol] = await db.select({ id: contentItems.id }).from(contentItems).where(and(eq(contentItems.type, type), eq(contentItems.slug, slug), ne(contentItems.id, id))).limit(1);
  if (byCol) return fail('Another item already uses this page address.', 'slug');
  p.meta.slug = slug;
  return null;
}

export async function saveDraft(id: number, p: SavePayload): Promise<ActionResult> {
  return guard(async () => {
    const { u, db, item } = await loadEditable(id);
    const bad = await validate(db, u, id, item.type, p); if (bad) return bad;
    const data = cleanData(item.type, p.data);
    await db.update(contentItems).set({ draft: { ...data, $meta: { slug: p.meta.slug, team: p.meta.team, featured: !!p.meta.featured } }, updatedAt: new Date(), updatedBy: u.id }).where(eq(contentItems.id, id));
    await audit(u.id, 'content.save_draft', `${item.type}:${id}`);
    revalidatePath('/admin/content/');
    return { ok: true, message: item.published ? 'Draft saved. The live page is unchanged until you click Update.' : 'Draft saved.' } as ActionResult;
  }) as Promise<ActionResult>;
}

export async function publishItem(id: number, p: SavePayload): Promise<ActionResult> {
  return guard(async () => {
    const { u, db, item } = await loadEditable(id);
    const bad = await validate(db, u, id, item.type, p); if (bad) return bad;
    const data = cleanData(item.type, p.data);
    const meta: Meta = { slug: p.meta.slug, team: p.meta.team, featured: !!p.meta.featured };
    if (item.type === 'case' && !(data as DataFor<'case'>).client && !(data as DataFor<'case'>).project) return fail('Add a client or project name before publishing.', 'client');
    if (item.type === 'article' && !(data as DataFor<'article'>).title) return fail('Add a title before publishing.', 'title');
    if (item.type === 'team' && !(data as DataFor<'team'>).name) return fail('Add a name before publishing.', 'name');
    // Only one featured item per type (the Work page, Insights page and founder block each show one).
    if (meta.featured) await db.update(contentItems).set({ featured: false }).where(and(eq(contentItems.type, item.type), ne(contentItems.id, id)));
    await db.update(contentItems).set({
      slug: meta.slug, team: meta.team, featured: meta.featured, draft: { ...data, $meta: meta }, published: data as unknown as Record<string, unknown>,
      publishedAt: item.publishedAt ?? new Date(), updatedAt: new Date(), updatedBy: u.id,
    }).where(eq(contentItems.id, id));
    await audit(u.id, 'content.publish', `${item.type}:${id}`, { slug: meta.slug });
    revalidateTag('content');
    revalidatePath('/admin/content/');
    return { ok: true, message: 'Published. The website shows the new version now.' } as ActionResult;
  }) as Promise<ActionResult>;
}

export async function unpublishItem(id: number): Promise<ActionResult> {
  return guard(async () => {
    const { u, db, item } = await loadEditable(id);
    await db.update(contentItems).set({ published: null, publishedAt: null, featured: false, updatedAt: new Date(), updatedBy: u.id }).where(eq(contentItems.id, id));
    await audit(u.id, 'content.unpublish', `${item.type}:${id}`);
    revalidateTag('content');
    revalidatePath('/admin/content/');
    return { ok: true, message: 'Taken off the website. It is kept here as a draft.' } as ActionResult;
  }) as Promise<ActionResult>;
}

export async function deleteItem(id: number): Promise<ActionResult> {
  const r = await guard(async () => {
    const { u, db, item } = await loadEditable(id);
    if (item.published) return fail('Unpublish it first, then delete.');
    await db.delete(contentItems).where(eq(contentItems.id, id));
    await audit(u.id, 'content.delete', `${item.type}:${id}`, { slug: item.slug });
    return item.type;
  });
  if (typeof r === 'string') redirect(`/admin/content/?tab=${r}`);
  return r as ActionResult;
}

export async function uploadImage(form: FormData): Promise<ActionResult> {
  return guard(async () => {
    await authorize({ write: true });
    const file = form.get('file');
    const folder = String(form.get('folder') || 'misc').replace(/[^a-z]/g, '') || 'misc';
    if (!(file instanceof File) || !file.size) return fail('Choose an image.');
    const r = await saveImage(file, folder);
    return 'error' in r ? fail(r.error) : ({ ok: true, url: r.url } as ActionResult);
  }) as Promise<ActionResult>;
}

/* ---------------- Settings & users (admins only) ---------------- */

export async function saveSettings(raw: SiteSettings): Promise<ActionResult> {
  return guard(async () => {
    const u = await authorize({ roles: ['admin'] });
    const s = (v: unknown, n = 200) => String(v ?? '').trim().slice(0, n);
    const emails = [raw.contactEmail, ...TEAM_KEYS.map((k) => raw.recipients?.[k])].map((e) => s(e));
    const badEmail = emails.find((e) => e && !isEmail(e.toLowerCase()));
    if (badEmail) return fail(`"${badEmail}" is not a valid email address.`);
    const data: SiteSettings = {
      contactEmail: s(raw.contactEmail).toLowerCase(), phone: s(raw.phone, 40), uaeCity: s(raw.uaeCity, 80), egyptCity: s(raw.egyptCity, 80),
      recipients: Object.fromEntries(TEAM_KEYS.map((k) => [k, s(raw.recipients?.[k]).toLowerCase()])) as Record<TeamKey, string>,
      linkedin: s(raw.linkedin, 300), instagram: s(raw.instagram, 300),
    };
    const db = await getDb();
    await db.insert(settings).values({ id: 1, data }).onConflictDoUpdate({ target: settings.id, set: { data, updatedAt: new Date() } });
    await audit(u.id, 'settings.update');
    revalidateTag('settings');
    return { ok: true, message: 'Settings saved. The website uses them now.' } as ActionResult;
  }) as Promise<ActionResult>;
}

async function activeAdminCount(db: Awaited<ReturnType<typeof getDb>>) {
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(users).where(and(eq(users.role, 'admin'), eq(users.active, true)));
  return n;
}

export async function inviteUser(input: { email: string; name: string; role: Role; team: TeamKey | '' }): Promise<ActionResult> {
  return guard(async () => {
    const u = await authorize({ roles: ['admin'] });
    const email = normalizeEmail(input.email || '');
    if (!isEmail(email)) return fail('Enter a valid email address.', 'email');
    if (!ROLES.includes(input.role)) return fail('Pick a role.', 'role');
    const team = input.role === 'editor' && isTeam(input.team) ? input.team : null;
    const db = await getDb();
    const [exists] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (exists) return fail('That person already has an account.', 'email');
    await db.insert(users).values({ email, name: String(input.name || '').trim().slice(0, 120), role: input.role, team });
    await audit(u.id, 'user.invite', email, { role: input.role, team });
    const sent = await startLogin(email, { invitedBy: u.name || u.email });
    revalidatePath('/admin/settings/');
    return sent.ok ? ({ ok: true, message: `Invited ${email}. They have been emailed a sign-in link.` } as ActionResult)
      : ({ ok: true, message: `Added ${email}, but the invite email failed. They can request a link from the sign-in page.` } as ActionResult);
  }) as Promise<ActionResult>;
}

export async function updateUser(id: number, patch: { role?: Role; team?: TeamKey | ''; active?: boolean }): Promise<ActionResult> {
  return guard(async () => {
    const u = await authorize({ roles: ['admin'] });
    if (id === u.id && (patch.role !== undefined || patch.active === false)) return fail('You cannot change your own role or deactivate yourself.');
    const db = await getDb();
    const [target] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!target) return fail('User not found.');
    const set: Partial<typeof users.$inferInsert> = {};
    if (patch.role !== undefined) { if (!ROLES.includes(patch.role)) return fail('Unknown role.'); set.role = patch.role; }
    if (patch.team !== undefined) set.team = isTeam(patch.team) ? patch.team : null;
    if (patch.active !== undefined) set.active = patch.active;
    const losesAdmin = target.role === 'admin' && target.active && ((set.role && set.role !== 'admin') || set.active === false);
    if (losesAdmin && (await activeAdminCount(db)) <= 1) return fail('Keep at least one active admin.');
    await db.update(users).set(set).where(eq(users.id, id));
    if (set.active === false) await db.delete(sessions).where(eq(sessions.userId, id));
    await audit(u.id, 'user.update', target.email, patch);
    revalidatePath('/admin/settings/');
    return { ok: true } as ActionResult;
  }) as Promise<ActionResult>;
}
