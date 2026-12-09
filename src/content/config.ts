import { defineCollection, z } from 'astro:content';
const blog = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.date(),
    updatedDate: z.date().optional(),
    author: z.string().default('Material Amounts'),
    tags: z.array(z.string()).default([]),
    // Optional CMS fields (all added 9 Dec 2026). Existing posts without
    // them still build: every field here is optional.
    featuredImage: z.string().optional(),
    category: z.string().optional(),
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
    focusKeyword: z.string().optional(),
    secondaryKeywords: z.array(z.string()).default([]),
    canonicalUrl: z.string().optional(),
    ogTitle: z.string().optional(),
    ogDescription: z.string().optional(),
    socialImage: z.string().optional(),
    noindex: z.boolean().default(false),
    // Scheduling: ONLY this field hides a post. A future scheduledDate
    // keeps the post out of the blog index, related guides, homepage and
    // sitemap, and its URL 404s until that date. pubDate is never used
    // for filtering.
    scheduledDate: z.date().optional(),
  }),
});
export const collections = { blog };
