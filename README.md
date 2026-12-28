# MARGINALIA

A personal knowledge vault and curation archive for saving high-signal articles, essays, notes, and AI answers—built as a fast, zero-bloat static web app for GitHub Pages (`hivisual/marginalia`).

## Features

- **Swiss Editorial Grid Design** — Stark white canvas, pure black typography, hairline 1px structural grid borders, and monochrome editorial thumbnails.
- **Plain Markdown Content** — Every entry is a single `.md` file inside `content/entries/` with YAML frontmatter.
- **Instant Full-Text Search** — Press `/` or `Ctrl+K` anywhere to search titles, excerpts, full body text, tags, and sources via a pre-built `search-index.json`.
- **Category Filters & Local Saved Shelf** — Filter entries by category or bookmark high-signal reads into your local `SAVED` shelf (`localStorage`).
- **Editorial Reader View** — Sticky Table of Contents, reading progress bar, copy raw Markdown button, and related entries grid.
- **RSS Feed Included** — Automatically builds `feed.xml` alongside every deploy.
- **Smart Artwork Auto-Resolution** — Drop a Nano Banana `.jpg`, `.png`, or `.webp` with the same basename into `public/images/` and the build automatically uses it over any `.svg` fallback without editing frontmatter.

## Project Structure

```text
marginalia/
├── .github/workflows/deploy.yml   # Auto-deploy to GitHub Pages
├── content/entries/               # Markdown articles & AI answers
├── public/
│   ├── favicon.svg
│   └── images/                    # Square 1:1 monochrome editorial thumbnails
├── scripts/
│   ├── build.mjs                  # Static site generator -> dist/
│   ├── dev.mjs                    # Local preview server with file watcher
│   └── new-entry.mjs              # CLI helper to scaffold a new entry
├── src/
│   ├── scripts/app.js             # Search, filters, bookmarks, TOC & copy MD
│   ├── styles/                    # tokens.css, main.css, article.css
│   └── templates/                 # layout, home, article, topics, about
├── site.config.mjs                # Site metadata, URL & categories
└── package.json
```

## Quick Start

```bash
# Install dependencies
npm install

# Run local preview with live rebuild (http://localhost:4321)
npm run dev

# Build static output to dist/
npm run build

# Scaffold a new entry
npm run new "Your Article Title"
```

## Adding a New Entry

Create a Markdown file in `content/entries/my-entry.md` (or run `npm run new "Title"`):

```yaml
---
title: "Your Article Title"
date: "2026-12-28"
category: "AI ANSWERS" # AI ANSWERS | SYSTEMS | ESSAYS | MINDSET
source: "@author / AI Synthesis"
sourceUrl: ""
excerpt: "Short summary displayed on the grid card and article header."
image: "images/my-entry.jpg"
tags:
  - systems
  - focus
---

Your Markdown content here...
```

## Nano Banana Thumbnail Prompt Template

To keep all thumbnails cohesive with the monochrome print aesthetic, generate `1:1` square images using this base style prompt in Gemini (Nano Banana), then save them inside `public/images/`:

> **Base Style Formula:**
> `1:1 square high-contrast black-and-white [woodcut engraving / pen-and-ink etching / surrealist photocollage / monochrome sculptural photography], editorial art magazine thumbnail aesthetic, deep ink blacks and crisp white paper highlights, subtle analog print texture, no text, no letters, no watermark. Subject: [YOUR CONCEPT].`

## Deploying to GitHub Pages (`hivisual/marginalia`)

1. Initialize and push this repository to `https://github.com/hivisual/marginalia` on branch `main`.
2. In your GitHub repo go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. Every push to `main` automatically runs `.github/workflows/deploy.yml` and publishes `dist/` to `https://hivisual.github.io/marginalia/`.
