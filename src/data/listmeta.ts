/** 商品(src/data/products.json)ごとの解説ページ (/lists/<slug>/) の補足情報。
 *  件数・価格などの数字は products.json から取るので、ここには書かない。 */
export interface ListMeta {
  slug: string;
  /** ページ上の呼び名 (例: 食品) */
  name: string;
  /** どんな企業のリストか / 営業の切り口 (1〜2文) */
  angle: string;
  /** 営業の切り口の例 */
  ideas: string[];
  /** 向く職業 (jobs.ts の slug) */
  jobs: string[];
  /** 都道府県 (地方別リストのみ) */
  prefectures?: string;
  /** 収録項目に添える注意書き (入力されていない項目が多いリストなど) */
  columnsNote?: string;
}

export const LIST_META: Record<string, ListMeta> = {
  // ---- カテゴリー別 ----
  '167683616': { slug: 'hobby-goods', name: '嗜好品', angle: 'Yahoo!ショッピングの嗜好品カテゴリーに出店している企業のリストです。こだわりや楽しみ方を伝えることが大切な商品を扱う企業が含まれます。', ideas: ['商品のこだわりが伝わる写真や文章の制作', '季節ギフトの時期に合わせたLPの制作', 'SNSでの発信の運用'], jobs: ['photographer', 'writer', 'sns-operator'] },
  '64570365': { slug: 'fashion', name: 'ファッション', angle: 'Yahoo!ショッピングのファッションカテゴリーに出店している企業のリストです。レディース・メンズ・キッズ、トップス・シューズ・バッグなど、幅広い企業が含まれます。', ideas: ['季節ごとの新作に合わせたLPやバナーの制作', 'モデルを使った商品撮影', '新作発信のSNS運用'], jobs: ['web-designer', 'photographer', 'sns-operator', 'ec-operator'] },
  '64570356': { slug: 'instruments-crafts', name: '楽器・手芸・コレクション', angle: 'Yahoo!ショッピングの楽器、手芸、コレクションカテゴリーに出店している企業のリストです。趣味性が高く、商品の細部を伝えることが大切な業種です。', ideas: ['商品の細部が伝わる撮影', '使い方や作例の動画制作', '趣味の仲間に向けたSNS運用'], jobs: ['photographer', 'video-editor', 'sns-operator'] },
  '64570350': { slug: 'baby-kids', name: 'ベビー・キッズ・マタニティ', angle: 'Yahoo!ショッピングのベビー、キッズ、マタニティカテゴリーに出店している企業のリストです。安心感や使いやすさを伝える情報が重要になる業種です。', ideas: ['安心感が伝わる商品ページの文章', '使う場面が分かる写真', '季節や成長に合わせた特集記事'], jobs: ['writer', 'photographer', 'web-designer', 'illustrator'] },
  '64570342': { slug: 'home-appliances', name: '家電', angle: 'Yahoo!ショッピングの家電カテゴリーに出店している企業のリストです。機能や仕様の説明が多く、比較して選ばれやすい業種です。', ideas: ['機能が分かりやすい商品ページの設計', '使い方の動画制作', '仕様の説明文の整理'], jobs: ['web-designer', 'video-editor', 'writer'] },
  '64570310': { slug: 'rental-services', name: 'レンタル・各種サービス', angle: 'Yahoo!ショッピングのレンタル、各種サービスカテゴリーに出店している企業のリストです。物販とは異なり、サービスの内容や流れを分かりやすく伝えることが重要になります。', ideas: ['サービスの流れが分かるページの制作', '説明文の整理', 'お客様の声を伝える記事の作成'], jobs: ['web-designer', 'writer'] },
  '64570284': { slug: 'diy-tools', name: 'DIY・工具', angle: 'Yahoo!ショッピングのDIY、工具カテゴリーに出店している企業のリストです。使い方や仕上がりを見せると伝わりやすい業種です。', ideas: ['使い方が分かる動画の制作', '仕上がりが伝わる写真', '用途別の特集記事'], jobs: ['video-editor', 'photographer', 'writer'] },
  '64570276': { slug: 'diet-health', name: 'ダイエット・健康', angle: 'Yahoo!ショッピングのダイエット、健康カテゴリーに出店している企業のリストです。商品の特徴を誤解なく伝える文章や、清潔感のある見せ方が大切になる業種です。', ideas: ['商品の特徴が伝わる文章の整理', '清潔感のある商品撮影', '継続して読まれる読み物の作成'], jobs: ['writer', 'photographer', 'web-designer', 'ad-operator', 'seo-writer'] },
  '64570267': { slug: 'car-bike', name: '車・バイク・自転車', angle: 'Yahoo!ショッピングの車、バイク、自転車カテゴリーに出店している企業のリストです。部品や用品など、仕様の正確な説明が求められる業種です。', ideas: ['適合や仕様の分かりやすい説明', '取り付けや使い方の動画', '用途別の特集記事'], jobs: ['writer', 'video-editor', 'photographer'] },
  '64570257': { slug: 'pets', name: 'ペット用品・生き物', angle: 'Yahoo!ショッピングのペット用品、生き物カテゴリーに出店している企業のリストです。飼い主の愛着が強く、商品を使う様子が伝わると反応を得やすい業種です。', ideas: ['商品を使う様子の撮影', 'ファンに向けたSNS運用', '飼い主向けの読み物の作成'], jobs: ['photographer', 'sns-operator', 'writer', 'illustrator'] },
  '64570241': { slug: 'kitchen-daily', name: 'キッチン・日用品・文具', angle: 'Yahoo!ショッピングのキッチン、日用品、文具カテゴリーに出店している企業のリストです。商品の種類が多く、生活の中での使い方を見せると伝わる業種です。', ideas: ['使い方のコツを伝える動画', '商品ページの写真の見直し', '暮らしの提案記事の作成'], jobs: ['video-editor', 'photographer', 'writer', 'ec-operator'] },
  '64570230': { slug: 'tv-audio-camera', name: 'テレビ・オーディオ・カメラ', angle: 'Yahoo!ショッピングのテレビ、オーディオ、カメラカテゴリーに出店している企業のリストです。機能や仕様の説明が多く、写真の質も問われる業種です。', ideas: ['仕様が整理された商品ページの設計', '質感が伝わる撮影', '使い方の動画の制作'], jobs: ['web-designer', 'photographer', 'video-editor'] },
  '64570213': { slug: 'furniture-interior', name: '家具・インテリア', angle: 'Yahoo!ショッピングの家具、インテリアカテゴリーに出店している企業のリストです。部屋に置いたイメージや素材感が購入の決め手になる業種です。', ideas: ['部屋に置いたイメージの撮影', '素材や暮らしの提案を伝える記事', 'サイズ感が分かるページの設計'], jobs: ['photographer', 'writer', 'web-designer', 'seo-writer'] },
  '64570204': { slug: 'cosmetics-beauty', name: 'コスメ・美容・ヘアケア', angle: 'Yahoo!ショッピングのコスメ、美容、ヘアケアカテゴリーに出店している企業のリストです。新商品が次々に出て、見た目の印象が売上に直結する業種です。', ideas: ['新商品のLPやバナーの制作', 'きれいな商品撮影', '使い方の動画や、SNSでの発信'], jobs: ['web-designer', 'photographer', 'video-editor', 'ad-operator'] },
  '64570193': { slug: 'outdoor-travel', name: 'アウトドア・釣り・旅行用品', angle: 'Yahoo!ショッピングのアウトドア、釣り、旅行用品カテゴリーに出店している企業のリストです。使うシーンを見せると伝わりやすく、季節性のある業種です。', ideas: ['使うシーンを見せる動画の制作', '季節に合わせた特集ページ', '海外向けの商品説明の翻訳'], jobs: ['video-editor', 'web-designer', 'translator', 'seo-writer'] },
  '64570170': { slug: 'food', name: '食品', angle: 'Yahoo!ショッピングの食品カテゴリーに出店している企業のリストです。「美味しそう」と思わせる写真や、産地や作り手の想いを伝える文章が選ばれる決め手になる業種です。', ideas: ['美味しそうに見える商品撮影', '旬に合わせたLPの制作', '作り手の想いを伝える文章の作成'], jobs: ['photographer', 'web-designer', 'writer', 'illustrator', 'ad-operator'] },
  '64570162': { slug: 'dvd-video', name: 'DVD・映像ソフト', angle: 'Yahoo!ショッピングのDVD、映像ソフトカテゴリーに出店している企業のリストです。作品の魅力を文章や画像で伝える業種です。', ideas: ['作品紹介の文章の作成', '特集ページの制作', '予告編などの動画編集'], jobs: ['writer', 'video-editor', 'web-designer'] },
  '64570152': { slug: 'books-comics', name: '本・雑誌・コミック', angle: 'Yahoo!ショッピングの本、雑誌、コミックカテゴリーに出店している企業のリストです。作品の紹介文やおすすめ記事など、文章が商品に直結する業種です。', ideas: ['紹介文・おすすめ記事の作成', '特集ページの制作', '新刊の発信のSNS運用'], jobs: ['writer', 'web-designer', 'sns-operator'] },
  '64570137': { slug: 'games-toys', name: 'ゲーム・おもちゃ', angle: 'Yahoo!ショッピングのゲーム、おもちゃカテゴリーに出店している企業のリストです。海外のメーカーの商品も多く、ファンに向けた発信が有効な業種です。', ideas: ['商品の魅力が伝わる動画の制作', 'ファンに向けたSNS運用', '海外メーカーの説明の翻訳'], jobs: ['video-editor', 'sns-operator', 'translator', 'illustrator'] },
  '64570122': { slug: 'sports', name: 'スポーツ', angle: 'Yahoo!ショッピングのスポーツカテゴリーに出店している企業のリストです。メーカーの商品入れ替えが年に2〜3回あり、モデルチェンジやクリアランスセールに合わせた営業がしやすい業種です。', ideas: ['クリアランスセールに向けたLPの制作（夏は4月ごろ、冬は10月ごろから営業）', '新モデルの撮影', '商品説明の整理'], jobs: ['web-designer', 'photographer', 'writer'] },
  '64570102': { slug: 'flowers-gardening', name: '花・ガーデニング', angle: 'Yahoo!ショッピングの花、ガーデニングカテゴリーに出店している企業のリストです。写真の出来が選ばれる決め手になり、ロケ撮影が多い業種でもあります。', ideas: ['花や庭の魅力が伝わる撮影（ロケ含む）', '季節ごとの特集ページ', '育て方の記事の作成'], jobs: ['photographer', 'sns-operator', 'writer'] },
  '64569814': { slug: 'smartphones-pc', name: 'スマホ・タブレット・パソコン', angle: 'Yahoo!ショッピングのスマホ、タブレット、パソコンカテゴリーに出店している企業のリストです。仕様の説明が多く、海外の製品も多い業種です。', ideas: ['仕様が分かりやすい商品ページの設計', '説明書・仕様の翻訳', '使い方の動画の制作'], jobs: ['web-designer', 'translator', 'video-editor'] },
  '64569757': { slug: 'cd-music-tickets', name: 'CD・音楽ソフト・チケット', angle: 'Yahoo!ショッピングのCD、音楽ソフト、チケットカテゴリーに出店している企業のリストです。件数は小さめで、まず試したい方に向いています。', ideas: ['作品紹介の文章の作成', '特集ページの制作', 'SNSでの発信'], jobs: ['writer', 'web-designer', 'sns-operator'] },
  // ---- 全件データ ----
  '64555571': { slug: 'yahoo-all', name: 'Yahoo!ショッピング全件', angle: 'Yahoo!ショッピングに出店している企業の全件データです。カテゴリーを問わず、幅広い企業に営業したい方に向いています。', ideas: ['業種を問わない提案（数を重視した営業）', '反応のよい業種を見つけるための試験的な営業', '複数の業種に向けた営業メールの比較'], jobs: ['web-designer', 'photographer', 'writer'] },
  '167583674': { slug: 'aupay-all', name: 'au PAY マーケット全件', angle: 'au PAY マーケットに出店している企業の全件データです。Yahoo!ショッピングとは別のモールの企業に営業したい場合に使えます。', ideas: ['Yahoo!ショッピングとは別のモールの企業への営業', '件数を抑えて試したい場合の全件データ', '業種を問わない提案'], jobs: ['web-designer', 'photographer', 'writer'] },
  '65002994': { slug: 'colorme-all', name: 'カラーミーショップ全件', angle: 'カラーミーショップで運営されている自社ECサイトの全件データです。モールではなく、独自のショップを運営している企業に営業したい場合に向いています。', ideas: ['自社ECサイトの運営企業への営業', 'モールとは異なる、独立したショップへの提案', '商品ページや運営の改善提案'], jobs: ['web-designer', 'writer', 'sns-operator'] },
  '171918052': { slug: 'rakuten-all', name: '楽天市場全件', angle: '楽天市場の店舗ページ（会社概要）から集めた企業のリストです。楽天市場の全店舗を網羅したものではありません。メールアドレスのない店舗が多いため、お問い合わせフォームのURLも使って連絡します。', ideas: ['楽天市場に出店している企業への営業', 'お問い合わせフォームや電話を中心にした営業', '商品ページの画像や説明文の改善提案'], jobs: ['web-designer', 'photographer', 'writer', 'ec-operator'] },
  // ---- 地方別 ----
  '168223888': { slug: 'shopify-all', name: 'Shopify全件', angle: 'Shopifyで運営されているストアのリストです。会社名・住所を公開していないストアが多く、', ideas: ['モールではなく、独自のショップを運営しているストアへの提案', 'メールでの連絡を中心にした営業', '商品ページや運営の改善提案'], jobs: ['web-designer', 'writer', 'sns-operator'] },
  '66657658': { slug: 'hokkaido-tohoku', name: '北海道・東北地方', angle: '北海道と東北地方に所在地がある企業のリストです。農業や漁業が盛んな地域で、食品関連の出店が多い傾向があります。', ideas: ['食品関連の企業への撮影・LP制作の提案', '産地や作り手の想いを伝える文章の作成', '地域密着の営業'], jobs: ['photographer', 'writer', 'web-designer'], prefectures: '北海道、青森県、岩手県、秋田県、宮城県、山形県、福島県' },
  '66662659': { slug: 'kanto', name: '関東地方', angle: '関東地方に所在地がある企業のリストです。件数が最も多く、東京都を含むため、幅広い業種の企業が含まれます。', ideas: ['対面の商談を前提にした営業', '業種を絞った営業と、地方別の組み合わせ', '件数が多いため、期間をかけて少しずつ営業する進め方'], jobs: ['web-designer', 'photographer', 'sns-operator'], prefectures: '茨城県、栃木県、群馬県、埼玉県、千葉県、東京都、神奈川県' },
  '66662748': { slug: 'chubu', name: '中部地方', angle: '中部地方に所在地がある企業のリストです。新潟から愛知まで広い範囲にまたがります。', ideas: ['地域の特産品を扱う企業への提案', '対面での商談を前提にした営業', '地域ごとの特徴に合わせた文面の工夫'], jobs: ['web-designer', 'photographer', 'writer'], prefectures: '新潟県、富山県、石川県、福井県、山梨県、長野県、岐阜県、静岡県、愛知県' },
  '66662672': { slug: 'kinki', name: '近畿地方', angle: '近畿地方に所在地がある企業のリストです。大阪府や京都府を含み、関東に次ぐ件数があります。', ideas: ['関西圏での対面の営業', '地域の特色を活かした提案', '業種別のリストとの組み合わせ'], jobs: ['web-designer', 'photographer', 'sns-operator'], prefectures: '三重県、滋賀県、奈良県、和歌山県、京都府、大阪府、兵庫県' },
  '66662731': { slug: 'chugoku', name: '中国地方', angle: '中国地方に所在地がある企業のリストです。件数が3,000件ほどで、まず試したい方や、特定の地域に絞りたい方に向いています。', ideas: ['小さめの件数で反応を確かめる営業', '地域密着の営業', '業種別のリストとの組み合わせ'], jobs: ['web-designer', 'writer', 'photographer'], prefectures: '岡山県、広島県、鳥取県、島根県、山口県' },
  '66662719': { slug: 'shikoku', name: '四国地方', angle: '四国地方に所在地がある企業のリストです。地方別リストの中で最も件数が小さく、最初の試しとして使いやすいリストです。', ideas: ['最小規模で営業を試す', '地域密着の営業', '反応を見て、ほかの地方に広げる進め方'], jobs: ['web-designer', 'writer', 'photographer'], prefectures: '香川県、徳島県、愛媛県、高知県' },
  '66662701': { slug: 'kyushu-okinawa', name: '九州・沖縄地方', angle: '九州と沖縄に所在地がある企業のリストです。福岡県から沖縄県までを1つにまとめています。', ideas: ['地域の特産品を扱う企業への提案', '海外向けの販売を検討する企業への翻訳の提案', '地域密着の営業'], jobs: ['photographer', 'translator', 'web-designer'], prefectures: '福岡県、佐賀県、長崎県、大分県、熊本県、宮崎県、鹿児島県、沖縄県' },
};

