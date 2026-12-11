# CAT Lab website

The website for the Cognition and Automated Technology Lab (www.catlab.org).
It is a static site built with [Astro](https://astro.build) and hosted on GitHub Pages.
Every push to the `main` branch rebuilds and publishes the site.

## Common edits

| To change | Edit this file |
|---|---|
| Add a news post | Add a Markdown file to `src/content/news/`. Name the file `YYYY-MM-DD-short-title.md`. Copy the top lines from another post. |
| Add a publication | Add an entry at the top of the list in `src/data/publications.yaml`. |
| Add or move a lab member | `src/data/people.yaml` |
| Add a thesis or dissertation | `src/data/theses.yaml` |
| Change the research themes | `src/data/research.yaml` |
| Add a picture | Put the image in `src/assets/pictures/` and add it to `src/data/pictures.yaml`. |
| Add a PDF | Put the PDF in `public/files/` and link to it as `/files/name.pdf`. |
| Change page text | The pages are in `src/pages/`. |
| Change colors or fonts | `src/styles/global.css` |

A news post that announces a paper uses `kind: publication` in its top lines. Other posts use `kind: news`.

## Preview on your own computer

```bash
npm install
```

```bash
npm run dev
```

The site then opens at http://localhost:4321.
