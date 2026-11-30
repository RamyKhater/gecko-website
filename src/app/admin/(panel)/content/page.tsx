import type { Metadata } from 'next';
import Link from 'next/link';
import { asc, eq } from 'drizzle-orm';
import { requireUser, teamScope } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { contentItems, CONTENT_TYPES, type ContentType } from '@/lib/db/schema';
import { Tag } from '@/components/ui';
import { TYPE_LABEL, CONTENT_TEAM_LABEL, titleOf } from '@/lib/content-types';
import { splitDraft, hasUnpublishedChanges } from '@/lib/content-draft';
import { relativeDay } from '@/lib/format';
import { createItem } from '@/app/admin/admin-actions';

export const metadata: Metadata = { title: 'Content' };

export default async function ContentPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const u = await requireUser();
  const { tab: rawTab } = await searchParams;
  const tab: ContentType = (CONTENT_TYPES as readonly string[]).includes(rawTab ?? '') ? (rawTab as ContentType) : 'case';
  const db = await getDb();
  const scope = teamScope(u);
  const rows = (await db.select().from(contentItems).where(eq(contentItems.type, tab)).orderBy(asc(contentItems.sort), asc(contentItems.id)))
    .filter((r) => !scope || r.team === scope || splitDraft(r.draft, r).meta.team === scope);
  const canWrite = u.role !== 'viewer';
  return (
    <>
      <header className="adm-head">
        <h1 className="adm-h1">Content</h1>
        {canWrite && (
          <form action={createItem.bind(null, tab)} className="adm-actions">
            <button type="submit" className="gx-btn gx-btn--primary gx-btn--sm"><span>{TYPE_LABEL[tab].cta}</span></button>
          </form>
        )}
      </header>
      <div role="tablist" aria-label="Content type" className="adm-tabs">
        {CONTENT_TYPES.map((t) => <Link key={t} role="tab" aria-selected={t === tab} className="adm-tab" href={`/admin/content/?tab=${t}`}>{TYPE_LABEL[t].many}</Link>)}
      </div>
      <div className="adm-table">
        <div className="adm-thead adm-content-grid"><span>Title</span><span>Team</span><span>Status</span><span>Updated</span><span></span></div>
        {rows.length === 0 && <div className="adm-empty">Nothing here yet.</div>}
        {rows.map((r) => {
          const { meta, data } = splitDraft(r.draft, r);
          const changes = hasUnpublishedChanges(r);
          const status = !r.published ? ['draft', 'Draft'] : changes ? ['changes', 'Unpublished changes'] : ['published', 'Published'];
          return (
            <div key={r.id} className="adm-row adm-content-grid">
              <span style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                <span className="adm-cell-title"><strong>{titleOf(tab, data)}</strong><span>/{tab === 'case' ? 'work' : tab === 'article' ? 'insights' : 'about'}{tab === 'team' ? '' : `/${meta.slug}`}</span></span>
                {(r.published ? r.featured : meta.featured) && <span className="adm-featured">{tab === 'team' ? 'Founder' : 'Featured'}</span>}
              </span>
              <span><Tag tone={meta.team === 'unsure' ? 'neutral' : meta.team}>{CONTENT_TEAM_LABEL[meta.team]}</Tag></span>
              <span><span className={`pill pill--${status[0]}`}>{status[1]}</span></span>
              <span className="adm-cell-muted">{relativeDay(r.updatedAt)}</span>
              <Link href={`/admin/content/${tab}/${r.id}/`} style={{ display: 'inline-flex', alignItems: 'center', minHeight: 44, fontSize: 14, fontWeight: 600, textDecoration: 'none' }}>{canWrite ? 'Edit' : 'View'}</Link>
            </div>
          );
        })}
      </div>
      <p className="adm-note">Drafts are only visible here. Published items appear on the website straight away; edits to a published item go live when you click Update.</p>
    </>
  );
}