// ---- 条件で絞ったリスト (商品の絞り込み条件は products.json の name/label と、ショップの商品説明に合わせる) ----
LIST_META['168106389'] = { slug: 'multi-mall', name: '複数モール出店企業', angle: 'Yahoo!ショッピング、カラーミーショップ、au PAY マーケットのうち、2つ以上のモールに出店している企業のリストです。会社名と都道府県が一致するものを同じ会社とみなし、1社を1行にまとめています。出店先のモールと、各モールの店舗URL・ストア名が分かります。', ideas: ['複数のモールを運営する企業に向けた、商品ページや画像の統一感を整える提案', 'モールごとに異なる商品説明の見直し', '複数の店舗の運用を助ける、ページ制作やSNS運用の提案'], jobs: ['web-designer', 'photographer', 'sns-operator', 'ec-operator'] };
LIST_META['168106399'] = { slug: 'popular-stores', name: 'Yahoo!ショッピング人気ストア', angle: 'Yahoo!ショッピングの出店企業のうち、評価件数が300件以上、かつ評価平均が4.0以上のストアのリストです。評価件数の多い順に並べていて、評価平均・評価件数も入っています。お客様からの評価が集まっている店舗が中心です。', ideas: ['評価の高い店舗に向けた、さらに伸ばすためのページやバナーの提案', 'お客様の声を活かした商品ページ・特集の制作', '運用の負担を減らす、撮影やSNS運用の提案'], jobs: ['web-designer', 'photographer', 'sns-operator', 'ad-operator'] };
LIST_META['168106408'] = { slug: 'own-site', name: 'Yahoo!ショッピング自社サイトあり', angle: 'Yahoo!ショッピングに出店していて、自社サイト（関連サイト）も持っている企業のリストです。ストア情報に関連サイトが載っている店舗を集めていて、関連サイトの名前とURL、評価平均・評価件数も入っています。', ideas: ['自社サイトの見直しやリニューアルの提案', '自社サイトとモールで統一した商品写真の制作', '自社サイトの文章やSNSでの発信の提案'], jobs: ['web-designer', 'writer', 'sns-operator', 'ec-operator', 'seo-writer'] };

