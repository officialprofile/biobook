import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import remarkNotes from './src/plugins/remark-notes.mjs';

export default defineConfig({
  site: 'https://officialprofile.github.io',
  base: '/biobook',
  trailingSlash: 'always',
  integrations: [mdx()],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath, remarkNotes],
      rehypePlugins: [[rehypeKatex, { output: 'html' }]],
      smartypants: false,
    }),
  },
  build: { format: 'directory', inlineStylesheets: 'auto' },
  devToolbar: { enabled: false },
});
