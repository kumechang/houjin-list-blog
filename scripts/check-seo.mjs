#!/usr/bin/env node
// ビルド後の dist を見て、タイトル・メタディスクリプションが短すぎるページを一覧する。
//   npm run build && npm run check-seo
// Bing Webmaster Tools が「短すぎる」と指摘するため、目安を下回るページを警告する (終了コードは常に0)。
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
const MIN_TITLE = 40, MIN_DESC = 100;
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : p.endsWith('index.html') ? [p] : []; });
const dec = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
let bad = 0, n = 0;
for (const f of walk('dist')) {
  const h = readFileSync(f, 'utf8');
  if (/name="robots" content="noindex/.test(h)) continue;
  const t = dec((h.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '');
  const d = dec((h.match(/<meta name="description" content="([\s\S]*?)"/) || [])[1] || '');
  n++;
  const path = '/' + f.replace(/^dist\/?/, '').replace(/index\.html$/, '');
  if ([...t].length < MIN_TITLE) { bad++; console.log(`短いタイトル(${[...t].length}字) ${path}  ${t}`); }
  if ([...d].length < MIN_DESC) { bad++; console.log(`短い説明(${[...d].length}字) ${path}  ${d}`); }
  if ([...d].length > 150) { bad++; console.log(`長い説明(${[...d].length}字) ${path}  ${d}`); }
  if (d && !/[。！？）」]$/.test(d)) { bad++; console.log(`説明が文の途中で終わっている ${path}  …${d.slice(-20)}`); }
  if ([...t].length > 70) { bad++; console.log(`長いタイトル(${[...t].length}字) ${path}  ${t}`); }
}
console.log(`${n}ページを確認: 要改善 ${bad}件 (タイトル${MIN_TITLE}字・説明${MIN_DESC}字を目安)`);
