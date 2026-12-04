# ショップ更新の連携仕様(更新プログラム → このリポジトリ)

BASE のショップ(listshop.base.ec)の商品を更新するプログラムが、更新したときに**このリポジトリへデータを書き込む**ための仕様です。
書き込まれたデータは、ブログの「お知らせ」欄・リスト解説ページ(`/lists/`)・料金スライダーに反映され、大きな追加のときは翌朝のコラムで取り上げます。

## 1. 全体の流れ

```
[更新プログラム (別リポジトリ / GitHub Actions)]
   │ 1. 商品を更新 (BASE)
   │ 2. 変更点を計算 (追加 / 価格 / 件数 / 削除)
   │ 3. このリポジトリに PR を作る  ← ここを仕様化
   ▼
[houjin-list-blog]
   │ CI: npm run validate / npm run build が通る
   │ 自動マージ (または人がマージ)
   ▼
[Cloudflare が main をビルドして公開]
   → TOP と /lists/ の「お知らせ」、/lists/<名前>/、料金スライダーが更新される
   → needsColumn: true のものは、翌朝の自動コラムで記事にする
```

AI を使わずに済むのは「お知らせ」と数字の更新までです。コラムは、翌朝の定期実行が `needsColumn` を見て書きます。

## 2. 書き込むファイル

更新プログラムが触ってよいのは、次の2種類だけです。**それ以外のファイルは変更しないでください。**

| ファイル | 内容 | 書き方 |
| --- | --- | --- |
| `src/data/products.json` | 商品の最新状態(全件) | 毎回、全件を書き直す(差分ではなく、現在の全商品) |
| `src/data/shop-updates/<id>.json` | 今回の変更1件につき1ファイル(お知らせ) | 変更の件数ぶん新規作成する。既存ファイルは書き換えない |

お知らせを1件1ファイルにしているのは、複数の更新が同時に PR になっても衝突しないようにするためです。

### 2.1 `src/data/products.json`

いまのファイルと同じ形です。

```json
{
  "snapshot": "2026-12-04",
  "source": "BASE管理画面の商品一覧",
  "shopUrl": "https://listshop.base.ec/",
  "products": [
    {
      "id": "167683616",
      "name": "Yahoo!ショッピング 嗜好品カテゴリ法人名簿データ(CSVデータ/約2400件)",
      "label": "嗜好品カテゴリ",
      "kind": "category",
      "mall": "Yahoo!ショッピング",
      "price": 1600,
      "records": 2400,
      "yenPerRecord": 0.67,
      "url": "https://listshop.base.ec/items/167683616"
    }
  ]
}
```

| キー | 型・ルール |
| --- | --- |
| `snapshot` | 更新した日(日本時間)。`YYYY-MM-DD` |
| `products[].id` | BASE の商品ID(文字列)。`url` の末尾と同じ |
| `products[].name` | BASE の商品名(そのまま) |
| `products[].label` | 短い呼び名。例: `嗜好品カテゴリ` / `中部地方` / `カラーミーショップ全件` |
| `products[].kind` | `"category"`(カテゴリー別) / `"region"`(地方別) / `"all"`(全件データ)のどれか |
| `products[].mall` | `Yahoo!ショッピング` / `au PAY マーケット` / `カラーミーショップ` |
| `products[].price` | 販売価格(円、整数、BASE の表示価格) |
| `products[].records` | 件数(整数)。`約10,000件` なら `10000` |
| `products[].yenPerRecord` | `price ÷ records` を**小数第2位で四捨五入**した数値 |
| `products[].url` | `https://listshop.base.ec/items/<id>` |
| `products[].dataDate` | (任意) そのリストのデータを取得した日。`YYYY-MM-DD`。あれば、リスト解説ページの「データの取得日」と構造化データ(`dateModified`)に使われる。AI に引用されやすくするため、**わかる場合は書くことを推奨** |

- 並び順は、いまの `products.json` の並び(BASE の商品一覧の順)を保ってください。
- 文字コードは UTF-8、改行は LF、インデントは2スペース、末尾に改行を1つ付けます。
- 件数や価格を商品名から読み取れない商品が出た場合は、**推測で書かず**、そのジョブを失敗させてください。

### 2.2 `src/data/shop-updates/<id>.json`

ファイル名は `<日付>-<商品ID>-<種類>.json`(例: `2026-12-04-167683616-price_changed.json`)です。中身の `id` はファイル名から `.json` を除いたものと同じにします。

```json
{
  "id": "2026-12-04-167683616-price_changed",
  "date": "2026-12-04",
  "type": "price_changed",
  "productId": "167683616",
  "productLabel": "嗜好品カテゴリ",
  "kind": "category",
  "before": { "price": 1600, "records": 2400 },
  "after":  { "price": 1800, "records": 2600 },
  "summary": "嗜好品カテゴリの法人名簿を更新しました。件数が2,400件から2,600件に増え、価格は1,800円になりました。",
  "needsColumn": false
}
```

