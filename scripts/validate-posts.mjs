#!/usr/bin/env node
// コラム記事の品質チェック。
//   npm run validate                      新基準(pubDate が 2026-12-01 以降)の記事だけ検証
//   npm run validate -- <記事のパス>...   指定した記事だけ検証
//   npm run validate -- --all             旧記事を含む全記事を検証 (監査用)
// エラーがあれば終了コード1。自動公開の関門として使う。
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';

const POSTS_DIR = 'src/content/posts';
const ROOT = '.';
const products = JSON.parse(readFileSync('src/data/products.json', 'utf8')).products;
const SNAPSHOT = JSON.parse(readFileSync('src/data/products.json', 'utf8')).snapshot;
// 商品データを最後に更新した日時。定期更新は1日に何度も走るので、日付ではなく時刻で比べる。
const UPDATED_AT = new Date(JSON.parse(readFileSync('src/data/products.json', 'utf8')).updatedAt ?? `${SNAPSHOT}T00:00:00+09:00`);
const byId = new Map(products.map((p) => [p.id, p]));

const NEW_RULES_FROM = '2026-12-01';
const args = process.argv.slice(2);
const everyPost = () => readdirSync(POSTS_DIR).filter((f) => f.endsWith('.md')).map((f) => join(POSTS_DIR, f));

const parse = (path) => {
  const raw = readFileSync(path, 'utf8');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) return { fm: {}, body: raw, bad: true };
  const fm = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (!kv) continue;
    try { fm[kv[1]] = JSON.parse(kv[2]); } catch { fm[kv[1]] = kv[2]; }
  }
  return { fm, body: m[2] };
};

const files = args.includes('--all') ? everyPost()
  : args.length ? args
  : everyPost().filter((f) => (parse(f).fm.pubDate ?? '') >= NEW_RULES_FROM);
const all = readdirSync(POSTS_DIR).filter((f) => f.endsWith('.md')).map((f) => ({ f, slug: f.replace(/\.md$/, ''), ...parse(join(POSTS_DIR, f)) }));
const slugs = new Set(all.map((p) => p.slug));
const plain = (md) => md.replace(/```[\s\S]*?```/g, '').replace(/<[^>]+>/g, '').replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/^#+\s*/gm, '').replace(/[|>*_`\-]/g, '').replace(/\s+/g, '');

const WARN_PHRASES = ['いかがでしたか', 'いかがでしたでしょうか', '【決定版】', '徹底解説', '必見', 'ぜひ参考にしてください'];
const ABSOLUTE = ['必ず成功', '絶対に', '100%', '業界最安', '日本一', 'No.1', 'ナンバーワン', '確実に売上'];

let errors = 0, warnings = 0;
const report = (level, file, msg) => { (level === 'E' ? errors++ : warnings++); console.log(`${level === 'E' ? '✘ ERROR' : '△ warn '} ${basename(file)}: ${msg}`); };

