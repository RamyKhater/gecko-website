'use client';

import { useActionState } from 'react';
import { TextField, Button } from '@/components/ui';
import { requestLink, type LoginState } from '@/app/admin/auth-actions';

export function LoginForm({ expired }: { expired: boolean }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(requestLink, { status: 'idle' });
  if (state.status === 'sent') {
    return (
      <div role="status" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Check your inbox</p>
        <p>If <strong>{state.email}</strong> has access to Gecko Admin, a sign-in link is on its way. It works once and expires in 15 minutes.</p>
        <form action={action}><input type="hidden" name="email" value={state.email} /><button type="submit" className="adm-link-btn" disabled={pending} style={{ color: 'var(--text-accent)' }}>Send it again</button></form>
      </div>
    );
  }
  return (
    <form action={action} style={{ display: 'flex', flexDirection: 'column', gap: 24 }} noValidate>
      {expired && <p className="adm-msg adm-msg--err" role="alert">That link has expired or was already used. Request a new one.</p>}
      <TextField id="email" name="email" label="Work email" type="email" placeholder="name@company.com" autoComplete="email" error={state.status === 'error' ? state.message : undefined} />
      <Button variant="primary" size="lg" type="submit" icon="arrowRight" disabled={pending}>{pending ? 'Sending…' : 'Email me a sign-in link'}</Button>
      <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No password needed. Only people an admin has invited can sign in.</p>
    </form>
  );
}
