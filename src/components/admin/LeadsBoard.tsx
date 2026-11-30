'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Tag, Button } from '@/components/ui';
import { updateLead } from '@/app/admin/admin-actions';
import { TEAM_LABEL } from '@/lib/content-types';
import type { LeadStatus, TeamKey } from '@/lib/db/schema';

export type LeadRow = {
  id: number; ref: string; name: string; company: string; email: string; phone: string; team: TeamKey; brief: string;
  status: LeadStatus; note: string; notifyError: string | null; received: string; receivedFull: string;
};

const STATUS_LABEL: Record<LeadStatus, string> = { new: 'New', contacted: 'Contacted', won: 'Won', lost: 'Lost' };
const FILTERS: { id: 'all' | LeadStatus; label: string }[] = [{ id: 'all', label: 'All' }, { id: 'new', label: 'New' }, { id: 'contacted', label: 'Contacted' }, { id: 'won', label: 'Won' }, { id: 'lost', label: 'Lost' }];
const tone = (t: TeamKey) => (t === 'unsure' ? 'neutral' : t);

export function LeadsBoard({ leads, newsletter, readOnly, initialId, scopeLabel }: { leads: LeadRow[]; newsletter: number; readOnly: boolean; initialId?: number; scopeLabel?: string }) {
  const router = useRouter();
  const [filter, setFilter] = useState<'all' | LeadStatus>('all');
  const [selectedId, setSelectedId] = useState<number | undefined>(initialId && leads.some((l) => l.id === initialId) ? initialId : leads[0]?.id);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string>();
  const [saved, setSaved] = useState<string>();
  const [pending, start] = useTransition();

  const shown = useMemo(() => leads.filter((l) => filter === 'all' || l.status === filter), [leads, filter]);
  const sel = leads.find((l) => l.id === selectedId);
  useEffect(() => { setNote(sel?.note ?? ''); setError(undefined); setSaved(undefined); }, [sel?.id, sel?.note]);

  const count = (s: LeadStatus) => leads.filter((l) => l.status === s).length;
  const act = (patch: Parameters<typeof updateLead>[1], okMsg?: string) => {
    if (!sel) return;
    setError(undefined); setSaved(undefined);
    start(async () => {
      const r = await updateLead(sel.id, patch);
      if (!r.ok) setError(r.error); else { if (okMsg) setSaved(okMsg); router.refresh(); }
    });
  };

  return (
    <>
      <div className="adm-kpis">
        <div className="adm-kpi"><span className="adm-label">New briefs</span><span className="adm-kpi__value">{count('new')}</span><span className="adm-kpi__note">Waiting for a first reply</span></div>
        <div className="adm-kpi"><span className="adm-label">In conversation</span><span className="adm-kpi__value">{count('contacted')}</span><span className="adm-kpi__note">Contacted, not closed</span></div>
        <div className="adm-kpi"><span className="adm-label">Won</span><span className="adm-kpi__value">{count('won')}</span><span className="adm-kpi__note">{scopeLabel ? `For ${scopeLabel}` : 'All time'}</span></div>
        <div className="adm-kpi"><span className="adm-label">Newsletter</span><span className="adm-kpi__value">{newsletter}</span><span className="adm-kpi__note">Sign-ups, kept until an email tool is connected</span></div>
      </div>

      <div role="group" aria-label="Filter leads by status" className="adm-chips">
        {FILTERS.map((f) => (
          <button key={f.id} type="button" className="adm-chip" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
            {f.label}<span className="adm-chip__count">{f.id === 'all' ? leads.length : count(f.id)}</span>
          </button>
        ))}
      </div>

      <div className="adm-cols">
        <div className="adm-table" style={{ flex: '3 1 480px' }}>
          <div className="adm-thead adm-leads-grid"><span>Lead</span><span>Team</span><span>Received</span><span>Status</span></div>
          {shown.length === 0 && <div className="adm-empty">{leads.length === 0 ? 'No briefs yet. They appear here as soon as someone sends the contact form.' : 'No leads with this status.'}</div>}
          {shown.map((l) => (
            <button key={l.id} type="button" className="adm-row adm-leads-grid" aria-pressed={l.id === selectedId} onClick={() => setSelectedId(l.id)}>
              <span className="adm-cell-title"><strong>{l.name}</strong><span>{l.company}</span></span>
              <span><Tag tone={tone(l.team)}>{TEAM_LABEL[l.team]}</Tag></span>
              <span className="adm-cell-muted" title={new Date(l.receivedFull).toLocaleString()}>{l.received}</span>
              <span><span className={`pill pill--${l.status}`}>{STATUS_LABEL[l.status]}</span></span>
            </button>
          ))}
        </div>

        {sel && (
          <section className="adm-card" style={{ flex: '2 1 360px' }} aria-label={`Brief from ${sel.name}`}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span className="adm-label">{sel.ref} · {sel.received}</span>
              <h2 className="adm-h1" style={{ fontSize: 26, lineHeight: '32px' }}>{sel.name}</h2>
              <span style={{ fontSize: 15, color: 'var(--text-secondary)' }}>{sel.company}</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              <Tag tone={tone(sel.team)}>{TEAM_LABEL[sel.team]}</Tag>
              <a href={`mailto:${sel.email}`} style={{ fontSize: 14, fontWeight: 500 }}>{sel.email}</a>
              {sel.phone ? <a href={`tel:${sel.phone.replace(/\s/g, '')}`} style={{ fontSize: 14 }}>{sel.phone}</a> : <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>No phone given</span>}
            </div>
            {sel.notifyError && <p className="adm-msg adm-msg--err">The team email was not sent: {sel.notifyError}</p>}
            <p className="adm-brief">{sel.brief}</p>
            <fieldset className="adm-fieldset" disabled={readOnly || pending}>
              <legend>Status</legend>
              <div className="adm-chips">
                {(['new', 'contacted', 'won', 'lost'] as LeadStatus[]).map((k) => (
                  <button key={k} type="button" className="adm-chip" aria-pressed={sel.status === k} onClick={() => sel.status !== k && act({ status: k })}>{STATUS_LABEL[k]}</button>
                ))}
              </div>
            </fieldset>
            <div className="gx-field">
              <label className="gx-field__label" htmlFor="lead-note">Internal note<span className="gx-field__opt"> (optional)</span></label>
              <textarea id="lead-note" rows={4} className="gx-field__control" placeholder="Visible to the team only" value={note} disabled={readOnly}
                onChange={(e) => setNote(e.target.value)} onBlur={() => note !== sel.note && act({ note }, 'Note saved.')} />
            </div>
            {error && <p className="adm-msg adm-msg--err" role="alert">{error}</p>}
            {saved && <p className="adm-msg adm-msg--ok" role="status">{saved}</p>}
            <div className="adm-actions">
              <Button variant="primary" icon="mail" href={`mailto:${sel.email}?subject=${encodeURIComponent(`Your brief to Gecko Solutions (${sel.ref})`)}`}>Reply by email</Button>
              {!readOnly && (
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 600 }}>
                  Assign to team
                  <select className="adm-small-select" value={sel.team} disabled={pending} onChange={(e) => act({ team: e.target.value as TeamKey }, 'Team updated.')}>
                    {(Object.keys(TEAM_LABEL) as TeamKey[]).map((t) => <option key={t} value={t}>{TEAM_LABEL[t]}</option>)}
                  </select>
                </label>
              )}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
