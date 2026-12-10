import { getCollection } from 'astro:content';
import type { CollectionEntry } from 'astro:content';

/** タグ別一覧ページを作る最小記事数 (1件だけのページは内容が薄いので作らない) */
export const MIN_POSTS_FOR_TAG_PAGE = 2;

/** 検索結果に出すタグページの最小記事数 (これ未満は noindex にして sitemap からも外す) */
export const MIN_POSTS_FOR_INDEX = 3;

export const tagPath = (tag: string) => `/tag/${tag}/`;

/** タグごとの説明文 (タグ一覧ページの導入文。検索意図に合う言葉を入れる) */
export const TAG_INTRO: Record<string, string> = {
  '営業リスト': '営業リストの選び方・使い方・作り方に関するコラムをまとめています。営業先の企業情報をまとめたリストを使って、新規開拓の時間を減らす方法を紹介します。',
  '法人名簿': '法人名簿（企業の名称や連絡先などをまとめたデータ）に関するコラムをまとめています。購入の考え方、件数の選び方、地域別・カテゴリー別の使い分けを紹介します。',
  '営業先リスト': '営業先リストの作り方と使い方に関するコラムをまとめています。自分で作る方法と、購入して時間を節約する方法を比べられます。',
  '新規開拓営業': '新規開拓営業で成果を出すためのコラムをまとめています。ターゲットの決め方、営業先の探し方、リストの使い方を紹介します。',
  'フリーランス': 'フリーランスの営業に役立つコラムをまとめています。固定の取引先を増やしたい方に向けて、営業先リストの作り方・選び方を紹介します。',
  '営業効率化': '営業の効率化に関するコラムをまとめています。リストを使って営業先を探す時間を減らし、営業メールや商談に時間を回す方法を紹介します。',
  '顧客獲得': '顧客獲得に関するコラムをまとめています。法人企業リストの分析、施策の企画、定期更新といった、リストを使った顧客獲得の流れを紹介します。',
  '地域別リスト': '地域別の営業リスト（八地方区分）に関するコラムをまとめています。地域ごとの特徴や、地方別リストの選び方を紹介します。',
  'ECサイト運営企業': 'ECサイトを運営している企業を営業先にする方法のコラムをまとめています。モール型と自社ECサイトの違いや、企業情報の探し方を紹介します。',
  'リストの選び方': '営業リストの選び方に関するコラムをまとめています。件数・価格・カテゴリー・地域の考え方を、具体的な数字で紹介します。',
};

export async function getTagIndex() {
  const posts = (await getCollection('posts')).sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
  const map = new Map<string, CollectionEntry<'posts'>[]>();
  for (const p of posts) for (const t of p.data.tags) map.set(t, [...(map.get(t) ?? []), p]);
  return map;
}

/** タグページが存在するタグ (記事数が多い順) */
export async function getTagPages() {
  const map = await getTagIndex();
  return [...map.entries()]
    .filter(([, ps]) => ps.length >= MIN_POSTS_FOR_TAG_PAGE)
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], 'ja'));
}
