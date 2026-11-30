import type { ReactNode } from 'react';

/**
 * Small, safe Markdown renderer for article bodies: builds React elements (never raw HTML).
 * Supports paragraphs, ## / ### headings, - and 1. lists, > quotes, **bold**, *italic* and [links](https://…).
 */
function inline(text: string, key = 0): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\(((?:https?:\/\/|\/|mailto:)[^)\s]+)\))/g;
  let last = 0; let m: RegExpExecArray | null; let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = `${key}-${i++}`;
    if (m[2]) out.push(<strong key={k}>{m[2]}</strong>);
    else if (m[3]) out.push(<em key={k}>{m[3]}</em>);
    else if (m[4]) {
      const ext = /^https?:/.test(m[5]);
      out.push(<a key={k} href={m[5]} {...(ext ? { rel: 'noopener noreferrer', target: '_blank' } : {})}>{m[4]}</a>);
    }
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Markdown({ source }: { source: string }) {
  const blocks = source.replace(/\r\n/g, '\n').split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <>
      {blocks.map((b, i) => {
        if (b.startsWith('### ')) return <h3 key={i}>{inline(b.slice(4), i)}</h3>;
        if (b.startsWith('## ')) return <h2 key={i}>{inline(b.slice(3), i)}</h2>;
        if (b.startsWith('# ')) return <h2 key={i}>{inline(b.slice(2), i)}</h2>;
        const lines = b.split('\n');
        if (lines.every((l) => /^[-*] /.test(l))) return <ul key={i}>{lines.map((l, j) => <li key={j}>{inline(l.slice(2), j)}</li>)}</ul>;
        if (lines.every((l) => /^\d+\. /.test(l))) return <ol key={i}>{lines.map((l, j) => <li key={j}>{inline(l.replace(/^\d+\. /, ''), j)}</li>)}</ol>;
        if (lines.every((l) => l.startsWith('>'))) return <blockquote key={i}><p>{inline(lines.map((l) => l.replace(/^>\s?/, '')).join(' '), i)}</p></blockquote>;
        return <p key={i}>{lines.flatMap((l, j) => (j ? [<br key={`br${j}`} />, ...inline(l, j)] : inline(l, j)))}</p>;
      })}
    </>
  );
}
