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
