# 販売ショップ(BASE)のデザイン

ブログ(houjin-list-shop.work)と見た目を揃えた、BASEショップ用テーマです。

- `base-theme.html` … BASEの「テーマ編集(HTML編集)」にそのまま貼り付けて使うファイル。元のテンプレートに、`</head>` の直前へ**デザイン用のCSSを追加しただけ**で、`{PageTitle}` や `{block:...}` などのBASEタグ・HTMLの構造は一切変更していません。
- `theme-override.css` … 追加したCSSの元ファイル(色やフォントを直すときはここを編集して、`base-theme.html` の `<style>` 内に反映する)。

## 反映方法
1. BASE管理画面 →「デザイン」→ 使用中のテーマの「HTML編集」を開く。
2. 念のため、今のHTMLを別ファイルに保存してバックアップする。
3. `base-theme.html` の中身を全て貼り付けて保存する。
4. 元に戻すときは、バックアップを貼り付け直す。
