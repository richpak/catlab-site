# CAT Lab website (www.catlab.org)

Astro static site, deployed by GitHub Actions to GitHub Pages from `main` of richpak/catlab-site.

## Two editors: this folder and the Lab Site app

Rich also edits the site with the Lab Site app (`../LabSite`, Mac and iPhone Duo). The app commits straight to `main` on GitHub. It never touches this folder.

- **Start every session with `git pull --rebase`** so you have the app's changes.
- **Commit and push when a change is approved**, rather than leaving edits sitting here. The app only sees what is on GitHub.
- The app edits these files, so keep their layout the same:
  - `src/data/people.yaml`, `publications.yaml`, `research.yaml`, `theses.yaml`
  - `src/content/news/*.md`, with frontmatter `title`, `date`, `kind`, optional `image`
  - `src/content/people/*.md`, one per person with their own page (file name is the slug of the name), with frontmatter `name`, `degree`, `role`, `email`, `photo`, `description`, and the lists `positions` and `links`
  - photos it uploads go in `public/files/YYYY/MM/` (news) and `public/files/people/` (personal pages)
- Each research theme can name a drawing with `figure:` (a file in `src/figures/`). The app keeps that key but can't change it or add drawings.
- The app keeps comments at the top of a YAML file, blank lines between top-level keys, and `{ … }` one-line items, but it drops comments anywhere else. Put notes in the top comment.
- When adding a new key or file the app should edit, update the app too (`LabSiteCore`, and the view for that page).
