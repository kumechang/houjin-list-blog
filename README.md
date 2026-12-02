# 営業リストどっとこむ (houjin-list-shop.work)

旧WordPress (Maxwell + Elementor + Rank Math) から [Astro](https://astro.build/) の静的サイトへ移行したブログです。
記事本文・URL・画像パス・GA4 の計測IDは旧サイトのまま引き継いでいます。

## 開発

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # dist/ に静的HTMLを出力
npm run preview
```

## 記事の追加・編集

`src/content/posts/<スラッグ>.md` を作成します。**ファイル名がそのままURL** (`/<スラッグ>/`) になります。

```md
---
title: "記事タイトル"
description: "検索結果に表示される説明文 (80〜120字目安)"
pubDate: "2026-12-01T10:00:00+09:00"
updatedDate: "2026-12-01T10:00:00+09:00"   # 省略可
tags: ["営業", "マーケティング"]             # 省略可
heroImage: "/images/posts/<スラッグ>.jpg"   # node scripts/make-hero.mjs <スラッグ> で自動生成
heroAlt: "画像の説明"
heroWidth: 850
heroHeight: 550
---

本文はMarkdownで書きます。見出しは `##` から始めてください (H1は自動でタイトルになります)。
```

目次・パンくず・構造化データ(JSON-LD)・sitemap・RSS・「その他のコラム」は自動生成されます。

## 毎日コラムの自動公開

毎朝(日本時間7時台)、Claude Code のスケジュール起動セッションがコラムを1本書いて公開します。基準は次の文書にまとまっています。

| ファイル | 内容 |
| --- | --- |
| `docs/column-guidelines.md` | 編集方針(ありきたりを避ける原則、切り口の型、事実の扱い、SEO設計、商品への誘導) |
| `docs/daily-runbook.md` | 毎日の手順(テーマ決定 → 執筆 → 検証 → 公開)と、基準を満たせない日の対処 |
| `docs/topic-log.md` | 公開ログ(テーマ・型・キーワードが重ならないための記録) |
| `src/data/products.json` | BASE商品データ(商品リンク・件数・価格の根拠) |
| `scripts/validate-posts.mjs` | 記事の品質チェック (`npm run validate`) |

**商品を追加・価格変更したとき**は、`src/data/products.json` を更新してください(記事内の価格・件数の照合に使います)。

## SEO 設定の要点

| 項目 | 内容 |
| --- | --- |
| URL | 旧サイトと完全同一 (末尾スラッシュ・日本語スラッグ含む) |
| 画像URL | `/wp-content/uploads/...` を維持 |
| canonical / OGP / Twitter Card | 全ページ自動出力 (`src/layouts/BaseLayout.astro`) |
| 構造化データ | WebSite / Organization / BlogPosting / BreadcrumbList / CollectionPage |
| sitemap | `/sitemap-index.xml` (更新日 `lastmod` 付き) |
| RSS | `/rss.xml` (`/feed/` は301) |
| 旧URL | `public/_redirects` で 301 (旧sitemap・薄いカテゴリ・著者ページ) |
| 計測 | GA4 `G-HHYPHVZ4VS` と Search Console 所有確認タグを維持 |

## デプロイ (Cloudflare Pages 推奨)

1. Cloudflare Pages でこのGitHubリポジトリを接続
2. Build command: `npm run build` / Output directory: `dist` / Node 22
3. 動作確認後、`houjin-list-shop.work` のDNSを Pages に切り替え
4. Search Console で `https://houjin-list-shop.work/sitemap-index.xml` を送信

`public/_redirects` と `public/_headers` は Cloudflare Pages / Netlify 形式です。
他のホスティングを使う場合は同等のリダイレクト設定に読み替えてください。

## scripts/

`scripts/migrate-wp.py` は WordPress からの一度きりの移行に使ったスクリプトです (記録用。ビルドには不要)。