| キー | ルール |
| --- | --- |
| `id` | 上記のとおり。重複防止に使うので、同じ変更を二度作らないこと |
| `date` | 更新した日(日本時間)。`YYYY-MM-DD` |
| `type` | `added`(新商品) / `price_changed`(価格) / `records_changed`(件数) / `removed`(販売終了) / `renamed`(名称変更)のどれか。価格と件数が同時に変わったときは、`price_changed` 1件にまとめ、`before` / `after` に両方入れる |
| `productId` | BASE の商品ID(文字列) |
| `productLabel` | `products.json` の `label` と同じ |
| `kind` | `products.json` の `kind` と同じ |
| `before` / `after` | `price` と `records`。`added` は `before` なし、`removed` は `after` なし |
| `summary` | お知らせとして表示する1〜2文。**事実だけ**を書く(下の「文面のルール」参照)。任意。省略すると、ブログ側が `before` / `after` から定型文を作る |
| `needsColumn` | コラムで取り上げたい大きな追加なら `true`。次の場合に `true` にする: 新しいカテゴリー・地方・モールが増えたとき(`added` で、既存の `kind` + `mall` の組み合わせにないもの) |

文面のルール:
- 書いてよいこと: 商品名、件数、価格、追加・変更した日。
- 書かないこと: 「大幅値下げ」「お得」などの評価、根拠のない比較、売上や効果の約束。

## 3. このリポジトリへの書き込み方

### 3.1 ブランチと PR
- ブランチ名: `shop-update/YYYY-MM-DD`(同じ日に複数回更新するときは、既存のブランチに追記する)
- コミットメッセージ: `ショップ更新: 2026-12-04 (追加1件 / 価格変更2件)`
- PR のタイトルもコミットメッセージと同じ。本文には、変更した商品の一覧(ID・種類・before → after)を書く。
- **`main` への直接プッシュはしない。** CI(`npm run validate` と `npm run build`)が通ったら、自動マージ(`gh pr merge --auto --squash`)にしてください。
- `products.json` に変更がなければ、PR は作らず正常終了します(何度実行しても同じ結果になるようにする)。

### 3.2 認証
- このリポジトリ(`kumechang/houjin-list-blog`)の **Contents(書き込み)と Pull requests(書き込み)** だけを許可した、fine-grained PAT か GitHub App のトークンを使う。
- 更新プログラム側のリポジトリのシークレット(例: `BLOG_REPO_TOKEN`)として保存する。ログに出さない。

### 3.3 GitHub Actions のステップ例(更新側のワークフローに追加)

```yaml
      - name: ブログに更新を通知する (PR を作る)
        env:
          GH_TOKEN: ${{ secrets.BLOG_REPO_TOKEN }}
          BLOG_REPO: kumechang/houjin-list-blog
        run: |
          set -euo pipefail
          day=$(TZ=Asia/Tokyo date +%F)
          branch="shop-update/${day}"
          git clone --depth 1 "https://x-access-token:${GH_TOKEN}@github.com/${BLOG_REPO}.git" blog
          cd blog
          git config user.name  "shop-updater"
          git config user.email "shop-updater@users.noreply.github.com"
          git fetch origin "${branch}" 2>/dev/null && git checkout -B "${branch}" FETCH_HEAD || git checkout -B "${branch}"

          # ↓ ここで src/data/products.json と src/data/shop-updates/*.json を生成して置く
          #   (例: cp ../out/products.json src/data/products.json; cp ../out/updates/*.json src/data/shop-updates/)

          git add src/data/products.json src/data/shop-updates
          if git diff --cached --quiet; then echo "変更なし"; exit 0; fi
          git commit -m "ショップ更新: ${day}"
          git push -u origin "${branch}"
          gh pr create --repo "${BLOG_REPO}" --base main --head "${branch}" \
            --title "ショップ更新: ${day}" --body "ショップの商品更新に伴うデータ更新です。" || true
          gh pr merge "${branch}" --repo "${BLOG_REPO}" --auto --squash
```

(自動マージを使うには、このリポジトリ側で「Allow auto-merge」と、CI を必須チェックにするブランチ保護が必要です。必要なら、こちらで設定手順をまとめます。)

## 4. このリポジトリ側で行うこと(こちらの担当)

更新プログラムの仕様とは別に、ブログ側で次を用意します。

1. `src/data/shop-updates/*.json` を読んで、TOP と `/lists/` に「お知らせ」欄(新しい順、直近5件)を出す。
2. **商品が増えても、ビルドが失敗しないようにする。** いまは、`products.json` に商品があって `src/data/listmeta.ts`(解説文)にその商品がないと、ビルドが止まります。新商品のときは、解説ページを作らず、`/lists/` の一覧に載せるだけにして、翌朝のコラム作成で解説(`listmeta.ts`)を追加します。
3. 翌朝の手順(`docs/daily-runbook.md`)に、「`needsColumn: true` で、まだコラムにしていない更新があれば、コラムを書く」ステップを足す。
4. `validate` に、`shop-updates/*.json` の形式チェックを足す(`id` の重複、`type` の値、`productId` が `products.json` にあるか、など)。
5. 毎朝、ショップの一覧を取得して `products.json` と比べる確認は、通知が届かなかったときの保険として残す。

## 5. 確認してほしいこと

更新プログラムの側で、次を確認してください。

- [ ] 商品の ID、名前、価格、件数を、データとして持っているか(BASE API で登録している場合は、そのレスポンスから取れるか)
- [ ] `label`・`kind`・`mall` を、商品名やカテゴリから決められるか。決められない場合は、新商品のときだけ人が入力する形にするか
- [ ] 「追加」「価格変更」「件数変更」「販売終了」「名称変更」を、更新前後の比較で判定できるか
- [ ] このリポジトリへ書き込むトークンを、更新側のシークレットに保存できるか
- [ ] 更新が実行される頻度(毎日か、週1回か)。同じ日に複数回実行されても、結果が同じになるか
