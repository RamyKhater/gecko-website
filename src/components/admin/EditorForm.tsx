'use client';

import { useRef, useState, useTransition, type ChangeEvent, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Icon } from '@/components/ui';
import { saveDraft, publishItem, unpublishItem, deleteItem, uploadImage } from '@/app/admin/admin-actions';
import type { ContentType, TeamKey } from '@/lib/db/schema';
import type { Meta } from '@/lib/content-draft';
import { CONTENT_TEAM_LABEL, TOPIC_LABEL } from '@/lib/content-types';

type Data = Record<string, unknown>;
type Props = { id: number; type: ContentType; readOnly: boolean; lockedTeam: TeamKey | null; initialMeta: Meta; initialData: Data; published: boolean; changes: boolean; liveSlug: string };

function Field({ id, label, value, onChange, hint, multiline, rows = 4, type = 'text', placeholder, optional, error, disabled }: {
  id: string; label: string; value: string; onChange: (v: string) => void; hint?: ReactNode; multiline?: boolean; rows?: number; type?: string; placeholder?: string; optional?: boolean; error?: string; disabled?: boolean;
}) {
  const desc = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
  const common = { id, value, placeholder, disabled, className: 'gx-field__control', 'aria-invalid': error ? true : undefined, 'aria-describedby': desc,
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value) };
  return (
    <div className={`gx-field${error ? ' gx-field--error' : ''}`}>
      <label className="gx-field__label" htmlFor={id}>{label}{optional && <span className="gx-field__opt"> (optional)</span>}</label>
      {multiline ? <textarea rows={rows} {...common} /> : <input type={type} {...common} />}
      {error ? <p id={`${id}-err`} className="gx-field__error">Error: {error}</p> : hint ? <p id={`${id}-hint`} className="gx-field__hint">{hint}</p> : null}
    </div>
  );
}

const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

