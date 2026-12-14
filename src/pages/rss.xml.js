import rss from '@astrojs/rss';
import { allNews } from '../lib/data.js';

export async function GET(context) {
  const posts = await allNews();
  return rss({
    title: 'CAT Lab news',
    description: 'News from the Cognition and Automated Technology Lab at Clemson University.',
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      // Post dates are stored as midnight UTC, which feed readers in the Americas show as the evening before.
      // Noon UTC keeps the same calendar day in every time zone.
      pubDate: new Date(post.data.date.getTime() + 12 * 60 * 60 * 1000),
      link: `/news/${post.id}/`,
    })),
  });
}