// ---- 楽天市場×カテゴリー (楽天市場のカテゴリーごとのリスト。ideas・jobs・切り口は、近いYahoo!ショッピングのカテゴリーから借りる) ----
const RAKUTEN_CAT: Record<string, { slug: string; name: string; like: string }> = {
  '171992734': { slug: 'rakuten-car-bike', name: '車・バイク', like: '64570267' },
  '171992610': { slug: 'rakuten-electronics', name: '家電・パソコン・スマホ・カメラ', like: '64570342' },
  '171992438': { slug: 'rakuten-pets', name: 'ペット用品', like: '64570257' },
  '171992407': { slug: 'rakuten-sports-outdoor', name: 'スポーツ・アウトドア・ゴルフ', like: '64570122' },
  '171992374': { slug: 'rakuten-interior-diy', name: 'インテリア・ガーデン・DIY・リフォーム', like: '64570213' },
  '171992343': { slug: 'rakuten-kitchen-daily', name: 'キッチン・日用品・文具', like: '64570241' },
  '171992313': { slug: 'rakuten-toys-hobby', name: 'おもちゃ・ホビー・ゲーム・楽器', like: '64570137' },
  '171992284': { slug: 'rakuten-baby-kids', name: 'ベビー・キッズ・マタニティ', like: '64570350' },
  '171992214': { slug: 'rakuten-bags-jewelry', name: 'バッグ・ジュエリー・腕時計', like: '64570365' },
  '171992190': { slug: 'rakuten-fashion', name: 'ファッション・靴', like: '64570365' },
  '171992164': { slug: 'rakuten-beauty-health', name: '美容・健康・医薬品', like: '64570204' },
  '171992142': { slug: 'rakuten-sweets', name: 'スイーツ・お菓子', like: '64570170' },
  '171992115': { slug: 'rakuten-food', name: '食品・飲料・お酒', like: '64570170' },
};
for (const [id, r] of Object.entries(RAKUTEN_CAT)) {
  const like = LIST_META[r.like];
  LIST_META[id] = {
    slug: r.slug,
    name: `楽天市場の${r.name}`,
    angle: `楽天市場の「${r.name}」カテゴリに出品している企業のリストです。${like.angle.split('。').slice(1).join('。')}`,
    ideas: like.ideas,
    jobs: like.jobs,
  };
}

