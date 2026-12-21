// ショップ(BASE)の公開ページを読む共通処理。shop-drift と shop-sync が使う。
import { execFileSync } from 'node:child_process';

export const SHOP = 'https://listshop.base.ec';
const THEME = 'my_theme_49938'; // BASE テーマの識別子 (shop/base-theme.html の load_items と同じ)
const get = (u) => execFileSync('curl', ['-s', '--fail', '--retry', '3', '-m', '30', '-A', 'Mozilla/5.0', u], { encoding: 'utf8', maxBuffer: 1 << 26 });
/** 全角スペースを半角に (products.json の name の形式) */
export const norm = (s) => s.replace(/\u3000/g, ' ');
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'");

const parse = (html) => [...html.matchAll(/<div class="item part">([\s\S]*?)<\/ul>/g)].map((m) => {
  const b = m[1];
  const id = (b.match(/\/items\/(\d+)/) || [])[1];
  const title = decode(((b.match(/<h2>([\s\S]*?)<\/h2>/) || [])[1] || '').trim());
  const price = Number(((b.match(/JPY\s*([\d,]+)/) || [])[1] || '').replace(/,/g, ''));
  const rec = title.match(/約([\d,]+)件/);
  return { id, title, price, records: rec ? Number(rec[1].replace(/,/g, '')) : null };
}).filter((x) => x.id);

/** ショップの全商品 (id → { id, title, price, records }) */
export function fetchListing() {
  const live = new Map();
  for (let n = 1; n <= 20; n++) {
    const items = parse(get(n === 1 ? `${SHOP}/` : `${SHOP}/load_items/${n}/${THEME}/0`));
    const before = live.size;
    for (const it of items) live.set(it.id, it);
    if (live.size === before) break;
  }
  return live;
}

/** 商品ページの説明から、データの取得日と項目の入力率を読む */
export function fetchItemInfo(id) {
  const html = get(`${SHOP}/items/${id}`);
  const desc = decode((html.match(/property="og:description" content="([^"]*)"/) || [])[1] || '');
  // 複数モールのリストは取得日が3つ並ぶので、いちばん古い日を使う
  const sec = desc.match(/データ取得日([^）)]*)/);
  const dates = sec ? [...sec[1].matchAll(/(\d{4})\.(\d\d)\.(\d\d)/g)].map((m) => `${m[1]}-${m[2]}-${m[3]}`).sort() : [];
  const r = desc.match(/会社名（商号）\s*(\d+)%[\s\S]*?住所\s*(\d+)%[\s\S]*?電話番号\s*(\d+)%[\s\S]*?メールアドレス\s*(\d+)%/);
  return { dataDate: dates[0], fillRates: r ? { company: +r[1], address: +r[2], phone: +r[3], email: +r[4] } : undefined };
}