for (const path of files) {
  const slug = basename(path).replace(/\.md$/, '');
  const { fm, body, bad } = parse(path);
  const E = (m) => report('E', path, m), W = (m) => report('W', path, m);
  // 商品の価格・件数はリストが増えるたびに変わる。商品データの更新より前に公開した記事は、
  // 公開時点の数字が正しいので、価格・件数の食い違いは警告にとどめる (新しい記事はエラー)。
  const oldPost = !!fm.pubDate && new Date(fm.pubDate) < UPDATED_AT;
  const EP = (m) => (oldPost ? W(m + ' (公開後に商品データが更新された可能性。本文の「○月時点」を確認)') : E(m));
  if (bad) { E('フロントマター(--- で囲まれた先頭部分)がありません'); continue; }

  // --- フロントマター ---
  for (const k of ['title', 'description', 'pubDate']) if (!fm[k]) E(`${k} がありません`);
  if (fm.title && [...fm.title].length > 55) W(`title が長い (${[...fm.title].length}字)。検索結果で切れるので、サイト名を除いて30〜50字に`);
  if (fm.title && [...fm.title].length < 28) W(`title が短い (${[...fm.title].length}字)。Bing は短いタイトルを指摘する。サイト名が後ろに付くので、30〜50字に`);
  if (fm.description) {
    const n = [...fm.description].length;
    if (n < 100 || n > 150) E(`description は100〜150字 (現在${n}字。目安は110〜140字。Bing は短い説明を指摘する)`);
  }
  if (!fm.heroImage) E('heroImage がありません。`node scripts/make-hero.mjs <スラッグ>` でアイキャッチを生成してください');
  else if (!/^https?:/.test(fm.heroImage) && !existsSync(join(ROOT, 'public', fm.heroImage))) E(`heroImage のファイルが見つかりません: public${fm.heroImage}`);
  if (fm.heroImage && !fm.heroAlt) E('heroAlt (画像の代替テキスト) がありません');
  if (fm.pubDate) {
    const d = new Date(fm.pubDate);
    if (Number.isNaN(+d)) E('pubDate が日付として読めません');
    else if (d.getTime() > Date.now() + 10 * 60 * 1000) E('pubDate が未来の日時です');
  }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) && /^20(2[6-9]|[3-9]\d)/.test(fm.pubDate ?? '')) W('新規記事のファイル名(スラッグ)は半角英数字とハイフンの英語にする');
  const others = all.filter((p) => p.slug !== slug);
  if (others.some((p) => p.fm.title === fm.title)) E('他の記事と title が重複しています');
  if (others.some((p) => p.fm.description === fm.description)) E('他の記事と description が重複しています');
  if (!Array.isArray(fm.tags) || fm.tags.length < 3 || fm.tags.length > 6) W('tags は3〜6個にしてください (docs/column-guidelines.md の「タグの付け方」を参照)');
  else if (!fm.tags.some((t) => ['営業リスト', '法人名簿', '営業先リスト'].includes(t))) W('tags に「営業リスト」「法人名簿」「営業先リスト」のいずれかを入れてください (サイトの軸になる検索キーワード)');

  // --- 本文の構造 ---
  const text = plain(body);
  const len = [...text].length;
  if (len < 2500) E(`本文が短すぎます (${len}字)。3,000〜5,000字を目安に`);
  else if (len < 3000) W(`本文がやや短い (${len}字)`);
  if (len > 8000) W(`本文が長すぎる (${len}字)`);
  if (/^# [^#]/m.test(body)) E('本文に H1 (#) は使えません。見出しは ## から');
  const h2 = (body.match(/^## .+$/gm) || []).length;
  if (h2 < 3) E(`## 見出しが少ない (${h2}個)。3個以上`);
  if (/^### /m.test(body) && !/^## /m.test(body.split(/^### /m)[0])) W('最初の見出しが ### になっています');
  for (const img of body.matchAll(/<img\b[^>]*>|!\[([^\]]*)\]\([^)]*\)/g)) {
    const alt = img[0].startsWith('<img') ? (img[0].match(/alt="([^"]*)"/) || [])[1] : img[1];
    if (!alt) E('alt が空の画像があります');
  }

  // --- 商品リンク (必須) ---
  const prodLinks = [...body.matchAll(/\[([^\]]+)\]\(https:\/\/listshop\.base\.ec\/items\/(\d+)\/?\)/g)];
  const uniq = new Set(prodLinks.map((m) => m[2]));
  if (uniq.size < 2) E(`商品ページへのリンクが${uniq.size}種類しかありません。内容に合う商品を2種類以上リンクする`);
  for (const m of prodLinks) {
    const p = byId.get(m[2]);
    if (!p) { E(`商品ID ${m[2]} は src/data/products.json にありません (実在する商品のみリンクできます)`); continue; }
    const yen = m[1].match(/¥([\d,]+)/); if (yen && Number(yen[1].replace(/,/g, '')) !== p.price) EP(`リンク文言の価格 ¥${yen[1]} が商品データ (¥${p.price.toLocaleString()}) と違います: ${p.label}`);
    const cnt = m[1].match(/約([\d,]+)件/); if (cnt && Number(cnt[1].replace(/,/g, '')) !== p.records) EP(`リンク文言の件数 約${cnt[1]}件 が商品データ (約${p.records.toLocaleString()}件) と違います: ${p.label}`);
  }
  // 本文中の「商品名+¥価格」「約N件」表記も商品データで検算する
  for (const m of body.matchAll(/([^\s|、。（）()「」]{2,24}?)(?:カテゴリ)?[（(]約([\d,]+)件[・、 ]*¥([\d,]+)[）)]/g)) {
    const [, , c, y] = m; const hit = products.find((p) => p.records === Number(c.replace(/,/g, '')) && p.price === Number(y.replace(/,/g, '')));
    if (!hit) EP(`「約${c}件・¥${y}」に一致する商品がありません (商品データと照合してください)`);
  }
  if (!/listshop\.base\.ec\/?\)/.test(body) && !prodLinks.length) W('ショップトップへのリンクもあるとよい');

  // --- 内部リンク ---
  const internal = [...body.matchAll(/\]\((\/[^)\s#]+?)\/?\)/g)].map((m) => decodeURIComponent(m[1]).replace(/^\/|\/$/g, ''));
  const goodInternal = internal.filter((s) => slugs.has(s) && s !== slug);
  const EVERGREEN = /^(freelance|lists|tools|tag)(\/|$)/;   // 常設ページ (職業ガイド・リスト解説・ツール・タグ)
  for (const s of internal) if (!slugs.has(s) && !s.startsWith('category') && !EVERGREEN.test(s) && s !== 'about' && s !== '') E(`内部リンク /${s}/ の記事が存在しません`);
  if (!internal.some((s) => /^(freelance|lists|tools)(\/|$)/.test(s))) W('常設ページ (/freelance/ /lists/ /tools/) へのリンクがありません。記事から職業ガイド・リスト解説・ツールへ送客してください');
  if (new Set(goodInternal).size < 2) E('過去のコラムへの内部リンクが2本以上必要です');

  // --- 文章の質 ---
  for (const ph of WARN_PHRASES) if (body.includes(ph)) W(`定型句「${ph}」は避ける`);
  for (const ph of ABSOLUTE) if (body.includes(ph)) E(`断定的・根拠のない表現「${ph}」は使わない`);
  if (/https?:\/\/(?!listshop\.base\.ec|houjin-list-shop\.work)[^\s)]+/.test(body) === false && /(調査|統計|白書|によると|発表)/.test(body)) W('調査・統計に触れているのに出典リンクがありません');
}

console.log(`\n${files.length}件を検証: エラー ${errors} / 警告 ${warnings}`);
process.exit(errors ? 1 : 0);
