import type { ReactNode } from 'react';
import { NavBar } from '@/components/interactive';
import { Footer } from '@/components/ui';
import { getSettings } from '@/lib/data';

// Pages render on request from cached data, so publishing in the admin shows up within seconds.
export const dynamic = 'force-dynamic';

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const s = await getSettings();
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <NavBar />
      <main id="main">{children}</main>
      <Footer linkedin={s.linkedin} instagram={s.instagram} />
    </>
  );
}
