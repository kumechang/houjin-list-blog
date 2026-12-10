#!/usr/bin/env node
// ショップ(BASE)の現在の商品一覧と src/data/products.json のずれを調べる。
//   npm run shop-drift            ずれを表示 (ずれがあれば終了コード1)
//   npm run shop-drift -- --write 既存商品の件数・価格・単価を現在値に更新し、snapshot を今日にする
// 商品の価格・件数は、リストが増えるたびに変わる。コラムを書く前に実行して、数字が古くないか確認する。
// 新商品・販売終了の商品は表示だけ。追加には src/data/listmeta.ts への登録が必要なので、自動では行わない。
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const FILE = 'src/data/products.json';
const SHOP = 'https://listshop.base.ec';
const THEME = 'my_theme_49938'; // BASE テーマの識別子 (shop/base-theme.html の load_items と同じ)
const get = (u) => execFileSync('curl', ['-s', '-m', '30', '-A', 'Mozilla/5.0', u], { encoding: 'utf8', maxBuffer: 1 << 26 });
const norm = (s) => s.replace(/\u3000/g, ' '); // 全角スペースを半角に (products.json の name の形式)
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'");

const parse = (html) => [...html.matchAll(/<div class="item part">([\s\S]*?)<\/ul>/g)].map((m) => {
  const b = m[1];
  const id = (b.match(/\/items\/(\d+)/) || [])[1];
  const title = decode(((b.match(/<h2>([\s\S]*?)<\/h2>/) || [])[1] || '').trim());
  const price = Number(((b.match(/JPY\s*([\d,]+)/) || [])[1] || '').replace(/,/g, ''));
  const rec = title.match(/約([\d,]+)件/);
  return { id, title, price, records: rec ? Number(rec[1].replace(/,/g, '')) : null };
}).filter((x) => x.id);

const live = new Map();
for (let n = 1; n <= 20; n++) {
  const items = parse(get(n === 1 ? `${SHOP}/` : `${SHOP}/load_items/${n}/${THEME}/0`));
  const before = live.size;
  for (const it of items) live.set(it.id, it);
  if (live.size === before) break;
}
if (live.size === 0) { console.error('ショップの商品一覧を取得できませんでした (ネットワークまたはテーマの変更を確認)'); process.exit(2); }

const data = JSON.parse(readFileSync(FILE, 'utf8'));
const mine = new Map(data.products.map((p) => [p.id, p]));
const changed = [], added = [], removed = [];
for (const [id, it] of live) {
  const p = mine.get(id);
  if (!p) { added.push(it); continue; }
  if (p.price !== it.price || p.records !== it.records || p.name !== norm(it.title)) changed.push({ p, it });
}
for (const [id, p] of mine) if (!live.has(id)) removed.push(p);

console.log(`ショップ ${live.size}商品 / products.json ${mine.size}商品 (snapshot ${data.snapshot})`);
for (const { p, it } of changed) console.log(`変更  ${p.label}: ¥${p.price.toLocaleString()}・約${p.records.toLocaleString()}件 → ¥${it.price.toLocaleString()}・約${it.records?.toLocaleString()}件${p.name !== norm(it.title) ? ' (商品名も変更)' : ''}`);
for (const it of added) console.log(`新商品 ${it.id} ${it.title} ¥${it.price.toLocaleString()} (listmeta への登録と products.json への追加が必要)`);
for (const p of removed) console.log(`ショップに無い ${p.id} ${p.label}`);
if (!changed.length && !added.length && !removed.length) { console.log('ずれはありません'); process.exit(0); }

if (process.argv.includes('--write') && changed.length) {
  for (const { p, it } of changed) { p.price = it.price; p.records = it.records; p.name = norm(it.title); p.yenPerRecord = Math.round((it.price / it.records) * 100) / 100; }
  const jst = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  data.snapshot = jst;
  writeFileSync(FILE, JSON.stringify(data, null, 1) + '\n');
  console.log(`\n既存${changed.length}商品を更新し、snapshot を ${jst} にしました。`);
  console.log('共有用の画像も作り直してください: node --experimental-strip-types scripts/make-og-images.mjs');
}
process.exit(1);