// ---- 地方×カテゴリー (地方別リストとカテゴリー別リストの組み合わせ。2,000店以上ある組み合わせだけを商品化) ----
const REGION_CAT: Record<string, { name: string; slug: string; prefectures: string; id: string }> = {
  関東: { name: '関東地方', slug: 'kanto', prefectures: '茨城県、栃木県、群馬県、埼玉県、千葉県、東京都、神奈川県', id: '66662659' },
  近畿: { name: '近畿地方', slug: 'kinki', prefectures: '三重県、滋賀県、奈良県、和歌山県、京都府、大阪府、兵庫県', id: '66662672' },
  中部: { name: '中部地方', slug: 'chubu', prefectures: '新潟県、富山県、石川県、福井県、山梨県、長野県、岐阜県、静岡県、愛知県', id: '66662748' },
};
/** 地方×カテゴリー商品のメタ情報を、地方・カテゴリーの既存メタから組み立てる (label は「関東×食品カテゴリ」の形) */
export function regionCatMeta(regionKey: string, cat: ListMeta): ListMeta | undefined {
  const r = REGION_CAT[regionKey];
  if (!r) return undefined;
  return {
    slug: `${r.slug}-${cat.slug}`,
    name: `${regionKey}×${cat.name}`,
    angle: `${r.name}に所在地があり、Yahoo!ショッピングの${cat.name}カテゴリーに出店している企業のリストです。地方別リストとカテゴリー別リストを組み合わせた、地域と業種の両方を絞り込んだリストです。`,
    ideas: [`${r.name}の${cat.name}の企業へ、対面も含めて営業したい場合`, ...cat.ideas.slice(0, 2)],
    jobs: cat.jobs,
    prefectures: r.prefectures,
  };
}
