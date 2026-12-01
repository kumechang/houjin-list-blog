import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  // ファイル名 = 旧WordPressのスラッグ (日本語スラッグもそのまま維持してURLを変えない)
  loader: glob({ pattern: '*.md', base: './src/content/posts', generateId: ({ entry }) => entry.replace(/\.md$/, '') }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    category: z.string().default('コラム'),
    tags: z.array(z.string()).default([]),
    heroImage: z.string().optional(),
    heroAlt: z.string().default(''),
    heroWidth: z.number().optional(),
    heroHeight: z.number().optional(),
    ogImage: z.string().optional(),
  }),
});

export const collections = { posts };
