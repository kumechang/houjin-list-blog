#!/usr/bin/env node
// 記事のアイキャッチ画像 (1200x630) を自動生成し、フロントマターに登録する。
//   node scripts/make-hero.mjs <slug>        例: node scripts/make-hero.mjs how-many-records-to-buy
//   node scripts/make-hero.mjs --all-missing heroImage 未設定の記事すべて
// 出力: public/images/posts/<slug>.jpg (OGP と記事内アイキャッチを兼ねる)
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, mkdtempSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = resolve(import.meta.dirname, '..');
const postsDir = join(root, 'src/content/posts');
const outDir = join(root, 'public/images/posts');
const fontCss = pathToFileURL(join(root, 'node_modules/@fontsource/noto-sans-jp/700.css')).href;
const fontCss4 = pathToFileURL(join(root, 'node_modules/@fontsource/noto-sans-jp/500.css')).href;

const args = process.argv.slice(2);
const slugs = args.includes('--all-missing')
  ? readdirSync(postsDir).filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, ''))
      .filter((s) => !/^heroImage:/m.test(readFileSync(join(postsDir, s + '.md'), 'utf8').split(/^---\s*$/m)[1] ?? ''))
  : args.filter((a) => !a.startsWith('--'));
if (!slugs.length) { console.log('対象の記事がありません'); process.exit(0); }

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

function html({ title, tags, category, seed }) {
  const h = hash(seed);
  const a = 20 + (h % 50);          // 装飾の位置を記事ごとに変える
  const b = 30 + ((h >> 3) % 40);
  const size = title.length > 34 ? 54 : title.length > 24 ? 62 : 72;
  return `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="${fontCss}"><link rel="stylesheet" href="${fontCss4}">
<style>
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;font-family:'Noto Sans JP',sans-serif;color:#fff;background:#0e1a2b;position:relative;overflow:hidden}
.bg{position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(255,255,255,.035) 0 1px,transparent 1px 44px),radial-gradient(900px 500px at ${a + 55}% ${b - 20}%,#1d3354 0%,transparent 70%)}
.ring{position:absolute;right:${-120 + a}px;top:${-160 + b}px;width:560px;height:560px;border:1px solid rgba(200,164,100,.55);border-radius:50%}
.ring.r2{width:380px;height:380px;right:${-30 + a}px;top:${-70 + b}px;border-color:rgba(200,164,100,.3)}
.bar{position:absolute;left:72px;top:96px;width:64px;height:4px;background:#c8a464}
.brand{position:absolute;left:72px;top:46px;font-weight:500;font-size:24px;letter-spacing:.12em;color:#c8a464}
.cat{position:absolute;right:72px;top:46px;font-weight:500;font-size:22px;letter-spacing:.2em;color:#aab4c4}
h1{position:absolute;left:72px;right:130px;top:140px;font-weight:700;font-size:${size}px;line-height:1.38;letter-spacing:.01em;text-wrap:balance}
.tags{position:absolute;left:72px;bottom:60px;display:flex;gap:14px}
.tags span{font-weight:500;font-size:24px;padding:8px 20px;border:1px solid rgba(255,255,255,.35);color:#dfe5ee}
.url{position:absolute;right:72px;bottom:66px;font-weight:500;font-size:22px;letter-spacing:.08em;color:#aab4c4}
</style>
<div class="bg"></div><div class="ring"></div><div class="ring r2"></div>
<div class="brand">営業リストどっとこむ</div><div class="cat">${esc(category)}</div><div class="bar"></div>
<h1>${title.split(/(?<=[？！、。])/).map((t) => `<span style="display:inline-block">${esc(t)}</span>`).join('')}</h1>
<div class="tags">${tags.slice(0, 3).map((t) => `<span>${esc(t)}</span>`).join('')}</div>
<div class="url">houjin-list-shop.work</div>`;
}

const field = (fm, k) => fm.match(new RegExp(`^${k}:\\s*"(.*)"\\s*$`, 'm'))?.[1];
mkdirSync(outDir, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), 'hero-'));
const browser = await chromium.launch();
for (const slug of slugs) {
  const file = join(postsDir, slug + '.md');
  if (!existsSync(file)) { console.error('見つかりません: ' + slug); process.exitCode = 1; continue; }
  const src = readFileSync(file, 'utf8');
  const [, fm, ...rest] = src.split(/^---\s*$/m);
  const title = field(fm, 'title');
  const tags = JSON.parse(fm.match(/^tags:\s*(\[.*\])\s*$/m)?.[1] ?? '[]');
  const category = field(fm, 'category') ?? 'コラム';
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  const tmpHtml = join(tmp, slug.replace(/[^\w-]/g, '_') + '.html');
  writeFileSync(tmpHtml, html({ title, tags, category, seed: slug }));
  await page.goto(pathToFileURL(tmpHtml).href, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(outDir, slug + '.jpg'), type: 'jpeg', quality: 88 });
  await page.close();
  if (!/^heroImage:/m.test(fm)) {
    const path = `/images/posts/${slug}.jpg`;
    const add = `heroImage: "${path}"\nheroAlt: "${title}（営業リストどっとこむ コラムのアイキャッチ）"\nheroWidth: 1200\nheroHeight: 630\nogImage: "${path}"\n`;
    writeFileSync(file, src.replace(/^(---\s*\n[\s\S]*?\n)(---\s*\n)/, `$1${add}$2`));
  }
  console.log('生成: public/images/posts/' + slug + '.jpg');
}
await browser.close();
