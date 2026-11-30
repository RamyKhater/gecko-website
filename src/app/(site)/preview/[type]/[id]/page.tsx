import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { requireUser } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { contentItems } from '@/lib/db/schema';
import { splitDraft } from '@/lib/content-draft';
import { CaseStudyView, ArticleView } from '@/components/views';
import { EMPTY, type CaseData, type ArticleData } from '@/lib/content-types';

export const metadata: Metadata = { title: 'Preview', robots: { index: false, follow: false } };

export default async function Preview({ params }: { params: Promise<{ type: string; id: string }> }) {
  await requireUser();
  const { type, id } = await params;
  const db = await getDb();
  const [item] = await db.select().from(contentItems).where(eq(contentItems.id, Number(id) || 0)).limit(1);
  if (!item || item.type !== type || type === 'team') notFound();
  const { meta, data } = splitDraft(item.draft, item);
  return (
    <>
      <div role="note" style={{ position: 'sticky', top: 0, zIndex: 60, background: 'var(--status-warning)', color: 'var(--ink-950)', textAlign: 'center', padding: '10px 16px', fontSize: 14, fontWeight: 600 }}>
        Draft preview. This is not live. <a href={`/admin/content/${type}/${id}/`} style={{ color: 'inherit' }}>Back to the editor</a>
      </div>
      {type === 'case'
        ? <CaseStudyView team={meta.team} data={{ ...EMPTY.case, ...data } as CaseData} />
        : <ArticleView team={meta.team} data={{ ...EMPTY.article, ...data } as ArticleData} />}
    </>
  );
}
