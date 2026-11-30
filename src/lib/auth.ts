import 'server-only';
import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createHash, randomBytes } from 'node:crypto';
import { and, eq, gt, isNull, sql } from 'drizzle-orm';
import { getDb } from './db';
import { users, loginTokens, sessions, type Role, type TeamKey } from './db/schema';
import { sendEmail, escapeHtml } from './email';
import { audit } from './audit';

export const SESSION_COOKIE = 'gecko_admin';
const TOKEN_TTL_MS = 15 * 60 * 1000;
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export type SessionUser = { id: number; email: string; name: string; role: Role; team: TeamKey | null };

const sha256 = (v: string) => createHash('sha256').update(v).digest('hex');
const newToken = () => randomBytes(32).toString('base64url');
export const normalizeEmail = (e: string) => e.trim().toLowerCase();
export const isEmail = (e: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e) && e.length <= 254;

/** Origin of the current request, so links work on previews and production alike. */
export async function requestOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get('x-forwarded-host') || h.get('host') || 'localhost:3000';
  const proto = h.get('x-forwarded-proto') || (host.startsWith('localhost') ? 'http' : 'https');
  return `${proto}://${host}`;
}

/** Emails a sign-in link if the address belongs to an active user. Never reveals whether it does. */
export async function startLogin(rawEmail: string, opts: { invitedBy?: string } = {}): Promise<{ ok: boolean; error?: string }> {
  const email = normalizeEmail(rawEmail);
  if (!isEmail(email)) return { ok: false, error: 'Enter a valid email address.' };
  const db = await getDb();
  const [user] = await db.select().from(users).where(and(eq(users.email, email), eq(users.active, true))).limit(1);
  if (!user) return { ok: true };
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(loginTokens)
    .where(and(eq(loginTokens.userId, user.id), gt(loginTokens.createdAt, new Date(Date.now() - TOKEN_TTL_MS))));
  if (n >= 5) return { ok: true }; // quietly rate-limited
  const token = newToken();
  await db.insert(loginTokens).values({ userId: user.id, tokenHash: sha256(token), expiresAt: new Date(Date.now() + TOKEN_TTL_MS) });
  const link = `${await requestOrigin()}/admin/auth/verify/?token=${token}`;
  const intro = opts.invitedBy ? `${opts.invitedBy} has invited you to Gecko Admin.` : 'Here is your link to sign in to Gecko Admin.';
  const sent = await sendEmail({
    to: email,
    subject: opts.invitedBy ? 'You have been invited to Gecko Admin' : 'Your Gecko Admin sign-in link',
    text: `${intro}\n\nSign in: ${link}\n\nThe link works once and expires in 15 minutes. If you did not ask for it, ignore this email.`,
    html: `<p>${escapeHtml(intro)}</p><p><a href="${escapeHtml(link)}">Sign in to Gecko Admin</a></p><p style="color:#5b6b63;font-size:13px">The link works once and expires in 15 minutes. If you did not ask for it, ignore this email.</p>`,
  });
  if (!sent.ok) {
    console.error('sign-in email failed:', sent.error);
    return { ok: false, error: 'We could not send the email. Try again shortly, or ask an admin to check the email settings.' };
  }
  return { ok: true };
}

/** Consumes a sign-in token (single use) and starts a session. */
export async function completeLogin(token: string): Promise<boolean> {
  if (!token || token.length > 200) return false;
  const db = await getDb();
  const [used] = await db.update(loginTokens).set({ usedAt: new Date() })
    .where(and(eq(loginTokens.tokenHash, sha256(token)), isNull(loginTokens.usedAt), gt(loginTokens.expiresAt, new Date())))
    .returning({ userId: loginTokens.userId });
  if (!used) return false;
  const [user] = await db.select().from(users).where(and(eq(users.id, used.userId), eq(users.active, true))).limit(1);
  if (!user) return false;
  const sessionToken = newToken();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await db.insert(sessions).values({ userId: user.id, tokenHash: sha256(sessionToken), expiresAt });
  await db.update(users).set({ lastSignInAt: new Date() }).where(eq(users.id, user.id));
  (await cookies()).set(SESSION_COOKIE, sessionToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', expires: expiresAt });
  await audit(user.id, 'auth.sign_in', user.email);
  return true;
}

export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const db = await getDb();
  const [row] = await db.select({ id: users.id, email: users.email, name: users.name, role: users.role, team: users.team })
    .from(sessions).innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.tokenHash, sha256(token)), gt(sessions.expiresAt, new Date()), eq(users.active, true))).limit(1);
  return row ?? null;
});

export async function signOut() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    const db = await getDb();
    await db.delete(sessions).where(eq(sessions.tokenHash, sha256(token)));
  }
  jar.delete(SESSION_COOKIE);
}

/** For pages: redirects to sign-in, or to Leads if the role is not allowed. */
export async function requireUser(roles?: Role[]): Promise<SessionUser> {
  const u = await getSessionUser();
  if (!u) redirect('/admin/login/');
  if (roles && !roles.includes(u.role)) redirect('/admin/leads/');
  return u;
}

export class Forbidden extends Error {}
/** For server actions and route handlers: throws instead of redirecting. */
export async function authorize(opts: { roles?: Role[]; write?: boolean } = {}): Promise<SessionUser> {
  const u = await getSessionUser();
  if (!u) throw new Forbidden('Your session has ended. Sign in again.');
  if (opts.roles && !opts.roles.includes(u.role)) throw new Forbidden('Your role does not allow this.');
  if (opts.write && u.role === 'viewer') throw new Forbidden('Viewers have read-only access.');
  return u;
}

/** Editors with a team see only that team; admins, viewers and team-less editors see everything. */
export const teamScope = (u: SessionUser): TeamKey | null => (u.role === 'editor' ? u.team : null);
export const canTouchTeam = (u: SessionUser, team: TeamKey) => { const s = teamScope(u); return !s || s === team; };
