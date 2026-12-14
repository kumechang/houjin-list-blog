#!/usr/bin/env node
// IndexNow で、新しい/更新したページのURLを検索エンジン(Bing など)に通知する。
//
//   npm run indexnow                      直前のコミット(HEAD~1..HEAD)で追加・更新した記事と、トップ・コラム一覧を送る
//   npm run indexnow -- --since <ref>     <ref>..HEAD で追加・更新した記事を送る
//   npm run indexnow -- --all             sitemap の全URLを送る(大きな変更のあと)
//   npm run indexnow -- --urls /a/ /b/    URLを直接指定する(パスでも完全なURLでも可)
//   --dry-run   送らずに、送るURLだけ表示する
//   --no-wait   公開(デプロイ)の確認を待たずに送る
//   --strict    失敗したら終了コード1で終わる(既定は警告だけで終了コード0。毎日のコラム公開を止めないため)
//
// キーは public/<キー>.txt に置いたファイル(ファイル名 = 中身 = キー)を自動で探す。
// 送る前に、対象URLが本番で 200 を返すまで待つ (Cloudflare のデプロイ待ち。最長 約8分)。
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';

const HOST = 'houjin-list-shop.work';
const ORIGIN = `https://${HOST}`;
const ENDPOINT = 'https://api.indexnow.org/IndexNow';
const MAX_URLS = 10000; // IndexNow の1回あたりの上限

const argv = process.argv.slice(2);
const has = (f) => argv.includes(f);
const val = (f) => { const i = argv.indexOf(f); return i >= 0 ? argv[i + 1] : undefined; };
const strict = has('--strict');
const dry = has('--dry-run');

const fail = (m) => { (strict ? console.error : console.warn)(`${strict ? '✗' : '⚠'} IndexNow: ${m}`); process.exit(strict ? 1 : 0); };

// ---- キー ----
const keyFile = readdirSync('public').find((f) => /^[0-9a-f]{32}\.txt$/.test(f) && readFileSync(`public/${f}`, 'utf8').trim() === f.replace('.txt', ''));
if (!keyFile) fail('public/ にキーファイル(<キー>.txt)がありません');
const key = keyFile.replace('.txt', '');
const keyLocation = `${ORIGIN}/${keyFile}`;

// ---- 送るURLを決める ----
const toUrl = (p) => (/^https?:\/\//.test(p) ? p : `${ORIGIN}${p.startsWith('/') ? '' : '/'}${p}`);
const slugOf = (file) => file.replace(/^src\/content\/posts\//, '').replace(/\.md$/, '');
let urls = [];

if (has('--urls')) {
  const i = argv.indexOf('--urls');
  urls = argv.slice(i + 1).filter((a) => !a.startsWith('--')).map(toUrl);
} else if (has('--all')) {
  const res = await fetch(`${ORIGIN}/sitemap-0.xml`);
  if (!res.ok) fail(`sitemap を取得できません (HTTP ${res.status})`);
  urls = [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
} else {
  const since = val('--since') ?? 'HEAD~1';
  let out = '';
  try {
    out = execFileSync('git', ['diff', '--name-status', '--no-renames', `${since}..HEAD`, '--', 'src/content/posts'], { encoding: 'utf8' });
  } catch {
    fail(`git diff に失敗しました (${since}..HEAD)。--since か --urls を指定してください`);
  }
  const posts = out.split('\n').filter(Boolean).map((l) => l.split('\t')).filter(([s, f]) => s !== 'D' && f.endsWith('.md')).map(([, f]) => f);
  urls = posts.map((f) => `${ORIGIN}/${encodeURI(slugOf(f))}/`);
  if (urls.length) urls.push(`${ORIGIN}/`, `${ORIGIN}/category/column/`);
}
urls = [...new Set(urls)].slice(0, MAX_URLS);

if (urls.length === 0) {
  console.log('IndexNow: 送るURLはありません(記事の追加・更新がありません)');
  process.exit(0);
}
console.log(`IndexNow: ${urls.length}件\n${urls.slice(0, 12).map((u) => `  ${decodeURI(u)}`).join('\n')}${urls.length > 12 ? `\n  ...ほか${urls.length - 12}件` : ''}`);
if (dry) { console.log('(--dry-run のため送信しません)'); process.exit(0); }

// ---- 公開(デプロイ)待ち: 記事ページが 200 になるまで ----
if (!has('--no-wait') && !has('--all')) {
  const probe = urls.filter((u) => u !== `${ORIGIN}/` && !u.endsWith('/category/column/'));
  const targets = probe.length ? probe : urls;
  const deadline = Date.now() + 8 * 60 * 1000;
  for (;;) {
    const bad = [];
    for (const u of targets) {
      try { const r = await fetch(u, { method: 'GET', redirect: 'follow' }); if (r.status !== 200) bad.push(`${decodeURI(u)} (${r.status})`); }
      catch (e) { bad.push(`${decodeURI(u)} (${e.message})`); }
    }
    if (bad.length === 0) break;
    if (Date.now() > deadline) fail(`8分待っても公開を確認できませんでした: ${bad.join(', ')}`);
    console.log(`  公開を待っています... (${bad.length}件が未公開) 30秒後に再確認`);
    await new Promise((r) => setTimeout(r, 30000));
  }
  console.log('  公開を確認しました');
}

// ---- 送信 ----
try {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key, keyLocation, urlList: urls }),
  });
  if (res.status === 200 || res.status === 202) {
    console.log(`✓ IndexNow に送信しました (HTTP ${res.status}) ${urls.length}件`);
  } else {
    fail(`送信に失敗しました (HTTP ${res.status}) ${(await res.text()).slice(0, 200)}`);
  }
} catch (e) {
  fail(`送信に失敗しました: ${e.message}`);
}
