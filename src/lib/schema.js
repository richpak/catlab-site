// Labels that tell search engines what a page is about (schema.org). Base.astro writes them into the page.
import { paperFor } from './data.js';

const site = 'https://www.catlab.org';
const clemson = { '@type': 'CollegeOrUniversity', name: 'Clemson University', url: 'https://www.clemson.edu' };
const labRef = { '@id': `${site}/#lab` };

const lab = {
  '@type': 'ResearchOrganization',
  ...labRef,
  name: 'Cognition and Automated Technology Lab',
  alternateName: 'CAT Lab',
  url: `${site}/`,
  email: 'richpak@clemson.edu',
  parentOrganization: clemson,
};

export const homeSchema = () => [
  { '@type': 'WebSite', '@id': `${site}/#site`, name: 'CAT Lab', alternateName: lab.name, url: `${site}/`, publisher: labRef },
  lab,
];

export function personSchema(page) {
  const p = page.data;
  const profiles = p.links
    .map((line) => line.match(/\]\((https?:[^)]*)\)/)?.[1])
    .filter((url) => /scholar\.google|orcid\.org|linkedin\.com|researchgate\.net/.test(url ?? ''));
  return [
    {
      '@type': 'ProfilePage',
      url: `${site}/people/${page.id}/`,
      mainEntity: {
        '@type': 'Person',
        '@id': `${site}/people/${page.id}/#person`,
        name: p.name,
        honorificSuffix: p.degree,
        // "Professor, [Clemson University ...](...)" -> "Professor"
        jobTitle: p.positions[0]?.split(',')[0] ?? p.role,
        email: p.email,
        image: p.photo && `${site}${p.photo}`,
        url: `${site}/people/${page.id}/`,
        affiliation: [clemson, labRef],
        sameAs: profiles.length ? profiles : undefined,
      },
    },
    lab,
  ];
}

export function postSchema(post, description) {
  const paper = post.data.kind === 'publication' ? paperFor(post) : undefined;
  return [
    {
      '@type': 'Article',
      headline: post.data.title,
      description,
      datePublished: post.data.date.toISOString().slice(0, 10),
      image: post.data.image && `${site}${post.data.image}`,
      url: `${site}/news/${post.id}/`,
      author: labRef,
      publisher: labRef,
      about: paper && {
        '@type': 'ScholarlyArticle',
        name: paper.title,
        author: paper.authors.map((name) => ({ '@type': 'Person', name })),
        datePublished: paper.year,
        isPartOf: paper.journal && { '@type': 'Periodical', name: paper.journal },
        sameAs: paper.doi && `https://doi.org/${paper.doi}`,
      },
    },
    lab,
  ];
}
