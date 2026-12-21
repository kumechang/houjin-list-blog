#!/usr/bin/env node
// ショップ(BASE)の内容を src/data/products.json に反映する。GitHub Actions (.github/workflows/shop-sync.yml) が定期実行する。
//   npm run shop-sync
// - 既存商品: 件数・価格・商品名・データの取得日・入力率を更新
// - 新商品: 地方×カテゴリー(関東・近畿・中部)は自動で登録する。それ以外は listmeta.ts の解説文が必要なので「要対応」にする
// - ショップに無くなった商品: 消すと記事のリンクが壊れるので残し、「要対応」にする
// コラム本文の数字は書き換えない (計算や順位の書き直しが必要なため。docs/daily-runbook.md を参照)。
// GitHub Actions では、outputs の changed / images(画像を作り直す商品ID) / problems に結果を書く。
import { readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { fetchListing, fetchItemInfo, norm, SHOP } from './lib/shop.mjs';

const FILE = 'src/data/products.json';
const data = JSON.parse(readFileSync(FILE, 'utf8'));
const live = fetchListing();
const known = new Set(data.products.map((p) => p.id));
const removed = data.products.filter((p) => !live.has(p.id));
if (live.size === 0 || removed.length > 5) {
  console.error(`商品一覧の取得に失敗した可能性があります (取得 ${live.size}件、見つからない商品 ${removed.length}件)。何も書き換えません。`);
  process.exit(2);
}

const changes = [], problems = [], images = new Set();
const unit = (price, records) => Math.round((price / records) * 100) / 100;

for (const p of data.products) {
  const it = live.get(p.id);
  if (!it) { problems.push(`ショップに無い商品: ${p.label} (${p.id})`); continue; }
  if (!it.price || !it.records) { problems.push(`件数か価格が読めない商品: ${it.title} (${p.id})`); continue; }
  if (p.price !== it.price || p.records !== it.records || p.name !== norm(it.title)) {
    changes.push(`${p.label}: ¥${p.price}・${p.records}件 → ¥${it.price}・${it.records}件`);
    if (p.price !== it.price || p.records !== it.records) images.add(p.id);
    Object.assign(p, { price: it.price, records: it.records, name: norm(it.title), yenPerRecord: unit(it.price, it.records) });
  }
  if (p.dataDate || p.fillRates) {
    const info = fetchItemInfo(p.id);
    for (const k of ['dataDate', 'fillRates']) {
      if (info[k] && JSON.stringify(info[k]) !== JSON.stringify(p[k])) { p[k] = info[k]; changes.push(`${p.label}: ${k} を更新`); }
    }
  }
}

const categories = new Set(data.products.filter((p) => p.kind === 'category').map((p) => p.label));
for (const it of live.values()) {
  if (known.has(it.id)) continue;
  const name = norm(it.title);
  const m = name.match(/^Yahoo!ショッピング ((関東|近畿|中部)×(.+?カテゴリ))法人名簿/);
  if (!m || !categories.has(m[3]) || !it.price || !it.records) { problems.push(`未登録の新商品: ${name} (${SHOP}/items/${it.id})`); continue; }
  const [, label, region] = m;
  const entry = { id: it.id, name, price: it.price, records: it.records, yenPerRecord: unit(it.price, it.records), url: `${SHOP}/items/${it.id}`, label, kind: 'regioncat', mall: 'Yahoo!ショッピング', ...fetchItemInfo(it.id) };
  const last = data.products.findLastIndex((p) => p.kind === 'regioncat' && p.label.startsWith(region));
  data.products.splice(last < 0 ? data.products.length : last + 1, 0, entry);
  images.add(it.id);
  changes.push(`新商品を登録: ${label} ¥${it.price}・${it.records}件`);
}

if (changes.length) {
  data.snapshot = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  data.updatedAt = new Date().toISOString();
  writeFileSync(FILE, JSON.stringify(data, null, 1) + '\n');
}
console.log(changes.length ? `${changes.length}件を反映しました\n${changes.join('\n')}` : '変更はありません');
if (problems.length) console.log(`\n要対応 ${problems.length}件\n${problems.join('\n')}`);
if (process.env.GITHUB_OUTPUT) {
  appendFileSync(process.env.GITHUB_OUTPUT, `changed=${changes.length ? 'true' : ''}\nimages=${[...images].join(',')}\nproblems=${problems.length || ''}\n`);
}