export function EditorForm({ id, type, readOnly, lockedTeam, initialMeta, initialData, published, changes, liveSlug }: Props) {
  const router = useRouter();
  const [meta, setMeta] = useState<Meta>(initialMeta);
  const [data, setData] = useState<Data>(initialData);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string; field?: string }>();
  const [pending, start] = useTransition();
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const s = (k: string) => String(data[k] ?? '');
  const set = (k: string) => (v: unknown) => { setData((d) => ({ ...d, [k]: v })); setDirty(true); };
  const setM = (patch: Partial<Meta>) => { setMeta((m) => ({ ...m, ...patch })); setDirty(true); };
  const err = (f: string) => (msg && !msg.ok && msg.field === f ? msg.text : undefined);
  const autoSlug = meta.slug.startsWith('untitled-');

  // Suggest a page address from the title while the item still has its placeholder address.
  const titleChanged = (k: string, v: string) => {
    set(k)(v);
    if (autoSlug || !published) {
      const base = type === 'case' ? [k === 'client' ? v : s('client'), k === 'project' ? v : s('project')].filter((x) => x && !x.startsWith('[')).join(' ') : v;
      const next = slugify(base);
      if (next && (autoSlug || meta.slug === slugify(type === 'case' ? [s('client'), s('project')].join(' ') : s(k)))) setMeta((m) => ({ ...m, slug: next }));
    }
  };

  const run = (fn: () => Promise<{ ok: boolean; error?: string; message?: string; field?: string }>) => {
    setMsg(undefined);
    start(async () => {
      const r = await fn();
      if (r.ok) { setMsg({ ok: true, text: r.message || 'Saved.' }); setDirty(false); router.refresh(); }
      else setMsg({ ok: false, text: r.error || 'Something went wrong.', field: r.field });
    });
  };
  const payload = () => ({ meta, data });

  async function onUpload(e: ChangeEvent<HTMLInputElement>, key: string) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true); setMsg(undefined);
    const fd = new FormData(); fd.append('file', file); fd.append('folder', type);
    const r = await uploadImage(fd);
    setUploading(false);
    if (fileRef.current) fileRef.current.value = '';
    if (r.ok && r.url) set(key)(r.url); else if (!r.ok) setMsg({ ok: false, text: r.error });
  }

  const teams: TeamKey[] = type === 'case' ? ['creative', 'tech', 'marketing'] : ['creative', 'tech', 'marketing', 'unsure'];
  const teamLabel = type === 'article' ? TOPIC_LABEL : CONTENT_TEAM_LABEL;
  const teamPicker = (
    <fieldset className="adm-fieldset" disabled={readOnly}>
      <legend>{type === 'article' ? 'Topic' : type === 'case' ? 'Team that led it' : 'Team'}</legend>
      <div className="adm-chips">
        {teams.map((t) => (
          <button key={t} type="button" className="adm-chip" aria-pressed={meta.team === t} disabled={!!lockedTeam && lockedTeam !== t} onClick={() => setM({ team: t })}>{teamLabel[t]}</button>
        ))}
      </div>
      {err('team') && <p className="gx-field__error">Error: {err('team')}</p>}
    </fieldset>
  );
  const publicPath = type === 'case' ? `/work/${meta.slug}/` : type === 'article' ? `/insights/${meta.slug}/` : '/about/';
  const imageKey = type === 'team' ? 'portrait' : 'cover';
  const image = s(imageKey);
  const results = (Array.isArray(data.results) ? data.results : []) as { fig: string; label: string }[];
  const setResult = (i: number, k: 'fig' | 'label', v: string) => {
    const next = [0, 1, 2].map((j) => ({ fig: results[j]?.fig ?? '', label: results[j]?.label ?? '' }));
    next[i][k] = v;
    set('results')(next.filter((r, j) => r.fig || r.label || j < results.length));
  };
  const statusPill = !published ? <span className="pill pill--draft">Draft</span> : changes || dirty ? <span className="pill pill--changes">Unpublished changes</span> : <span className="pill pill--published">Published</span>;
  const featuredLabel = type === 'case' ? 'Feature on the Work page' : type === 'article' ? 'Feature on the Insights page' : 'Show as the founder on the About page';
  const dis = readOnly || pending;

  return (
    <div className="adm-cols">
      <div className="adm-col-main">
        {type === 'case' && (
          <>
            <section className="adm-card">
              <h2 className="adm-h2">Project</h2>
              <div className="adm-grid2">
                <Field id="client" label="Client" placeholder="Client name" value={s('client')} onChange={(v) => titleChanged('client', v)} error={err('client')} disabled={readOnly} />
                <Field id="project" label="Project name" placeholder="e.g. Resident app" value={s('project')} onChange={(v) => titleChanged('project', v)} disabled={readOnly} />
              </div>
              {teamPicker}
              <Field id="kind" label="Project type" placeholder="e.g. Community app" value={s('kind')} onChange={set('kind')} hint="Shown as a tag on project cards." optional disabled={readOnly} />
              <Field id="summary" label="One-line summary" placeholder="What we did and the result, in one line" value={s('summary')} onChange={set('summary')} hint="Shown on project cards across the site." disabled={readOnly} />
            </section>
            <section className="adm-card">
              <h2 className="adm-h2">Story</h2>
              <Field id="challenge" label="The challenge" multiline rows={5} value={s('challenge')} onChange={set('challenge')} disabled={readOnly} hint="Blank lines start new paragraphs." />
              <Field id="whatWeDid" label="What we did" multiline rows={7} value={s('whatWeDid')} onChange={set('whatWeDid')} disabled={readOnly} hint="Blank lines start new paragraphs. **bold**, *italic* and [links](https://…) work." />
            </section>
            <section className="adm-card">
              <h2 className="adm-h2">Results</h2>
              <p className="adm-sub">Up to three figures, each with a short label. Only publish numbers the client has approved.</p>
              {[0, 1, 2].map((i) => (
                <div key={i} className="adm-results">
                  <Field id={`fig${i}`} label={`Figure ${i + 1}`} placeholder="e.g. 3x" value={results[i]?.fig ?? ''} onChange={(v) => setResult(i, 'fig', v)} disabled={readOnly} />
                  <Field id={`lab${i}`} label={`Label ${i + 1}`} placeholder="e.g. more qualified leads" value={results[i]?.label ?? ''} onChange={(v) => setResult(i, 'label', v)} disabled={readOnly} />
                </div>
              ))}
            </section>
          </>
        )}
        {type === 'article' && (
          <>
            <section className="adm-card">
              <h2 className="adm-h2">Article</h2>
              <Field id="title" label="Title" value={s('title')} onChange={(v) => titleChanged('title', v)} error={err('title')} disabled={readOnly} />
              {teamPicker}
              <div className="adm-grid2">
                <Field id="author" label="Author" value={s('author')} onChange={set('author')} optional disabled={readOnly} />
                <Field id="publishDate" label="Publish date" type="date" value={s('publishDate')} onChange={set('publishDate')} optional disabled={readOnly} />
                <Field id="readTime" label="Read time (minutes)" placeholder="e.g. 6" value={s('readTime')} onChange={set('readTime')} optional disabled={readOnly} />
              </div>
            </section>
            <section className="adm-card">
              <h2 className="adm-h2">Body</h2>
              <Field id="body" label="Article text" multiline rows={18} value={s('body')} onChange={set('body')} disabled={readOnly}
                hint={<>Blank lines start new paragraphs. Use <code>## </code> for a heading, <code>- </code> for a list, <code>**bold**</code>, <code>*italic*</code> and <code>[link text](https://…)</code>.</>} />
            </section>
          </>
        )}
        {type === 'team' && (
          <section className="adm-card">
            <h2 className="adm-h2">Person</h2>
            <div className="adm-grid2">
              <Field id="name" label="Name" value={s('name')} onChange={(v) => titleChanged('name', v)} error={err('name')} disabled={readOnly} />
              <Field id="role" label="Role" placeholder="e.g. Tech Solutions lead" value={s('role')} onChange={set('role')} disabled={readOnly} />
            </div>
            {teamPicker}
            <Field id="bio" label="Short bio" multiline rows={5} value={s('bio')} onChange={set('bio')} optional disabled={readOnly} />
            <Field id="tags" label="Brands or highlights" value={Array.isArray(data.tags) ? (data.tags as string[]).join(', ') : s('tags')} onChange={(v) => set('tags')(v.split(','))} hint="Separate with commas. Shown as tags." optional disabled={readOnly} />
          </section>
        )}
        <section className="adm-card">
          <h2 className="adm-h2">{type === 'team' ? 'Internal' : 'Search and sharing'}</h2>
          <Field id="slug" label={type === 'team' ? 'Reference' : 'Page address'} placeholder="client-project-name" value={meta.slug} onChange={(v) => setM({ slug: v.toLowerCase() })} error={err('slug')} disabled={readOnly}
            hint={type === 'team' ? 'A short unique name, used internally.' : <>The page will be at <code>{publicPath}</code>{published && liveSlug !== meta.slug ? ' after you click Update. The old address will stop working.' : ''}</>} />
          {type !== 'team' && <Field id="seoDescription" label="Search description" multiline rows={3} value={s('seoDescription')} onChange={set('seoDescription')} hint={`About 150 characters (${s('seoDescription').length} now). Shown in Google results and link previews.`} optional disabled={readOnly} />}
        </section>
      </div>

      <div className="adm-col-side">
        <section className="adm-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><h2 className="adm-h2">Publish</h2>{statusPill}</div>
          <label className="adm-check"><input type="checkbox" checked={meta.featured} disabled={readOnly} onChange={(e) => setM({ featured: e.target.checked })} />{featuredLabel}</label>
          {msg && <p className={`adm-msg ${msg.ok ? 'adm-msg--ok' : 'adm-msg--err'}`} role={msg.ok ? 'status' : 'alert'}>{msg.text}</p>}
          {!readOnly && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Button variant="primary" disabled={dis || uploading} onClick={() => run(() => publishItem(id, payload()))}>{pending ? 'Working…' : published ? 'Update' : 'Publish'}</Button>
              <Button variant="secondary" disabled={dis || uploading} onClick={() => run(() => saveDraft(id, payload()))}>Save draft</Button>
            </div>
          )}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
            {type !== 'team' && <a href={`/preview/${type}/${id}/`} target="_blank" rel="noopener" style={{ fontSize: 14, fontWeight: 600 }}>Preview draft{dirty ? ' (save first)' : ''}</a>}
            {published && <a href={type === 'team' ? '/about/' : `${type === 'case' ? '/work' : '/insights'}/${liveSlug}/`} target="_blank" rel="noopener" style={{ fontSize: 14, fontWeight: 600 }}>View live page</a>}
          </div>
          {!readOnly && published && <button type="button" className="adm-link-btn" disabled={dis} onClick={() => confirm('Take this off the website? It stays here as a draft.') && run(() => unpublishItem(id))}>Unpublish</button>}
          {!readOnly && !published && <button type="button" className="adm-link-btn adm-link-btn--danger" disabled={dis} onClick={() => confirm('Delete this draft permanently? This cannot be undone.') && run(() => deleteItem(id) as Promise<{ ok: boolean; error?: string }>)}>Delete draft</button>}
        </section>
        <section className="adm-card">
          <h2 className="adm-h2">{type === 'team' ? 'Portrait' : 'Cover image'}</h2>
          <label className="adm-upload" style={type === 'team' ? { aspectRatio: '4 / 5' } : undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {image && <img src={image} alt="" />}
            {!image && <><Icon name="layers" size={20} />{uploading ? 'Uploading…' : 'Upload image'}<span className="adm-upload__hint">JPG, PNG or WebP, up to 4 MB{type === 'team' ? '' : ', 1600px wide or more'}</span></>}
            {!readOnly && <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" aria-label={image ? 'Replace image' : 'Upload image'} onChange={(e) => onUpload(e, imageKey)} disabled={uploading} />}
          </label>
          {image && !readOnly && <div style={{ display: 'flex', gap: 16 }}><span className="adm-note">{uploading ? 'Uploading…' : 'Click the image to replace it.'}</span><button type="button" className="adm-link-btn adm-link-btn--danger" onClick={() => set(imageKey)('')}>Remove</button></div>}
        </section>
      </div>
    </div>
  );
}
