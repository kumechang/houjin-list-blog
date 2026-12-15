# 毎日コラム 手順書

毎朝(日本時間7時台)に、コラムを**必ず1本**書いて公開するための手順です。実行するのは、スケジュール起動された Claude Code セッションです。**先に `docs/column-guidelines.md` を最後まで読んでください。**

## 1. 準備

```bash
cd <リポジトリ>            # kumechang/houjin-list-blog。無ければ add_repo(push権限)してclone
git checkout main && git pull origin main
npm ci
TZ=Asia/Tokyo date +%F    # 今日の日付(日本時間)
```

- `src/content/posts/` に、今日の日付(日本時間)の `pubDate` を持つ記事が既にあれば、2本目は書かず、その旨を報告して終了する(その日の公開は済んでいる)。
- `docs/topic-log.md` を読み、直近の型・キーワード・主な商品を把握する。
- **`docs/content-plan.md` を読む。** サイトの狙いは「職業 × 営業」。同じ職業・同じ型が続かないよう、バックログの型と職業を組み合わせて選ぶ。
- **商品データの鮮度を確認する**: `npm run shop-drift` を実行する。商品の価格・件数は、リストが増えるたびに変わる(価格は件数×0.7円が目安)。「ずれはありません」なら次へ。ずれが出たら `npm run shop-drift -- --write` で既存商品を現在値に更新して一緒にコミットする。新商品が出ていたら、`src/data/listmeta.ts` と `products.json` に追加する。更新後は `npm run validate -- --all` を実行する。更新日より前の記事は、公開時点の数字なので警告にとどまる。ネットワークで取得できないときは、記事の「○月時点」を `products.json` の snapshot に合わせる。商品の件数・価格を更新したら、共有用の画像も作り直す(`node --experimental-strip-types scripts/make-og-images.mjs` を実行し、`public/images/lists/` を一緒にコミットする。画像に件数と価格が入っている)。数字を直した記事は、フロントマターの `updatedDate` も同じ日に更新する(構造化データの dateModified と sitemap に反映される)。

## 2. テーマを決める

0. `docs/content-plan.md` の「コラムで書くもの」から、今日の型と職業(または業種)の候補を選ぶ。
1. `src/content/posts/*.md` の title / description / tags を全部読む。
2. `docs/topic-log.md` で、直近7日に使った**型**(A〜G)を確認し、使っていない型から選ぶ。
2b. **話題の語を月に1〜2本入れる**: `docs/content-plan.md` の「2c」にある語(AI営業、カメラマン営業、アーティストの顧客探し)から、まだ書いていない切り口を選ぶ。AI営業の回は、2c のルール(自動大量送信をすすめない、事実確認と送信可否は人が持つ)に従う。
3. 今日の日付と、`src/data/products.json` から、この型で書ける**自分たちの材料**を決める。新商品(条件別・地方×カテゴリー)の回にするかは `docs/content-plan.md` の「2b」で判断する(2026-12-20 までは3〜4日に1本)。
4. `WebSearch` で狙う検索キーワードを実際に検索し、上位3記事を読む。**書かれていないこと**を1つ以上見つけて、記事の核にする。
5. 既存記事・上位記事と被るなら、テーマを変える。

## 3. 書く

- `src/content/posts/<英語スラッグ>.md` を作る(仕様は guidelines の第7章)。
- **常設ページへ内部リンクする**: 本文に、関係する職業ガイド(`/freelance/<職業>/`)、リスト解説(`/lists/<スラッグ>/`)、ツール(`/tools/...`)のいずれかへのリンクを必ず入れる(検証で警告が出る)。
- 数字は商品データ・出典・明示した仮定だけ。事実確認が必要な記述は `WebSearch`/`WebFetch` で確認し、出典リンクを入れる。
- 書いたら**一度読み返し**、定型句・空疎な段落・断定的な表現を削る。

## 4. アイキャッチ画像の生成と検証

記事ファイルを保存したら、アイキャッチ画像(1200×630、サイトのデザインに合わせたタイトルカード)を自動生成する。フロントマターに `heroImage` / `heroAlt` / `heroWidth` / `heroHeight` / `ogImage` も自動で追記される。

