import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'content', 'entries');

const rawTitle = process.argv.slice(2).join(' ').trim();
if (!rawTitle) {
  console.error('Usage: npm run new "Your Article Title"');
  process.exit(1);
}

const slug = rawTitle
  .toLowerCase()
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9\s-]/g, '')
  .trim()
  .replace(/\s+/g, '-')
  .replace(/-+/g, '-');

const today = new Date().toISOString().slice(0, 10);
const filePath = path.join(CONTENT_DIR, `${slug}.md`);

const template = `---
title: "${rawTitle.replace(/"/g, '\\"')}"
date: "${today}"
category: "AI ANSWERS"
source: "Personal Notes"
sourceUrl: ""
excerpt: "One- or two-sentence high-signal summary of why this entry is worth revisiting."
image: "images/${slug}.svg"
tags:
  - notes
---

Write or paste your curated article, essay, or distilled AI synthesis here.

---

### Key Takeaway

* **First principle:** Replace this with your core insight.
`;

try {
  await fs.access(filePath);
  console.error(`[marginalia] File already exists: content/entries/${slug}.md`);
  process.exit(1);
} catch {
  await fs.mkdir(CONTENT_DIR, { recursive: true });
  await fs.writeFile(filePath, template, 'utf-8');
  console.log(`[marginalia] Created content/entries/${slug}.md`);
  console.log(`[marginalia] Drop a square monochrome thumbnail at public/images/${slug}.jpg (or .png/.svg)`);
}
