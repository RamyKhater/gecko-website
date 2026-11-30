import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@/styles/admin.css';

export const metadata: Metadata = { title: { default: 'Gecko Admin', template: '%s · Gecko Admin' }, robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default function AdminRoot({ children }: { children: ReactNode }) {
  return children;
}
