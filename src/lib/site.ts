export const SITE = {
  name: '営業リストどっとこむ',
  tagline: '法人名簿をお得に購入',
  url: 'https://houjin-list-shop.work',
  shopUrl: 'https://listshop.base.ec/',
  description:
    '営業リストとして活用いただける法人名簿を販売しています。1件あたり1円以下の単価設定をしています。カテゴリー、地方ごとにリストを分け、必要な分だけ安い金額で購入することが可能です。購入後はその場でダウンロードして、すぐに営業に使えます。フリーランス・小規模事業者の新規開拓を応援します。',
  author: '法人名簿コンシェルジュ',
  locale: 'ja_JP',
  ga4: 'G-HHYPHVZ4VS',
  googleSiteVerification: 'CZp7brgULZlPhwuOXgak1En_DP6OQXmZp_1C0KTQs4M',
  defaultOgImage: '/wp-content/uploads/2022/08/13525_color-3.png',
};

export const abs = (path: string) => new URL(path, SITE.url).href;

/** 日本語の日付表記 (JST) */
export const formatDate = (d: Date) =>
  new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', year: 'numeric', month: 'long', day: 'numeric' }).format(d);

/** 記事ID(=スラッグ) -> URLパス。日本語スラッグはブラウザ/サーバ側でエンコードされる */
export const postPath = (id: string) => `/${id}/`;
