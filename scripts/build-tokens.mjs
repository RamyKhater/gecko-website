// Generates src/styles/tokens.css from design-system/tokens.json (the single source of truth).
import { readFileSync, writeFileSync } from 'node:fs';
const t = JSON.parse(readFileSync(new URL('../design-system/tokens.json', import.meta.url), 'utf8'));
const themes = t.color.themes.map((x) => x.id);
const first = themes[0];
const val = (v, th) => (typeof v === 'string' ? v : v[th] ?? v[first]);
const ref = (v) => v.replace(/^\{(.+)\}$/, 'var(--$1)');
const blocks = Object.fromEntries(themes.map((th) => [th, []]));
for (const tok of [...t.color.tokens, ...(t.shadow?.tokens ?? [])]) {
  for (const th of themes) {
    if (th !== first && typeof tok.value === 'string') continue;
    blocks[th].push(`  --${tok.name}: ${ref(val(tok.value, th))};`);
  }
}
const root = [];
for (const fam of ['spacing', 'radius', 'layout', 'duration']) for (const tok of t[fam]?.tokens ?? []) root.push(`  --${tok.name}: ${tok.value};`);
for (const [k, v] of Object.entries(t.type.families)) root.push(`  --font-${k}: ${v};`);
let css = '/* GENERATED from design-system/tokens.json by scripts/build-tokens.mjs. Do not edit. */\n';
css += `:root, [data-theme="${first}"] {\n${blocks[first].join('\n')}\n}\n`;
for (const th of themes.slice(1)) css += `[data-theme="${th}"] {\n${blocks[th].join('\n')}\n}\n`;
css += `:root {\n${root.join('\n')}\n}\n`;
writeFileSync(new URL('../src/styles/tokens.css', import.meta.url), css);
console.log('tokens.css written');
