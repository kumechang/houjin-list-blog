#!/usr/bin/env node
// 営業リスト解説ページ(/lists/<slug>/)と職業ガイド(/freelance/<slug>/)の共有用画像 (OGP, 1200x630) を生成する。
//   node --experimental-strip-types scripts/make-og-images.mjs              全部
//   node --experimental-strip-types scripts/make-og-images.mjs --ids=1,2    指定した商品の画像だけ
// 出力: public/images/lists/<slug>.jpg, public/images/freelance/<slug>.jpg
// 商品が増えたり価格が変わったら、このスクリプトを実行して画像を作り直し、一緒にコミットする。
import { readFileSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = resolve(import.meta.dirname, '..');
const { LIST_META, regionCatMeta } = await import(pathToFileURL(join(root, 'src/data/listmeta.ts')).href);
const { JOBS } = await import(pathToFileURL(join(root, 'src/data/jobs.ts')).href);
const products = JSON.parse(readFileSync(join(root, 'src/data/products.json'), 'utf8')).products;
const fontCss = pathToFileURL(join(root, 'node_modules/@fontsource/noto-sans-jp/700.css')).href;
const fontCss5 = pathToFileURL(join(root, 'node_modules/@fontsource/noto-sans-jp/500.css')).href;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const KIND = { category: 'カテゴリー別', region: '地方別', all: '全件データ', segment: '条件別', regioncat: '地方×カテゴリー', rakutencat: '楽天市場×カテゴリー' };
const yen = (n) => `¥${n.toLocaleString('ja-JP')}`;

const only = process.argv.find((a) => a.startsWith('--ids='))?.slice(6).split(',');

const items = [];
for (const p of only ? products.filter((x) => only.includes(x.id)) : products) {
  let meta = LIST_META[p.id];
  if (!meta && p.kind === 'regioncat') {
    const [region, catLabel] = p.label.split('×');
    const cat = products.find((x) => x.kind === 'category' && x.label === catLabel);
    if (cat) meta = regionCatMeta(region, LIST_META[cat.id]);
  }
  if (!meta) throw new Error(`listmeta がありません: ${p.label}`);
  items.push({ dir: 'lists', slug: meta.slug, eyebrow: KIND[p.kind], title: meta.name, big: `約${p.records.toLocaleString('ja-JP')}件`, sub: `${yen(p.price)}（1件あたり約${p.yenPerRecord.toFixed(2)}円）`, foot: '営業リスト（法人名簿）｜CSVデータ' });
}
if (!only) for (const j of JOBS) items.push({ dir: 'freelance', slug: j.slug, eyebrow: 'フリーランスの営業ガイド', title: `${j.name}の営業ガイド`, big: '営業先の探し方と営業メールのコツ', sub: '', foot: '職業別ガイド・メール文例つき' });

const html = (it) => {
  const tsize = it.title.length > 22 ? 48 : it.title.length > 16 ? 54 : it.title.length > 12 ? 68 : 84;
  const bsize = it.sub ? 96 : 44;
  return `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="${fontCss}"><link rel="stylesheet" href="${fontCss5}">
<style>
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;font-family:'Noto Sans JP',sans-serif;color:#fff;background:#0e1a2b;position:relative;overflow:hidden}
.bg{position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(255,255,255,.035) 0 1px,transparent 1px 44px),radial-gradient(900px 500px at 80% 20%,#1d3354 0%,transparent 70%)}
.ring{position:absolute;right:-90px;top:-150px;width:560px;height:560px;border:1px solid rgba(200,164,100,.55);border-radius:50%}
.ring.r2{width:380px;height:380px;right:0;top:-60px;border-color:rgba(200,164,100,.3)}
.brand{position:absolute;left:72px;top:46px;font-weight:500;font-size:24px;letter-spacing:.12em;color:#c8a464}
.bar{position:absolute;left:72px;top:96px;width:64px;height:4px;background:#c8a464}
.eyebrow{position:absolute;right:72px;top:46px;font-weight:500;font-size:22px;letter-spacing:.16em;color:#aab4c4}
h1{position:absolute;left:72px;right:90px;top:140px;text-wrap:balance;font-weight:700;font-size:${tsize}px;line-height:1.25}
.big{position:absolute;left:72px;right:90px;top:${it.sub ? 330 : 340}px;font-weight:700;font-size:${bsize}px;line-height:1.2;color:#c8a464}
.sub{position:absolute;left:72px;top:450px;font-weight:500;font-size:40px;color:#e7ecf4}
.foot{position:absolute;left:72px;bottom:56px;font-weight:500;font-size:24px;color:#aab4c4}
.url{position:absolute;right:72px;bottom:56px;font-weight:500;font-size:22px;letter-spacing:.08em;color:#aab4c4}
</style>
<div class="bg"></div><div class="ring"></div><div class="ring r2"></div>
<div class="brand">営業リストどっとこむ</div><div class="eyebrow">${esc(it.eyebrow)}</div><div class="bar"></div>
<h1>${esc(it.title)}</h1><div class="big">${esc(it.big)}</div>${it.sub ? `<div class="sub">${esc(it.sub)}</div>` : ''}
<div class="foot">${esc(it.foot)}</div><div class="url">houjin-list-shop.work</div>`;
};

const tmp = mkdtempSync(join(tmpdir(), 'og-'));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const it of items) {
  mkdirSync(join(root, 'public/images', it.dir), { recursive: true });
  const f = join(tmp, `${it.dir}-${it.slug}.html`);
  writeFileSync(f, html(it));
  await page.goto(pathToFileURL(f).href, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(root, 'public/images', it.dir, `${it.slug}.jpg`), type: 'jpeg', quality: 86 });
}
await browser.close();
console.log(`${items.length}枚を生成しました`);
