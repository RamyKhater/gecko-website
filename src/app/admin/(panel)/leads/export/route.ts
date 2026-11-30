import { authorize, Forbidden } from '@/lib/auth';
import { leadsFor } from '@/lib/admin-queries';
import { leadRef } from '@/lib/format';
import { TEAM_LABEL } from '@/lib/content-types';
import { audit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

// Neutralises spreadsheet formula injection (cells starting with = + - @) and quotes every field.
const cell = (v: unknown) => {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET() {
  try {
    const u = await authorize();
    const rows = await leadsFor(u);
    const head = ['Ref', 'Received', 'Name', 'Company', 'Email', 'Phone', 'Team', 'Status', 'Brief', 'Internal note'];
    const lines = [head, ...rows.map((l) => [leadRef(l.id), new Date(l.createdAt).toISOString(), l.name, l.company, l.email, l.phone, TEAM_LABEL[l.team], l.status, l.brief, l.note])]
      .map((r) => r.map(cell).join(','));
    await audit(u.id, 'lead.export', '', { count: rows.length });
    return new Response(`﻿${lines.join('\r\n')}`, {
      headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="gecko-leads-${new Date().toISOString().slice(0, 10)}.csv"`, 'Cache-Control': 'no-store' },
    });
  } catch (e) {
    if (e instanceof Forbidden) return new Response('Sign in to export leads.', { status: 401 });
    throw e;
  }
}
