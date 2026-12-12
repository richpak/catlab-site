import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { marked } from 'marked';
import { getCollection } from 'astro:content';

// Reads one of the YAML files in src/data.
export const loadData = (name) =>
  YAML.parse(fs.readFileSync(path.join(process.cwd(), 'src/data', `${name}.yaml`), 'utf8'));

export const inlineMd = (text) => marked.parseInline(text);

export const formatDate = (date) =>
  date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

export async function allNews() {
  const posts = await getCollection('news');
  return posts.sort((a, b) => b.data.date - a.data.date || b.id.localeCompare(a.id));
}

// Turns a citation into HTML, replacing long web addresses with short "DOI" or "Link" buttons.
// Links whose text is a word (such as a title linked to a PDF) are left alone.
export const citationHtml = (text) => {
  const chip = (href, label) => `<a class="chip" href="${href}">${label}</a>`;
  return inlineMd(text)
    .split(/(<a\b[^>]*>.*?<\/a>)/s)
    .map((part, i) => {
      if (i % 2) {
        const [, href, inner] = part.match(/^<a\b[^>]*href="([^"]*)"[^>]*>(.*)<\/a>$/s);
        const label = inner.replace(/<[^>]+>/g, '').trim();
        if (!/^(https?:|www\.|doi)/i.test(label)) return part;
        return chip(href, /doi\.org/i.test(href) ? 'DOI' : 'Link');
      }
      // DOIs written as plain text, such as "doi:10.1177/1541931214581401".
      return part.replace(/(?:\bdoi:?\s*)?\b(10\.\d{4,9}\/[^\s<]+?)\.?(?=\s|$)/gi, (_, doi) =>
        chip(`https://doi.org/${doi}`, 'DOI'),
      );
    })
    .join('');
};

// "Trust, etiquette, and repair" -> "trust-etiquette-and-repair"
export const slug = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

// People who have their own page (src/content/people/<slug of the name>.md), by that slug.
export async function personPages() {
  const pages = await getCollection('people');
  return new Map(pages.map((p) => [p.id, p]));
}
