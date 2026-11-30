import type { Metadata } from 'next';
import { Logo, Button } from '@/components/ui';
import { verifyLink } from '@/app/admin/auth-actions';

export const metadata: Metadata = { title: 'Sign in', referrer: 'same-origin' };

// The link only shows a button: email scanners that open links cannot use up the token, only a real click can.
export default async function Verify({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token = '' } = await searchParams;
  return (
    <div className="adm-login" data-theme="dark">
      <div className="adm-login__dots" aria-hidden="true" />
      <main className="adm-login__card">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Logo variant="full" height={28} />
          <h1>Continue to Gecko Admin</h1>
          <p>Click below to finish signing in on this device.</p>
        </div>
        <form action={verifyLink}>
          <input type="hidden" name="token" value={token} />
          <Button variant="primary" size="lg" type="submit" icon="arrowRight">Sign in</Button>
        </form>
      </main>
    </div>
  );
}
