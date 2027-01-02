import products from '../data/products.json';
import { LIST_META, regionCatMeta, type ListMeta } from '../data/listmeta';

export interface ListItem extends ListMeta {
  id: string;
  kind: 'category' | 'region' | 'all' | 'segment' | 'regioncat' | 'rakutencat';
  label: string;
  mall: string;
  price: number;
  records: number;
  yenPerRecord: number;
  /** データの取得日 (products.json に dataDate があるときだけ) YYYY-MM-DD */
  dataDate?: string;
  url: string;
  title: string;
}

export const KIND_LABEL = { category: 'カテゴリー別', region: '地方別', all: '全件データ', segment: '条件別', regioncat: '地方×カテゴリー', rakutencat: '楽天市場×カテゴリー' } as const;
export const listPath = (slug: string) => `/lists/${slug}/`;

export const yen = (n: number) => `¥${n.toLocaleString('ja-JP')}`;
export const num = (n: number) => n.toLocaleString('ja-JP');
export const snapshotDate = products.snapshot as string;
export const snapshotLabel = (() => {
  const [y, m] = products.snapshot.split('-');
  return `${y}年${Number(m)}月`;
})();

export const LISTS: ListItem[] = products.products.map((p) => {
  let meta: ListMeta | undefined = LIST_META[p.id];
  if (!meta && p.kind === 'regioncat') {
    // 「関東×食品カテゴリ」→ 地方=関東, カテゴリー=食品カテゴリ
    const [region, catLabel] = p.label.split('×');
    const catProduct = products.products.find((x) => x.kind === 'category' && x.label === catLabel);
    const catMeta = catProduct && LIST_META[catProduct.id];
    if (catMeta) meta = regionCatMeta(region, catMeta);
  }
  if (!meta) throw new Error(`listmeta.ts に ${p.id} (${p.label}) がありません`);
  const kind = p.kind as ListItem['kind'];
  const title =
    kind === 'category' ? `${meta.name}の営業リスト（法人名簿）` :
    kind === 'region' || kind === 'regioncat' ? `${meta.name}の営業リスト（法人名簿）` :
    kind === 'segment' ? `${meta.name}の営業リスト（法人名簿）` :
    `${meta.name}の法人名簿データ`;
  // 項目の入力率が商品ページに書かれているリストは、解説に必ず添える (数字は shop-sync が更新する)
  const rates = (p as { fillRates?: { company: number; address: number; phone: number; email: number } }).fillRates;
  if (rates) {
    const text = `入力率は会社名${rates.company}%・住所${rates.address}%・電話番号${rates.phone}%・メールアドレス${rates.email}%です`;
    meta = { ...meta, angle: `${meta.angle}${text}。`, columnsNote: `ただし、すべての項目が埋まっているわけではありません。${text}（${snapshotLabel}時点の商品ページの記載）。` };
  }
  return { ...meta, id: p.id, kind, label: p.label, mall: p.mall, price: p.price, records: p.records, yenPerRecord: p.yenPerRecord, dataDate: (p as { dataDate?: string }).dataDate, url: p.url, title };
});

const BASE_COLS = ['URL', '会社名（商号）', '郵便番号', '住所', '代表者', 'ストア名', 'ストア名（フリガナ）', '運営責任者', 'お問い合わせ電話番号', 'お問い合わせメールアドレス'];
const COLS_BY_ID: Record<string, string[]> = {
  '167583674': ['会社名（商号）', '住所', 'ストア名', '運営責任者', 'お問い合わせ電話番号', 'お問い合わせメールアドレス'], // au PAY マーケット全件
  '65002994': ['URL', '会社名（商号）', '郵便番号', '住所', 'ストア名', '運営責任者', 'お問い合わせ電話番号', 'お問い合わせメールアドレス'], // カラーミーショップ全件
  '168223888': ['URL', '会社名（商号）', '郵便番号', '住所', 'ストア名', '運営責任者', 'お問い合わせ電話番号', 'お問い合わせメールアドレス'], // Shopify全件
  '171918052': ['URL', '会社名（商号）', '郵便番号', '住所', '代表者', 'ストア名', '運営責任者', 'お問い合わせ電話番号', 'お問い合わせメールアドレス', 'カテゴリー', 'お問い合わせフォームURL'], // 楽天市場全件
  '168106389': ['会社名（商号）', '都道府県', '出店モール', '出店モール数', '郵便番号', '住所', '代表者', '運営責任者', 'お問い合わせ電話番号', 'お問い合わせメールアドレス', 'Yahoo!ショッピング 店舗URL', 'Yahoo!ショッピング ストア名', 'カラーミーショップ 店舗URL', 'カラーミーショップ ストア名', 'au PAY マーケット 店舗URL', 'au PAY マーケット ストア名'], // 複数モール出店企業
  '168106399': [...BASE_COLS, 'カテゴリー', '評価平均', '評価件数', '関連サイト名', '関連サイトURL'], // 人気ストア
  '168106408': [...BASE_COLS, 'カテゴリー', '評価平均', '評価件数', '関連サイト名', '関連サイトURL'], // 自社サイトあり
};
/** CSVに入っている項目。ショップの各商品ページの「データに含まれている項目」(2026-12-22 確認)と同じ */
export const columnsOf = (l: { id: string; kind: ListItem['kind'] }): string[] => {
  if (COLS_BY_ID[l.id]) return COLS_BY_ID[l.id];
  if (l.kind === 'region') return ['取得元', '都道府県', ...BASE_COLS, 'カテゴリー'];
  if (l.kind === 'regioncat') return [...BASE_COLS, 'カテゴリー'];
  if (l.kind === 'rakutencat') return ['URL', '会社名（商号）', '郵便番号', '住所', '代表者', 'ストア名', '運営責任者', 'お問い合わせ電話番号', 'お問い合わせメールアドレス', 'サブカテゴリー', 'お問い合わせフォームURL'];
  return [...BASE_COLS, 'サブカテゴリー']; // カテゴリー別・Yahoo!ショッピング全件
};

export const bySlug = (slug: string) => LISTS.find((l) => l.slug === slug);
export const ofKind = (k: ListItem['kind']) => LISTS.filter((l) => l.kind === k);
