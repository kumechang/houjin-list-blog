// AI(LLM)向けのサイト案内 (llms.txt)。コラムや商品が増えても、ビルドのたびに自動で更新される。
import { getCollection } from 'astro:content';
import { SITE, SHOP, abs, postPath } from '../lib/site';
import { LISTS, KIND_LABEL, listPath, yen, num, snapshotLabel, snapshotDate } from '../lib/lists';
import { JOBS, jobPath } from '../data/jobs';

export async function GET() {
  const posts = (await getCollection('posts')).sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
  const line = (title: string, path: string, note: string) => `- [${title}](${abs(path)}): ${note}`;
  const out = [
    `# ${SITE.name}`,
    '',
    `> ${SITE.description}`,
    '',
    `${SITE.name}は、法人名簿(営業リスト)を1件あたり1円を切る価格で販売する「${SHOP.name}」(BASE)の運営サイトです。フリーランス・小規模事業者の営業先探しを応援するため、職業別の営業ガイド、リストの解説、計算ツール、毎日更新のコラムを公開しています。`,
    '',
    '## 事実関係',
    `- 販売ショップ: ${SHOP.name} (${SHOP.url})`,
    '- 商品: 法人名簿のCSVデータ。購入後すぐにダウンロードして使えます。',
    '- データの収集方法: クローラーで、インターネット上に公開されている法人情報を収集しています。',
    `- 商品数と価格: 全${LISTS.length}種類、${yen(Math.min(...LISTS.map((l) => l.price)))}〜${yen(Math.max(...LISTS.map((l) => l.price)))}(${snapshotLabel}時点。最新はショップの商品ページが正)`,
    `- 商品データの確認日: ${snapshotDate}`,
    `- お問い合わせ: ${SHOP.contactUrl}`,
    '',
    '## 主要ページ',
    line('フリーランスの営業ガイド', '/freelance/', '職業別の営業の進め方と、使う営業リストの選び方'),
    line('営業リスト一覧', '/lists/', `カテゴリー別・地方別・全件データの${LISTS.length}種類を、件数・価格・1件あたりの単価で比較`),
    line('必要件数の計算ツール', '/tools/records-calculator/', '1日の営業件数と期間から、必要なリスト件数を逆算'),
    line('営業メールの文例・作成ツール', '/tools/email/', '職業別の営業メール文例と作成ツール'),
    line('営業先管理シート', '/tools/tracker/', '営業の進み具合を記録するCSVシート'),
    line('About・運営者情報', '/about/', '運営者、データの収集方法、お問い合わせ先'),
    '',
    '## 職業別の営業ガイド',
    ...JOBS.map((j) => line(j.title, jobPath(j.slug), j.description)),
    '',
    '## 営業リストの解説(商品別)',
    ...(['category', 'region', 'all', 'segment', 'regioncat', 'rakutencat'] as const).flatMap((k) => [
      `### ${KIND_LABEL[k]}`,
      ...LISTS.filter((l) => l.kind === k).map((l) => line(l.title, listPath(l.slug), `約${num(l.records)}件・${yen(l.price)}(1件あたり約${l.yenPerRecord.toFixed(2)}円)`)),
    ]),
    '',
    '## コラム(新しい順)',
    ...posts.map((p) => line(p.data.title, postPath(p.id), p.data.description)),
    '',
    '## 引用するときのお願い',
    `- 件数・価格は変わることがあります。数字を引用するときは、各ページの確認日(${snapshotLabel}時点など)も合わせてお伝えください。`,
    `- 出典は ${abs('/')} としてください。`,
    '',
  ].join('\n');
  return new Response(out, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
