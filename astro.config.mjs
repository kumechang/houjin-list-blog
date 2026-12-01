import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync } from 'node:fs';

const SITE = 'https://houjin-list-shop.work';

// 記事の更新日を sitemap の lastmod に反映する (フロントマターの updatedDate / pubDate)
const lastmod = new Map();
for (const f of readdirSync('./src/content/posts').filter((f) => f.endsWith('.md'))) {
  const fm = readFileSync(`./src/content/posts/${f}`, 'utf8');
  const date = fm.match(/^updatedDate:\s*"(.+)"/m)?.[1] ?? fm.match(/^pubDate:\s*"(.+)"/m)?.[1];
  if (date) lastmod.set(new URL(`/${f.replace(/\.md$/, '')}/`, SITE).href, new Date(date).toISOString());
}

export default defineConfig({
  site: SITE,
  trailingSlash: 'always', // 旧WordPressと同じ末尾スラッシュ付きURLを維持
  build: { format: 'directory' },
  compressHTML: true,
  integrations: [
    sitemap({
      serialize(item) {
        const m = lastmod.get(decodeURI(item.url)) ?? lastmod.get(item.url);
        if (m) item.lastmod = m;
        return item;
      },
    }),
  ],
});
