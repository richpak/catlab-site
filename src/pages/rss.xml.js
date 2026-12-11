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
      pubDate: post.data.date,
      link: `/news/${post.id}/`,
    })),
  });
}
