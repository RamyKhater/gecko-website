'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon, type IconName } from '@/components/ui';
import type { Role } from '@/lib/db/schema';

const ITEMS: { href: string; label: string; icon: IconName; roles?: Role[] }[] = [
  { href: '/admin/leads/', label: 'Leads', icon: 'mail' },
  { href: '/admin/content/', label: 'Content', icon: 'layers' },
  { href: '/admin/settings/', label: 'Settings', icon: 'menu', roles: ['admin'] },
];

export function AdminNav({ role }: { role: Role }) {
  const path = usePathname() || '';
  return (
    <nav aria-label="Admin" className="adm-nav">
      {ITEMS.filter((i) => !i.roles || i.roles.includes(role)).map((i) => {
        const on = path.startsWith(i.href.replace(/\/$/, ''));
        return <Link key={i.href} href={i.href} aria-current={on ? 'page' : undefined}><Icon name={i.icon} size={20} />{i.label}</Link>;
      })}
    </nav>
  );
}
