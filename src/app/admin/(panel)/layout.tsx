import type { ReactNode } from 'react';
import { Logo } from '@/components/ui';
import { AdminNav } from '@/components/admin/AdminNav';
import { requireUser } from '@/lib/auth';
import { signOutAction } from '@/app/admin/auth-actions';
import { TEAM_LABEL } from '@/lib/content-types';
import { initials } from '@/lib/format';

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const u = await requireUser();
  return (
    <div className="adm" data-theme="light">
      <aside className="adm-side">
        <div className="adm-side__brand">
          <Logo variant="full" tone="dark" height={22} />
          <span className="adm-label">Admin</span>
        </div>
        <AdminNav role={u.role} />
        <div className="adm-user">
          <span className="adm-avatar" aria-hidden="true">{initials(u.name, u.email)}</span>
          <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <span className="adm-user__name">{u.name || u.email}</span>
            <span className="adm-user__role">{u.role}{u.role === 'editor' && u.team ? ` · ${TEAM_LABEL[u.team]}` : ''}</span>
          </div>
          <form action={signOutAction}><button type="submit" className="adm-signout">Sign out</button></form>
        </div>
      </aside>
      <main className="adm-main" id="main">{children}</main>
    </div>
  );
}