```bash
node scripts/make-hero.mjs <スラッグ>    # public/images/posts/<スラッグ>.jpg を生成
```

生成した画像は Read で開いて、タイトルが見切れていないか・折り返しが不自然でないかを確認する(問題があれば記事の `title` を調整して再生成)。画像ファイルは記事と一緒にコミットする(`git add public/images`)。


```bash
npm run validate     # エラー0にする。警告も内容を見て直す
npm run build        # 成功させる
```

`npm run preview` で表示を確認してもよい(任意)。

## 5. 記録と公開

1. `docs/topic-log.md` の表に、今日の行を追加する(日付 / スラッグ / 型 / 狙うキーワード / リンクした商品)。
2. ブランチを切ってコミットする。

```bash
git checkout -b claude/daily-column-$(TZ=Asia/Tokyo date +%F)
git add src/content/posts public/images docs/topic-log.md
git commit -m "コラム追加: <記事タイトル>"
git push -u origin HEAD
```

3. `main` 向けのPRを作成し、検証が通っていればそのままスカッシュマージする(`gh api repos/kumechang/houjin-list-blog/pulls` → `.../pulls/<n>/merge`、`merge_method=squash`)。
4. `main` へのマージで Cloudflare が自動デプロイする。
5. **IndexNow で検索エンジンに通知する**(マージ後。デプロイの完了は、スクリプトが自動で待つ。最長8分)。

```bash
git checkout main && git pull origin main    # マージ後の main にする(直前のコミット = 今日の記事)
npm run indexnow                              # 今日の記事・トップ・コラム一覧のURLを Bing などに送る
```

- 送るURLは、直前のコミット(`HEAD~1..HEAD`)で追加・更新した記事と、トップ、`/category/column/` です。何を送るかだけ確認したいときは `npm run indexnow -- --dry-run`。
- 記事以外(ページ・商品データなど)を大きく変えたとき、またはその日に複数のPRを公開したときは `npm run indexnow -- --all`(sitemap の全URL)か `--since <コミット>` を使う。
- キーは `public/<キー>.txt`(ファイル名と中身が同じ)を自動で探す。キーファイルは消さない。
- 失敗しても公開は取り消さない(スクリプトは警告を出して正常終了する)。報告に「IndexNow: 送信済み / 失敗(理由)」と書く。

## 6. 基準を満たせないとき (毎日必ず公開する)

**コラムは毎日公開する。基準を満たせないことは、公開を見送る理由にならない。** 見送るのではなく、記事のほうを直す。

1. **検証エラーは必ず直せる**(文字数不足なら加筆、商品リンク不足ならリンク追加、価格の食い違いなら商品データに合わせる)。エラーが0になるまで直して再検証する。
2. **テーマが重なる・事実確認が取れない・出典が見つからない**ときは、その場でテーマを切り替える。迷ったら、外部の事実確認が要らない次の型で書く。
   - 型A(データ読み解き)・型C(シミュレーション): `products.json` の数字だけで完結する。
   - 型D(文面・テンプレ)・型F(つまずき分析): 一般的な営業の考え方で書け、統計の引用が要らない。
3. **`WebSearch` / `WebFetch` が使えない・失敗する**ときは、外部の統計や法令に触れない型(A/C/D/F/G)で書き、「調査・統計」「法律」の記述は入れない。
4. **ビルドが通らない**ときは、今日の記事のフロントマター・表・リンクの書式を疑って直す。それでも直らないときのみ、記事を簡素な構成(表や画像なし)にして通す。
5. 公開が済んだら、記事の質を落とした点(省いた調査など)を報告に書く。
6. 公開済みの記事を壊す変更(既存記事の削除、既存スラッグの変更、デザイン・設定ファイルの変更)はしない。変更してよいのは、今日の記事・そのアイキャッチ画像(`public/images/posts/`)・`docs/topic-log.md` だけ。

どうしても公開に至らなかった場合(GitHubへのpushができない等、記事以外の障害)だけは、原因と、記事ファイルの内容を報告に残して終了する。

## 7. 報告

最後に、次を短く報告する: 記事タイトル / URL(`https://houjin-list-shop.work/<スラッグ>/`) / 狙ったキーワード / 型 / リンクした商品 / 検証結果 / IndexNow の送信結果。
