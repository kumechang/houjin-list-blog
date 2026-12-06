import products from '../data/products.json';
import { LIST_META, regionCatMeta, type ListMeta } from '../data/listmeta';

export interface ListItem extends ListMeta {
  id: string;
  kind: 'category' | 'region' | 'all' | 'segment' | 'regioncat';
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

export const KIND_LABEL = { category: 'カテゴリー別', region: '地方別', all: '全件データ', segment: '条件別', regioncat: '地方×カテゴリー' } as const;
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
  return { ...meta, id: p.id, kind, label: p.label, mall: p.mall, price: p.price, records: p.records, yenPerRecord: p.yenPerRecord, dataDate: (p as { dataDate?: string }).dataDate, url: p.url, title };
});

export const bySlug = (slug: string) => LISTS.find((l) => l.slug === slug);
export const ofKind = (k: ListItem['kind']) => LISTS.filter((l) => l.kind === k);
