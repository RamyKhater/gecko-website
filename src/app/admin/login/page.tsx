import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Logo } from '@/components/ui';
import { LoginForm } from '@/components/admin/LoginForm';
import { getSessionUser } from '@/lib/auth';

export const metadata: Metadata = { title: 'Sign in' };

export default async function Login({ searchParams }: { searchParams: Promise<{ expired?: string }> }) {
  if (await getSessionUser()) redirect('/admin/leads/');
  const { expired } = await searchParams;
  return (
    <div className="adm-login" data-theme="dark">
      <div className="adm-login__dots" aria-hidden="true" />
      <div className="adm-login__mark" aria-hidden="true"><Logo variant="mark" height={520} label="" /></div>
      <main className="adm-login__card">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Logo variant="full" height={28} />
          <h1>Sign in to Gecko Admin</h1>
          <p>Manage leads, case studies, articles and site settings.</p>
        </div>
        <LoginForm expired={expired === '1'} />
      </main>
    </div>
  );
}
