'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui';
import { saveSettings, inviteUser, updateUser } from '@/app/admin/admin-actions';
import type { Role, SiteSettings, TeamKey } from '@/lib/db/schema';
import { TEAM_LABEL } from '@/lib/content-types';
import { initials } from '@/lib/format';

type UserRow = { id: number; email: string; name: string; role: Role; team: TeamKey | null; active: boolean; lastSignIn: string | null };

function Input({ id, label, value, onChange, type = 'text', placeholder, optional }: { id: string; label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string; optional?: boolean }) {
  return (
    <div className="gx-field">
      <label className="gx-field__label" htmlFor={id}>{label}{optional && <span className="gx-field__opt"> (optional)</span>}</label>
      <input id={id} type={type} className="gx-field__control" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

const ROLE_LABEL: Record<Role, string> = { admin: 'Admin', editor: 'Editor', viewer: 'Viewer' };

export function SettingsForm({ initial, users, meId }: { initial: SiteSettings; users: UserRow[]; meId: number }) {
  const router = useRouter();
  const [s, setS] = useState<SiteSettings>(initial);
  const [msg, setMsg] = useState<{ ok: boolean; text: string }>();
  const [userMsg, setUserMsg] = useState<{ ok: boolean; text: string }>();
  const [pending, start] = useTransition();
  const [invite, setInvite] = useState({ email: '', name: '', role: 'editor' as Role, team: 'tech' as TeamKey | '' });
  const [showInvite, setShowInvite] = useState(false);

  const f = (k: keyof SiteSettings) => (v: string) => setS((p) => ({ ...p, [k]: v }));
  const r = (k: TeamKey) => (v: string) => setS((p) => ({ ...p, recipients: { ...p.recipients, [k]: v } }));

  const save = () => start(async () => { const res = await saveSettings(s); setMsg(res.ok ? { ok: true, text: res.message || 'Saved.' } : { ok: false, text: res.error }); });
  const onInvite = (e: FormEvent) => {
    e.preventDefault();
    start(async () => {
      const res = await inviteUser(invite);
      setUserMsg(res.ok ? { ok: true, text: res.message || 'Invited.' } : { ok: false, text: res.error });
      if (res.ok) { setInvite({ email: '', name: '', role: 'editor', team: 'tech' }); setShowInvite(false); router.refresh(); }
    });
  };
  const change = (id: number, patch: Parameters<typeof updateUser>[1]) => start(async () => {
    const res = await updateUser(id, patch);
    setUserMsg(res.ok ? undefined : { ok: false, text: res.error });
    router.refresh();
  });

  return (
    <>
      <div className="adm-cols">
        <div className="adm-col-main" style={{ flex: '1 1 480px' }}>
          <section className="adm-card">
            <h2 className="adm-h2">Company details</h2>
            <p className="adm-sub">Shown on the Contact and About pages and in the footer. Empty fields show a [placeholder] on the site.</p>
            <div className="adm-grid2">
              <Input id="contactEmail" label="Contact email" type="email" placeholder="hello@your-domain" value={s.contactEmail} onChange={f('contactEmail')} />
              <Input id="phone" label="Phone" type="tel" value={s.phone} onChange={f('phone')} optional />
              <Input id="uaeCity" label="UAE city" placeholder="City" value={s.uaeCity} onChange={f('uaeCity')} />
              <Input id="egyptCity" label="Egypt city" placeholder="City" value={s.egyptCity} onChange={f('egyptCity')} />
            </div>
          </section>
          <section className="adm-card">
            <h2 className="adm-h2">Where briefs go</h2>
            <p className="adm-sub">Each brief lands in Leads and is emailed to the team it names. If a team has no address, the contact email is used.</p>
            {(Object.keys(TEAM_LABEL) as TeamKey[]).map((k) => (
              <Input key={k} id={`r-${k}`} label={TEAM_LABEL[k]} type="email" placeholder={`${k === 'unsure' ? 'hello' : k}@your-domain`} value={s.recipients[k]} onChange={r(k)} />
            ))}
          </section>
          <section className="adm-card">
            <h2 className="adm-h2">Social links</h2>
            <div className="adm-grid2">
              <Input id="linkedin" label="LinkedIn" placeholder="linkedin.com/company/…" value={s.linkedin} onChange={f('linkedin')} optional />
              <Input id="instagram" label="Instagram" placeholder="instagram.com/…" value={s.instagram} onChange={f('instagram')} optional />
            </div>
          </section>
        </div>

        <section className="adm-card" style={{ flex: '1 1 400px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <h2 className="adm-h2">Users and roles</h2>
            <Button variant="secondary" size="sm" onClick={() => setShowInvite((v) => !v)}>{showInvite ? 'Cancel' : 'Invite user'}</Button>
          </div>
          {showInvite && (
            <form onSubmit={onInvite} style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: 16, borderRadius: 10, background: 'var(--bg-raised)' }}>
              <Input id="inv-email" label="Work email" type="email" value={invite.email} onChange={(v) => setInvite((p) => ({ ...p, email: v }))} />
              <Input id="inv-name" label="Name" value={invite.name} onChange={(v) => setInvite((p) => ({ ...p, name: v }))} optional />
              <div className="adm-inline">
                <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, fontWeight: 600 }}>Role
                  <select className="adm-small-select" value={invite.role} onChange={(e) => setInvite((p) => ({ ...p, role: e.target.value as Role }))}>
                    {(Object.keys(ROLE_LABEL) as Role[]).map((k) => <option key={k} value={k}>{ROLE_LABEL[k]}</option>)}
                  </select>
                </label>
                {invite.role === 'editor' && (
                  <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, fontWeight: 600 }}>Team
                    <select className="adm-small-select" value={invite.team} onChange={(e) => setInvite((p) => ({ ...p, team: e.target.value as TeamKey | '' }))}>
                      {(['creative', 'tech', 'marketing'] as TeamKey[]).map((k) => <option key={k} value={k}>{TEAM_LABEL[k]}</option>)}
                      <option value="">All teams</option>
                    </select>
                  </label>
                )}
              </div>
              <Button type="submit" disabled={pending}>Send invite</Button>
            </form>
          )}
          {userMsg && <p className={`adm-msg ${userMsg.ok ? 'adm-msg--ok' : 'adm-msg--err'}`} role={userMsg.ok ? 'status' : 'alert'}>{userMsg.text}</p>}
          <div>
            {users.map((u) => (
              <div key={u.id} className="adm-userrow" style={u.active ? undefined : { opacity: 0.6 }}>
                <span className="adm-avatar adm-avatar--muted" aria-hidden="true">{initials(u.name, u.email)}</span>
                <div className="adm-userrow__body">
                  <strong>{u.name || u.email}{u.id === meId ? ' (you)' : ''}</strong>
                  <span>{u.name ? `${u.email} · ` : ''}{u.role === 'editor' ? (u.team ? TEAM_LABEL[u.team] : 'All teams') : 'All teams'}{u.lastSignIn ? ` · last in ${u.lastSignIn}` : ' · not signed in yet'}</span>
                </div>
                {u.id === meId ? <span className={`pill pill--${u.role}`}>{ROLE_LABEL[u.role]}</span> : (
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <select aria-label={`Role for ${u.email}`} className="adm-small-select" value={u.role} disabled={pending} onChange={(e) => change(u.id, { role: e.target.value as Role })}>
                      {(Object.keys(ROLE_LABEL) as Role[]).map((k) => <option key={k} value={k}>{ROLE_LABEL[k]}</option>)}
                    </select>
                    {u.role === 'editor' && (
                      <select aria-label={`Team for ${u.email}`} className="adm-small-select" value={u.team ?? ''} disabled={pending} onChange={(e) => change(u.id, { team: e.target.value as TeamKey | '' })}>
                        {(['creative', 'tech', 'marketing'] as TeamKey[]).map((k) => <option key={k} value={k}>{TEAM_LABEL[k]}</option>)}
                        <option value="">All teams</option>
                      </select>
                    )}
                    <button type="button" className={`adm-link-btn${u.active ? ' adm-link-btn--danger' : ''}`} disabled={pending} onClick={() => change(u.id, { active: !u.active })}>{u.active ? 'Deactivate' : 'Reactivate'}</button>
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="adm-roles">
            <span className="adm-label">Roles</span>
            <span><strong>Admin</strong>: everything, including users and settings.<br /><strong>Editor</strong>: leads and content for their team.<br /><strong>Viewer</strong>: read-only.</span>
          </div>
        </section>
      </div>
      {msg && <p className={`adm-msg ${msg.ok ? 'adm-msg--ok' : 'adm-msg--err'}`} role={msg.ok ? 'status' : 'alert'}>{msg.text}</p>}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}><Button variant="primary" disabled={pending} onClick={save}>Save changes</Button></div>
    </>
  );
}
