import type { Metadata } from 'next';
import { asc } from 'drizzle-orm';
import { requireUser } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { getSettings } from '@/lib/data';
import { SettingsForm } from '@/components/admin/SettingsForm';
import { relativeDay } from '@/lib/format';

export const metadata: Metadata = { title: 'Settings' };

export default async function SettingsPage() {
  const me = await requireUser(['admin']);
  const db = await getDb();
  const [settings, people] = await Promise.all([getSettings(), db.select().from(users).orderBy(asc(users.id))]);
  return (
    <>
      <header className="adm-head"><h1 className="adm-h1">Settings</h1></header>
      <SettingsForm
        initial={settings} meId={me.id}
        users={people.map((p) => ({ id: p.id, email: p.email, name: p.name, role: p.role, team: p.team, active: p.active, lastSignIn: p.lastSignInAt ? relativeDay(p.lastSignInAt) : null }))}
      />
    </>
  );
}
