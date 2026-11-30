import type { Metadata } from 'next';
import { requireUser } from '@/lib/auth';
import { leadsFor, newsletterCount } from '@/lib/admin-queries';
import { LeadsBoard, type LeadRow } from '@/components/admin/LeadsBoard';
import { relativeDay, leadRef } from '@/lib/format';

export const metadata: Metadata = { title: 'Leads' };

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ lead?: string }> }) {
  const u = await requireUser();
  const [rows, subs] = await Promise.all([leadsFor(u), newsletterCount()]);
  const { lead } = await searchParams;
  const data: LeadRow[] = rows.map((l) => ({
    id: l.id, ref: leadRef(l.id), name: l.name, company: l.company, email: l.email, phone: l.phone, team: l.team, brief: l.brief,
    status: l.status, note: l.note, notifyError: l.notifyError, received: relativeDay(l.createdAt), receivedFull: new Date(l.createdAt).toISOString(),
  }));
  return (
    <>
      <header className="adm-head">
        <h1 className="adm-h1">Leads</h1>
        <div className="adm-actions"><a className="gx-btn gx-btn--secondary gx-btn--sm" href="/admin/leads/export/" download><span>Export CSV</span></a></div>
      </header>
      <LeadsBoard leads={data} newsletter={subs} readOnly={u.role === 'viewer'} initialId={lead ? Number(lead) : undefined}
        scopeLabel={u.role === 'editor' && u.team ? 'your team' : undefined} />
    </>
  );
}
