# Toilet of Babel

There are no thoughts behind this, its literally just a toilet

Red team and malware development blog, plus field notes. React + Vite, deployed
to GitHub Pages on every push to `main`.

## Adding a post or a note

Drop a Markdown file into `src/content/blog/` or `src/content/notes/`. The file
name becomes the link: `caro-kann.md` is served at `#/blog/caro-kann`.

```markdown
---
title: Caro-Kann Process Injection
summary: One or two lines for the list page.
date: 2026-12-30
tags: [maldev, process-injection]
draft: true
---

## First heading

Text, tables, lists, and fenced code blocks (c, cpp, x86asm, python, powershell...).

![Caption](/img/caro-kann/example.png)
```

- Only `title` is required. With no text below it, the post is listed as "In progress".
- `draft: true` shows the page in `npm run dev` and leaves it out of the live site.
- Images go in `public/img/<post>/`.
- Notes also take `group` (the heading they sit under), `order`, and `lang` (the
  highlighting used for code blocks that don't name a language).

## Running it

```
npm install
npm run dev
```
