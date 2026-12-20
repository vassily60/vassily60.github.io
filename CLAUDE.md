# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Personal website/blog for Vassily Lombard, built with **Hugo (extended)** and the **PaperMod** theme. No JS build tooling, package manager, linter or tests: it is pure Hugo.

## Commands

```sh
git submodule update --init --recursive   # fetch the PaperMod theme (required on fresh clone)
hugo server -D                            # local dev server with drafts at http://localhost:1313
hugo --minify                             # production build into ./public
hugo new content/projects/my-project.md   # new page from archetypes/default.md (created as draft)
```

CI pins Hugo **0.146.0 extended** (`.github/workflows/deploy.yml`); stay compatible with that version (e.g. `[pagination] pagerSize`, not the removed `paginate`).

## Deployment

Pushing to `main` triggers GitHub Actions, which builds with `hugo --minify` and deploys `./public` to GitHub Pages. The committed `public/` and `docs/` directories are leftover build output (an older setup served `docs/`); the deployed site does **not** come from them. Don't hand-edit them. Prefer not to include them in commits unless asked.

`BLOG_SPEC.md` is an outdated initial spec written for Copilot (it says there's no CI and gives a different title/menu). `hugo.toml` and the actual files take precedence over it.

## Architecture

- **Theme customisation is done by overrides, never by editing `themes/PaperMod/`** (a git submodule). Hugo resolves `layouts/` and `assets/` in the repo root before the theme's:
  - `layouts/_default/list.html` overrides PaperMod's list template (home page + section lists).
  - `layouts/partials/home_info.html`: the home-page hero (title/content come from `params.homeInfoParams` in `hugo.toml`; the email/LinkedIn links and profile photo `/images/photovassily.jpeg` are hard-coded here).
  - `layouts/partials/extend_head.html`: Google Tag Manager plus MathJax config (`$…$`/`\(…\)` inline, `$$…$$` display) on every page.
  - `layouts/partials/extend_footer.html`: scroll-reveal animation (IntersectionObserver over classes such as `.home-hero`, `.project-card`, `.post-entry`, `.experience-card`) and a back link.
  - `assets/css/extended/custom-home.css`: all custom styling. PaperMod auto-bundles anything in `assets/css/extended/`.
- **Content sections** (`content/`): `posts/`, `projects/`, `readings/` are sections with `_index.md`; `about.md`, `experience.md`, `papers.md`, `search.md` are standalone pages. The nav menu is defined explicitly in `hugo.toml` `[menu]`, so a new top-level section also needs a menu entry there.
- Only `posts` is in `mainSections`, so only posts appear in the home-page list.
- `markup.goldmark.renderer.unsafe = true`: content files freely embed raw HTML (e.g. `papers.md` is mostly HTML with custom classes styled in `custom-home.css`).
- Project pages use front matter `title`, `description`, `weight` (list ordering) and `cover.image`. Images live in `static/images/` (subfolders per project) and are referenced as `/images/...`. PDFs of papers live in `static/papers/`.
- Search is PaperMod's Fuse.js search: it needs the `JSON` home output in `hugo.toml` and `content/search.md` with `layout: "search"`.

## Notes for Claude

This website contains a mix of my personal projects, blog posts, personnal experience and background information about me. Anything written is meant to be informatative, and has a pretty human and orginal tone. Keep that tone in everything you will add.

Within the folder `content/projects/` you will find the markdown files for each project. Each project has a title, description, weight and cover image. The images are stored in `static/images/` and are referenced as `/images/...`. When I ask you to add a new project it should go there. Usually i ask you to refer to the report I wrote about it, which are stored in `static/papers/`. You can use the information in the report to write the description of the project as well as adding descriptive pictures. Look at previous projects and take inspirations from them to write the new ones.

Do not publish the new updates unless I tell you in any cases, and in general I want to see what it looks like before publishing.
