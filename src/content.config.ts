import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const schema = z.object({
  lead: z.string(),
  math: z.boolean().default(false),
});

const rozdzialy = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/rozdzialy' }),
  schema,
});

const dodatki = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/dodatki' }),
  schema,
});

export const collections = { rozdzialy, dodatki };
