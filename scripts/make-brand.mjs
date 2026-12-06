#!/usr/bin/env node
// ブランド画像を生成する (ブログのヘッダー用ロゴ / 既定のOGP画像)。
//   node scripts/make-brand.mjs
// 出力: public/images/brand/logo-header.png (濃色背景用・透過)、public/images/brand/og-default.jpg (1200x630)、
//       shop/logo.png (BASEショップ用・白背景向け・透過)
// ブランド名は環境変数 BRAND_NAME で変えられる (既定: 営業リストどっとこむ)。ショップ名は「法人名簿どっとこむ」。
// 配色: ネイビー #0e1a2b / ゴールド #c8a464
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = resolve(import.meta.dirname, '..');
const out = join(root, 'public/images/brand');
mkdirSync(out, { recursive: true });
const f = (w) => pathToFileURL(join(root, `node_modules/@fontsource/noto-sans-jp/${w}.css`)).href;

const NAME = process.env.BRAND_NAME ?? '営業リストどっとこむ';
const SHOP_NAME = process.env.SHOP_NAME ?? '法人名簿どっとこむ';
const lockup = (dark, scale = 1, name = NAME) => `
<div class="lock" style="--s:${scale}">
  <div class="mark">営</div>
  <div><div class="name">${name}</div><div class="sub">SALES LIST SHOP</div></div>
</div>`;
const css = `*{margin:0;box-sizing:border-box}
body{font-family:'Noto Sans JP',sans-serif;display:inline-block}
.lock{display:flex;align-items:center;gap:calc(34px*var(--s))}
.mark{width:calc(120px*var(--s));height:calc(120px*var(--s));background:#0e1a2b;border:1px solid #c8a464;position:relative;display:grid;place-items:center;color:#c8a464;font-weight:700;font-size:calc(72px*var(--s))}
.mark:before{content:"";position:absolute;inset:calc(7px*var(--s));border:calc(2px*var(--s)) solid #c8a464}
.name{font-weight:700;letter-spacing:.06em;line-height:1.2;font-size:calc(62px*var(--s));color:#fff}
.light .name{color:#0e1a2b}.light .sub{color:#86672a}
.sub{font-weight:500;letter-spacing:.32em;color:#c8a464;font-size:calc(22px*var(--s));margin-top:calc(12px*var(--s))}`;
const head = `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="${f(700)}"><link rel="stylesheet" href="${f(500)}"><style>${css}`;

const b = await chromium.launch();
// 0) ショップ用 (白背景の上に載せる。2倍サイズ・透過)
let p = await b.newPage({ deviceScaleFactor: 2, viewport: { width: 1400, height: 400 } });
await p.setContent(head + `body{background:transparent;padding:40px 60px}</style><div class="light">${lockup(false, 1, SHOP_NAME)}</div>`);
await p.waitForTimeout(600);
await p.locator('.light').screenshot({ path: join(root, 'shop/logo.png'), omitBackground: true });

// 1) ヘッダー用 (濃色背景の上に載せる。余白なし・透過)
p = await b.newPage({ deviceScaleFactor: 2, viewport: { width: 1400, height: 400 } });
await p.setContent(head + `body{background:transparent;padding:4px}</style>${lockup(true)}`);
await p.waitForTimeout(600);
await p.locator('.lock').screenshot({ path: join(out, 'logo-header.png'), omitBackground: true });
const bb = await p.locator('.lock').boundingBox();
console.log('logo-header', Math.round(bb.width * 2), 'x', Math.round(bb.height * 2));

// 2) 既定のOGP画像 (1200x630)
p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.setContent(head + `
body{width:1200px;height:630px;background:#0e1a2b;position:relative;overflow:hidden;display:block}
.bg{position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(255,255,255,.035) 0 1px,transparent 1px 44px),radial-gradient(900px 500px at 78% 30%,#1d3354 0%,transparent 70%)}
.ring{position:absolute;right:-60px;top:-140px;width:560px;height:560px;border:1px solid rgba(200,164,100,.55);border-radius:50%}
.wrap{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:44px}
.tag{color:#e8ecf2;font-weight:500;font-size:34px;letter-spacing:.12em}
.rule{width:96px;height:3px;background:#c8a464}
</style><div class="bg"></div><div class="ring"></div>
<div class="wrap">${lockup(true, 1.1)}<div class="rule"></div><div class="tag">法人名簿を1件1円以下で。フリーランスの営業リスト</div></div>`);
await p.waitForTimeout(600);
await p.screenshot({ path: join(out, 'og-default.jpg'), type: 'jpeg', quality: 90 });

// 3) 正方形ロゴ (構造化データの Organization.logo 用。512x512 の PNG)
p = await b.newPage({ viewport: { width: 256, height: 256 }, deviceScaleFactor: 2 });
await p.setContent(head + `body{margin:0;width:256px;height:256px;background:#0e1a2b;display:grid;place-items:center}.mark{width:200px;height:200px;font-size:120px;border:0}.mark:before{inset:10px;border-width:3px}</style><div class="mark" style="--s:1">営</div>`);
await p.waitForTimeout(600);
await p.screenshot({ path: join(out, 'logo-square.png') });
await b.close();
