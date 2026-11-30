'use server';

import { headers } from 'next/headers';
import { createHash } from 'node:crypto';
import { and, eq, gt, sql } from 'drizzle-orm';
import { getDb } from '@/lib/db';
import { leads, newsletterSubscribers, TEAM_KEYS, type TeamKey } from '@/lib/db/schema';
import { getSettings } from '@/lib/data';
import { sendEmail, escapeHtml } from '@/lib/email';
import { requestOrigin } from '@/lib/auth';
import { TEAM_LABEL } from '@/lib/content-types';
import { leadRef } from '@/lib/format';

export type SubmitResult = { ok: true } | { ok: false; errors?: Record<string, string>; message?: string };

const clip = (v: unknown, n: number) => String(v ?? '').trim().slice(0, n);
const isEmail = (e: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e);

async function ipHash() {
  const h = await headers();
  const ip = (h.get('x-forwarded-for') || '').split(',')[0].trim() || h.get('x-real-ip') || 'unknown';
  return createHash('sha256').update(`${ip}|${process.env.AUTH_SECRET || 'gecko-solutions'}`).digest('hex').slice(0, 32);
}

export async function submitBrief(input: Record<string, string>): Promise<SubmitResult> {
  // Honeypot: real people never fill the hidden "website" field. Pretend success.
  if (clip(input.website, 200)) return { ok: true };
  const d = {
    name: clip(input.name, 120), email: clip(input.email, 254).toLowerCase(), company: clip(input.company, 160),
    phone: clip(input.phone, 40), brief: clip(input.brief, 5000),
    team: (TEAM_KEYS as readonly string[]).includes(input.team) ? (input.team as TeamKey) : 'unsure',
  };
  const errors: Record<string, string> = {};
  if (!d.name) errors.name = 'Enter your name';
  if (!isEmail(d.email)) errors.email = 'Enter a valid email, like name@company.com';
  if (!d.company) errors.company = 'Enter your company name';
  if (d.brief.length < 10) errors.brief = 'Tell us a little about the project';
  if (Object.keys(errors).length) return { ok: false, errors };

  const db = await getDb();
  const hash = await ipHash();
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(leads)
    .where(and(eq(leads.ipHash, hash), gt(leads.createdAt, new Date(Date.now() - 10 * 60 * 1000))));
  if (n >= 5) return { ok: false, message: 'We have received several briefs from you in the last few minutes. Please try again shortly, or email us directly.' };

  // Save first: the brief is never lost, even if the email below fails.
  const [lead] = await db.insert(leads).values({ ...d, ipHash: hash }).returning({ id: leads.id });
  const ref = leadRef(lead.id);

  const s = await getSettings();
  const to = s.recipients?.[d.team] || s.contactEmail || '';
  let notifyError: string | null = null;
  if (!to) {
    notifyError = 'No recipient email is set for this team in Settings.';
  } else {
    const link = `${await requestOrigin()}/admin/leads/?lead=${lead.id}`;
    const lines = [`New brief ${ref} for ${TEAM_LABEL[d.team]}`, '', `Name: ${d.name}`, `Company: ${d.company}`, `Email: ${d.email}`, `Phone: ${d.phone || 'Not given'}`, '', d.brief, '', `Open in Gecko Admin: ${link}`];
    const r = await sendEmail({
      to, replyTo: d.email, subject: `New brief ${ref}: ${d.company} (${TEAM_LABEL[d.team]})`, text: lines.join('\n'),
      html: `<p><strong>New brief ${ref}</strong> for ${escapeHtml(TEAM_LABEL[d.team])}</p><p>${escapeHtml(d.name)} · ${escapeHtml(d.company)}<br><a href="mailto:${escapeHtml(d.email)}">${escapeHtml(d.email)}</a> · ${escapeHtml(d.phone || 'No phone given')}</p><p style="white-space:pre-wrap">${escapeHtml(d.brief)}</p><p><a href="${escapeHtml(link)}">Open in Gecko Admin</a></p>`,
    });
    if (!r.ok) notifyError = r.error;
  }
  if (notifyError) {
    console.error(`lead ${ref}: notification not sent: ${notifyError}`);
    await db.update(leads).set({ notifyError }).where(eq(leads.id, lead.id));
  }
  return { ok: true };
}

export async function subscribeNewsletter(rawEmail: string): Promise<SubmitResult> {
  const email = clip(rawEmail, 254).toLowerCase();
  if (!isEmail(email)) return { ok: false, errors: { email: 'Enter a valid email, like name@company.com' } };
  const db = await getDb();
  await db.insert(newsletterSubscribers).values({ email }).onConflictDoNothing();
  return { ok: true };
}
