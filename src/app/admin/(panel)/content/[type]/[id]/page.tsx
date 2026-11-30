import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { requireUser, canTouchTeam } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { contentItems, CONTENT_TYPES, type ContentType } from '@/lib/db/schema';
import { TYPE_LABEL, EMPTY } from '@/lib/content-types';
import { splitDraft, hasUnpublishedChanges } from '@/lib/content-draft';
import { EditorForm } from '@/components/admin/EditorForm';

export const metadata: Metadata = { title: 'Edit' };

export default async function EditPage({ params }: { params: Promise<{ type: string; id: string }> }) {
  const u = await requireUser();
  const { type, id } = await params;
  if (!(CONTENT_TYPES as readonly string[]).includes(type)) notFound();
  const db = await getDb();
  const [item] = await db.select().from(contentItems).where(eq(contentItems.id, Number(id) || 0)).limit(1);
  if (!item || item.type !== type) notFound();
  const { meta, data } = splitDraft(item.draft, item);
  const t = type as ContentType;
  const readOnly = u.role === 'viewer' || !canTouchTeam(u, meta.team);
  return (
    <>
      <header className="adm-head">
        <h1 className="adm-h1">{readOnly ? 'View' : 'Edit'} {TYPE_LABEL[t].one}</h1>
      </header>
      <Link href={`/admin/content/?tab=${t}`} className="adm-back">← Content · {TYPE_LABEL[t].many}</Link>
      <EditorForm
        id={item.id} type={t} readOnly={readOnly} lockedTeam={u.role === 'editor' ? u.team : null}
        initialMeta={meta} initialData={{ ...EMPTY[t], ...data }}
        published={!!item.published} changes={hasUnpublishedChanges(item)} liveSlug={item.slug}
      />
    </>
  );
}
