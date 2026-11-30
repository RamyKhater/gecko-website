'use server';

import { redirect } from 'next/navigation';
import { startLogin, completeLogin, signOut, getSessionUser } from '@/lib/auth';
import { audit } from '@/lib/audit';

export type LoginState = { status: 'idle' | 'sent' | 'error'; message?: string; email?: string };

export async function requestLink(_prev: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get('email') || '');
  const r = await startLogin(email);
  if (!r.ok) return { status: 'error', message: r.error, email };
  return { status: 'sent', email };
}

export async function verifyLink(form: FormData) {
  const ok = await completeLogin(String(form.get('token') || ''));
  redirect(ok ? '/admin/leads/' : '/admin/login/?expired=1');
}

export async function signOutAction() {
  const u = await getSessionUser();
  await signOut();
  if (u) await audit(u.id, 'auth.sign_out', u.email);
  redirect('/admin/login/');
}
