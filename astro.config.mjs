import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync } from 'node:fs';

const SITE = 'https://houjin-list-shop.work';

// 記事のフロントマターから sitemap 用の情報 (lastmod / 画像 / タイトル) を集める
const get = (fm, key) => fm.match(new RegExp(`^${key}:\\s*"(.*)"\\s*$`, 'm'))?.[1];
const info = new Map();
let newest = 0;
for (const f of readdirSync('./src/content/posts').filter((f) => f.endsWith('.md'))) {
  const fm = readFileSync(`./src/content/posts/${f}`, 'utf8').split(/^---\s*$/m)[1] ?? '';
  const pub = get(fm, 'pubDate');
  const date = get(fm, 'updatedDate') ?? pub;
  if (!date) continue;
  const lastmod = new Date(date).toISOString();
  newest = Math.max(newest, new Date(pub ?? date).getTime(), new Date(date).getTime());
  info.set(new URL(`/${f.replace(/\.md$/, '')}/`, SITE).href, {
    lastmod,
    title: get(fm, 'title'),
    hero: get(fm, 'ogImage') ?? get(fm, 'heroImage'),
    alt: get(fm, 'heroAlt'),
  });
}
// タグごとの記事数 (3件未満のタグページは noindex なので sitemap からも外す)
const MIN_POSTS_FOR_INDEX = 3;
const tagCount = new Map();
for (const f of readdirSync('./src/content/posts').filter((f) => f.endsWith('.md'))) {
  const fm = readFileSync(`./src/content/posts/${f}`, 'utf8').split(/^---\s*$/m)[1] ?? '';
  const m = fm.match(/^tags:\s*\[(.*)\]\s*$/m);
  const tags = m ? [...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]) : [...fm.matchAll(/^\s+-\s*"?([^"\n]+?)"?\s*$/gm)].map((x) => x[1]);
  for (const t of new Set(tags)) tagCount.set(t, (tagCount.get(t) ?? 0) + 1);
}
const snapshotIso = new Date(`${JSON.parse(readFileSync('src/data/products.json', 'utf8')).snapshot}T00:00:00+09:00`).toISOString(); // 商品データの確認日
const newestIso = new Date(newest).toISOString();

export default defineConfig({
  site: SITE,
  trailingSlash: 'always', // 旧WordPressと同じ末尾スラッシュ付きURLを維持
  build: { format: 'directory' },
  compressHTML: true,
  integrations: [
    sitemap({
      filter(page) {
        const m = decodeURI(new URL(page).pathname).match(/^\/tag\/(.+)\/$/);
        return !m || (tagCount.get(m[1]) ?? 0) >= MIN_POSTS_FOR_INDEX;
      },
      serialize(item) {
        const key = decodeURI(item.url);
        const post = info.get(key) ?? info.get(item.url);
        const path = new URL(item.url).pathname;
        if (post) {
          // 記事: 更新日・画像 (画像サイトマップ) を付与
          item.lastmod = post.lastmod;
          item.changefreq = 'monthly';
          item.priority = 0.8;
          if (post.hero) {
            item.img = [{
              url: post.hero.startsWith('http') ? post.hero : new URL(post.hero, SITE).href,
              title: post.title,
              caption: post.alt || post.title,
            }];
          }
        } else if (path === '/') {
          item.lastmod = newestIso;
          item.changefreq = 'daily';
          item.priority = 1.0;
        } else if (path === '/category/column/') {
          item.lastmod = newestIso;
          item.changefreq = 'daily';
          item.priority = 0.9;
        } else if (path === '/freelance/' || path === '/lists/') {
          item.lastmod = newestIso;
          item.changefreq = 'weekly';
          item.priority = 0.9;
        } else if (path.startsWith('/freelance/')) {
          item.lastmod = snapshotIso;
          item.changefreq = 'monthly';
          item.priority = 0.8;
        } else if (path.startsWith('/lists/')) {
          item.lastmod = snapshotIso;
          item.changefreq = 'monthly';
          item.priority = 0.7;
        } else if (path.startsWith('/tools/')) {
          item.lastmod = snapshotIso;
          item.changefreq = 'monthly';
          item.priority = path === '/tools/' ? 0.6 : 0.7;
        } else if (path.startsWith('/tag/')) {
          item.lastmod = newestIso;
          item.changefreq = 'weekly';
          item.priority = 0.6;
        } else if (path === '/about/') {
          item.changefreq = 'yearly';
          item.priority = 0.5;
        }
        return item;
      },
    }),
  ],
});
