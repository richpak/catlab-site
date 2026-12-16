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

// The first words of a post, for search results: the plain-language summary if there is one,
// otherwise the first paragraph with enough text. Undefined when the post has neither.
export function postSummary(post, limit = 300) {
  const paragraphs = (post.body ?? '').split(/\n\s*\n/).map((p) =>
    inlineMd(p.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/^\s*(?:>|#+|[-*]\s)\s*/gm, ''))
      .replace(/<[^>]+>/g, '')
      .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ')
      .trim(),
  );
  const marker = /^In plain language:\s*/i;
  const text = (paragraphs.find((p) => marker.test(p)) ?? paragraphs.find((p) => p.length >= 50))?.replace(marker, '');
  if (!text || text.length <= limit) return text;
  const start = text.slice(0, limit);
  // Ends at a full sentence where it can, not at "Dr.", "U.S." or an initial.
  const sentence = start.match(/^.{100,}(?<!\b(?:Drs?|[A-Z]))[.!?](?=\s)/)?.[0];
  return sentence ?? `${start.slice(0, start.lastIndexOf(' ')).replace(/[,;:.]$/, '')}…`;
}

const plainTitle = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '');

// The details of the paper a post is about, read from its entry in publications.yaml.
// Undefined when no entry has the same title or DOI.
export function paperFor(post) {
  const list = loadData('publications').publications.map((p) => String(p.citation));
  const doiOf = (text) => text.match(/10\.\d{4,9}\/[^\s)\]>*]+/)?.[0].replace(/\.$/, '');
  const titleOf = (c) => c.replace(/^.*?\(\d{4}[^)]*\)/s, '').match(/\*\*\[?(.{15,}?)\]?(?:\([^)]*\))?\.?\*\*/)?.[1].replace(/[.*]+$/, '');
  const title = plainTitle(post.data.title);
  const doi = doiOf(post.body ?? '');
  const citation =
    list.find((c) => titleOf(c) && plainTitle(titleOf(c)).startsWith(title)) ?? (doi && list.find((c) => doiOf(c) === doi));
  if (!citation) return undefined;
  const [, names, year] = citation.match(/^(.*?)\((\d{4})/s) ?? [];
  const authors = [...(names ?? '').replace(/[*\\]/g, '').matchAll(/([^,&…]+),\s*((?:[A-Z]\.[\s-]*)+)/g)].map(
    ([, last, initials]) => `${initials.trim()} ${last.trim()}`,
  );
  const journal = citation.slice(citation.indexOf(titleOf(citation)) + titleOf(citation).length).match(/(?<!\*)\*([^*]+)\*(?!\*)/)?.[1].replace(/,\s*\d.*$/, '').replace(/[.,\s]+$/, '');
  return { title: titleOf(citation) ?? post.data.title, authors, year, journal, doi: doiOf(citation) ?? doi };
}
