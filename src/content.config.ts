import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const news = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/news' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    kind: z.enum(['news', 'publication']).default('news'),
    image: z.string().optional(),
    // What the image shows, for screen readers and image search.
    imageAlt: z.string().optional(),
  }),
});

// A person's own page at /people/<file name>/. The Lab Site app edits these.
// positions and links are lists of Markdown lines; the text below the --- is the bio.
const people = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/people' }),
  schema: z.object({
    name: z.string(),
    degree: z.string().optional(),
    role: z.string().optional(),
    email: z.string().optional(),
    photo: z.string().optional(),
    description: z.string().optional(),
    positions: z.array(z.string()).default([]),
    links: z.array(z.string()).default([]),
  }),
});

export const collections = { news, people };
