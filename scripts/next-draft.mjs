#!/usr/bin/env node
// docs/drafts/ の下書きから、今日出せる候補を絞り込んで一覧にする。毎日コラムの手順書(docs/daily-runbook.md)の「2. テーマを決める」で使う。
//   node scripts/next-draft.mjs                 今日(日本時間)の日付で絞る
//   node scripts/next-draft.mjs --date 2027-05-01
//   node scripts/next-draft.mjs --all           時期が合わない下書きも表示する
// 読むもの: docs/drafts/README.md の一覧表、docs/topic-log.md、docs/drafts/*.md の有無(README に行があってもファイルが無い行は除く)
// 何も書き換えない。選ぶのは人(セッション)で、このスクリプトは候補と注意を出すだけ。
import { readFileSync, existsSync } from 'node:fs';

const args = process.argv.slice(2);
const showAll = args.includes('--all');
const di = args.indexOf('--date');
const today = di >= 0 ? args[di + 1] : new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) { console.error('--date は YYYY-MM-DD で指定してください'); process.exit(1); }
const month = Number(today.slice(5, 7));
const dayMs = 86400e3;
const since = new Date(new Date(`${today}T00:00:00Z`).getTime() - 7 * dayMs).toISOString().slice(0, 10);

// --- 下書きの一覧(README の表) ---
const readme = readFileSync('docs/drafts/README.md', 'utf8').split('\n');
const drafts = [];
for (const line of readme) {
  const m = line.match(/^\| (\d{3}) \| `([^`]+)` \| (.*?) \| (.*?) \| (.*?) \| (.*?) \| ([\d,]+) \|$/);
  if (!m) continue;
  const [, no, slug, title, type, kw, when] = m;
  if (!existsSync(`docs/drafts/${slug}.md`)) continue;
  drafts.push({ no, slug, title, type, kw, when, letter: type.trim()[0] });
}

// --- 直近7日の公開(topic-log) ---
const log = readFileSync('docs/topic-log.md', 'utf8').split('\n');
const recent = [];
for (const line of log) {
  const m = line.match(/^\| (\d{4}-\d{2}-\d{2}) \| ([^|]+) \| ([^|]+) \|/);
  if (m && m[1] > since && m[1] <= today) recent.push({ date: m[1], slug: m[2].trim(), type: m[3].trim() });
}
const typeCount = {};
for (const r of recent) typeCount[r.type[0]] = (typeCount[r.type[0]] ?? 0) + 1;
const WORDS = ['AI営業', 'カメラマン営業', 'アーティストの顧客探し'];
const wordCount = Object.fromEntries(WORDS.map((w) => [w, recent.filter((r) => r.type.includes(w + 'の回')).length]));
const wordOf = (d) => WORDS.find((w) => d.when.includes(w) || d.type.includes(w)) ?? (d.when.includes('AI営業') ? 'AI営業' : null);

// --- 公開の目安(月の範囲)を読む ---
// 「いつでも…」は通年。それ以外は「A月〜B月」「A月」の数字から月の範囲を作る(12月下旬〜1月上旬のような年またぎも扱う)。
const windowOf = (when) => {
  if (when.startsWith('いつでも')) return null;
  const ms = [...when.matchAll(/(\d{1,2})月/g)].map((x) => Number(x[1]));
  if (!ms.length) return null;
  return { from: ms[0], to: ms[ms.length - 1] };
};
const inWindow = (w, mo) => (w.from <= w.to ? mo >= w.from && mo <= w.to : mo >= w.from || mo <= w.to);
const monthsLeft = (w, mo) => ((w.to - mo + 12) % 12) + 1;

const rows = drafts.map((d) => {
  const w = windowOf(d.when);
  const seasonal = !!w;
  const ok = !seasonal || inWindow(w, month);
  return { ...d, seasonal, ok, left: seasonal && ok ? monthsLeft(w, month) : 99, word: wordOf(d), typeN: typeCount[d.letter] ?? 0 };
});

console.log(`今日: ${today}(月=${month})  下書き残り: ${drafts.length}本`);
console.log(`直近7日(${since}より後): ${recent.length}本  型ごとの本数: ${Object.entries(typeCount).sort().map(([k, v]) => `${k}=${v}`).join(' ') || '-'}`);
for (const w of WORDS) console.log(`  話題の語「${w}」: ${wordCount[w]}本`);
const need = WORDS.filter((w) => wordCount[w] === 0);
const total = WORDS.reduce((a, w) => a + wordCount[w], 0);
console.log(total >= 2 ? '  → 話題の語は直近7日で2本以上あり。今日は語なしでもよい。' : `  → 話題の語が直近7日で ${total} 本。今日は語を絡めた下書き(★)を選ぶ。まだ無い語: ${need.join(' / ') || '-'}`);
console.log('');

const urgent = (r) => (r.seasonal && r.left <= 2 ? 0 : 1);
const cand = rows.filter((r) => r.ok).sort((a, b) => urgent(a) - urgent(b) || a.typeN - b.typeN || a.left - b.left || a.no.localeCompare(b.no));
console.log('候補(時期が合うもの。時期が2か月以内に終わる季節の下書きを先に、次に直近7日で使っていない型の順)');
console.log('  ★=話題の語あり  数字=その型の直近7日の本数(少ないほど優先)  季=季節の下書き(あと何か月で時期が終わるか)');
for (const r of cand) {
  const flag = `${r.word ? '★' : ' '}${r.typeN}`;
  const season = r.seasonal ? `季${r.left}ヶ月` : '通年';
  console.log(`  ${r.no} ${flag} ${r.letter} ${season.padEnd(6)} ${r.slug}  ${r.when.slice(0, 20)}`);
}
if (showAll) {
  console.log('\n時期が合わない下書き');
  for (const r of rows.filter((x) => !x.ok)) console.log(`  ${r.no}   ${r.letter} ${r.slug}  ${r.when}`);
} else {
  const off = rows.filter((x) => !x.ok).length;
  if (off) console.log(`\n時期が合わない下書き: ${off}本(--all で表示)`);
}
if (!cand.length) console.log('\n出せる下書きがありません。docs/daily-runbook.md の通常の手順で、新しく書く。');
