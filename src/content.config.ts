import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const rozdzialy = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/rozdzialy' }),
  schema: z.object({
    lead: z.string(),
    math: z.boolean().default(false),
  }),
});

export const collections = { rozdzialy };
