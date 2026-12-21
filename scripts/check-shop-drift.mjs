#!/usr/bin/env node
// ショップ(BASE)の現在の商品一覧と src/data/products.json のずれを調べる。
//   npm run shop-drift            ずれを表示 (ずれがあれば終了コード1)
//   npm run shop-sync             新商品の登録・取得日の更新まで行う (定期実行は .github/workflows/shop-sync.yml)
//   npm run shop-drift -- --write 既存商品の件数・価格・単価を現在値に更新し、snapshot を今日にする
// 商品の価格・件数は、リストが増えるたびに変わる。コラムを書く前に実行して、数字が古くないか確認する。
// 新商品・販売終了の商品は表示だけ。追加には src/data/listmeta.ts への登録が必要なので、自動では行わない。
import { readFileSync, writeFileSync } from 'node:fs';
import { fetchListing, norm } from './lib/shop.mjs';

const FILE = 'src/data/products.json';

const live = fetchListing();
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
  data.updatedAt = new Date().toISOString();
  writeFileSync(FILE, JSON.stringify(data, null, 1) + '\n');
  console.log(`\n既存${changed.length}商品を更新し、snapshot を ${jst} にしました。`);
  console.log('共有用の画像も作り直してください: node --experimental-strip-types scripts/make-og-images.mjs');
}
process.exit(1);
