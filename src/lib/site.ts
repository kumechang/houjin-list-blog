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
  defaultOgImage: '/images/brand/og-default.jpg',
};

/** ショップ(BASE)の名称・お問い合わせ先。ブログ名とは別 */
export const SHOP = {
  name: '法人名簿どっとこむ',
  url: 'https://listshop.base.ec/',
  contactUrl: 'https://thebase.com/inquiry/listshop-base-ec',
};

export const abs = (path: string) => new URL(path, SITE.url).href;

/** 日本語の日付表記 (JST) */
export const formatDate = (d: Date) =>
  new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', year: 'numeric', month: 'long', day: 'numeric' }).format(d);

/** 記事ID(=スラッグ) -> URLパス。日本語スラッグはブラウザ/サーバ側でエンコードされる */
export const postPath = (id: string) => `/${id}/`;

/** 運営者(Organization)の構造化データ。ホームとAboutに出し、記事の author/publisher からは @id で参照する */
export const ORG_ID = `${SITE.url}/#organization`;
export const orgJsonLd = () => [
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE.name,
    alternateName: SHOP.name,
    url: abs('/'),
    logo: { '@type': 'ImageObject', url: abs('/images/brand/logo-square.png'), width: 512, height: 512 },
    image: abs('/images/brand/og-default.jpg'),
    description: SITE.description,
    slogan: 'フリーランス・小規模事業者の営業先探しを応援する法人名簿',
    knowsAbout: ['営業リスト', '法人名簿', 'フリーランスの営業', 'アウトバウンド営業', '新規開拓'],
    sameAs: [SHOP.url],
    contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', url: SHOP.contactUrl, availableLanguage: 'ja' },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'OnlineStore',
    '@id': `${SITE.url}/#shop`,
    name: SHOP.name,
    url: SHOP.url,
    description: '法人名簿(営業リスト)のCSVデータを販売するBASEのオンラインショップ',
    parentOrganization: { '@id': ORG_ID },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE.url}/#website`,
    name: SITE.name,
    url: abs('/'),
    inLanguage: 'ja',
    publisher: { '@id': ORG_ID },
  },
];
