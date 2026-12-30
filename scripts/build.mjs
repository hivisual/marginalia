import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import { marked } from 'marked';
import config from '../site.config.mjs';
import { renderHomePage } from '../src/templates/home.mjs';
import { renderArticlePage } from '../src/templates/article.mjs';
import { renderTopicsPage } from '../src/templates/topics.mjs';
import { renderAboutPage } from '../src/templates/about.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'content', 'entries');
const PUBLIC_DIR = path.join(ROOT, 'public');
const SRC_DIR = path.join(ROOT, 'src');
const DIST_DIR = path.join(ROOT, 'dist');

function slugify(str) {
  return String(str)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function stripHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function fileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

/**
 * If an entry references `images/foo.svg`, automatically prefer
 * `images/foo.jpg`, `.png`, or `.webp` when present in `public/`
 * so dropping a Nano Banana generated image into `public/images/` works immediately.
 */
async function resolveArtworkPath(configuredPath) {
  const cleanPath = (configuredPath || 'images/six-pillars.svg').replace(/^\/+/, '');
  const ext = path.extname(cleanPath).toLowerCase();
  if (ext === '.svg') {
    const base = cleanPath.slice(0, -ext.length);
    for (const candidateExt of ['.jpg', '.jpeg', '.png', '.webp']) {
      const candidate = `${base}${candidateExt}`;
      if (await fileExists(path.join(PUBLIC_DIR, candidate))) {
        return candidate;
      }
    }
  }
  return cleanPath;
}

function renderMarkdownWithToc(markdown) {
  const toc = [];
  const usedIds = new Map();

  const renderer = new marked.Renderer();
  renderer.heading = function ({ tokens, depth }) {
    const htmlText = this.parser.parseInline(tokens);
    const plainText = stripHtml(htmlText);
    let baseId = slugify(plainText) || `section-${toc.length + 1}`;
    const count = usedIds.get(baseId) || 0;
    usedIds.set(baseId, count + 1);
    const id = count > 0 ? `${baseId}-${count + 1}` : baseId;

    if (depth === 2 || depth === 3) {
      toc.push({ id, text: plainText, level: depth });
    }
    return `<h${depth} id="${id}">${htmlText}</h${depth}>\n`;
  };

  const rawHtml = marked.parse(markdown, {
    renderer,
    gfm: true,
    breaks: false,
  });

  // Wrap tables so wide tables scroll cleanly inside mobile viewports
  const html = rawHtml
    .replace(/<table(\s|>)/g, '<div class="table-wrap"><table$1')
    .replace(/<\/table>/g, '</table></div>');

  return { html, toc };
}

async function copyDir(src, dest) {
  if (!(await fileExists(src))) return;
  await fs.mkdir(dest, { recursive: true });
  const items = await fs.readdir(src, { withFileTypes: true });
  for (const item of items) {
    const srcPath = path.join(src, item.name);
    const destPath = path.join(dest, item.name);
    if (item.isDirectory()) {
      await copyDir(srcPath, destPath);
    } else {
      await fs.copyFile(srcPath, destPath);
    }
  }
}

function buildRssFeed(entries) {
  const baseUrl = config.siteUrl.replace(/\/$/, '');
  const itemsXml = entries
    .map((entry) => {
      const link = `${baseUrl}/entries/${entry.slug}/`;
      const pubDate = new Date(entry.date).toUTCString();
      return `    <item>
      <title>${escapeXml(entry.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${escapeXml(pubDate)}</pubDate>
      <category>${escapeXml(entry.category)}</category>
      <description>${escapeXml(entry.excerpt)}</description>
    </item>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(config.title)}</title>
    <link>${escapeXml(baseUrl)}/</link>
    <description>${escapeXml(config.description)}</description>
    <language>${escapeXml(config.language || 'en')}</language>
    <atom:link href="${escapeXml(baseUrl)}/feed.xml" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>
`;
}

export async function buildSite() {
  const startedAt = Date.now();
  await fs.rm(DIST_DIR, { recursive: true, force: true });
  await fs.mkdir(DIST_DIR, { recursive: true });

  // 1. Load & parse Markdown entries
  const files = (await fs.readdir(CONTENT_DIR)).filter((f) => f.endsWith('.md'));
  const entries = [];

  for (const filename of files) {
    const rawFile = await fs.readFile(path.join(CONTENT_DIR, filename), 'utf-8');
    const { data, content } = matter(rawFile);
    if (data.draft === true) continue;

    const slug = data.slug ? slugify(data.slug) : slugify(filename.replace(/\.md$/, ''));
    const { html, toc } = renderMarkdownWithToc(content);
    const plainBody = stripHtml(html);
    const wordCount = plainBody ? plainBody.split(/\s+/).length : 0;
    const duration =
      typeof data.duration === 'number'
        ? data.duration
        : Math.max(1, Math.ceil(wordCount / (config.wordsPerMinute || 210)));

    const category = String(data.category || 'NOTES').toUpperCase();
    const image = await resolveArtworkPath(data.image);
    const imagePosition = data.imagePosition ? String(data.imagePosition) : 'center';
    const coverRatio = data.coverRatio ? String(data.coverRatio) : '';
    const tags = Array.isArray(data.tags) ? data.tags.map((t) => String(t).toLowerCase()) : [];

    entries.push({
      slug,
      filename,
      title: String(data.title || slug),
      date: String(data.date || new Date().toISOString().slice(0, 10)),
      category,
      source: String(data.source || config.author),
      sourceUrl: data.sourceUrl ? String(data.sourceUrl) : '',
      excerpt: String(data.excerpt || plainBody.slice(0, 180) + '…'),
      image,
      imagePosition,
      coverRatio,
      tags,
      duration,
      wordCount,
      toc,
      html,
      plainBody,
      rawMarkdown: rawFile,
    });
  }

  // Sort newest first & assign timeless catalog numbers (01, 02, ...)
  entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  entries.forEach((entry, idx) => {
    entry.catalogNumber = String(idx + 1).padStart(2, '0');
  });

  // Build ordered unique category list
  const configuredCats = config.categories || [];
  const discoveredCats = [...new Set(entries.map((e) => e.category))];
  const categories = [
    ...configuredCats.filter((c) => discoveredCats.includes(c)),
    ...discoveredCats.filter((c) => !configuredCats.includes(c)),
  ];

  // 2. Copy static assets
  await copyDir(PUBLIC_DIR, DIST_DIR);
  await copyDir(path.join(SRC_DIR, 'styles'), path.join(DIST_DIR, 'styles'));
  await copyDir(path.join(SRC_DIR, 'scripts'), path.join(DIST_DIR, 'scripts'));

  // 3. Render home page
  await fs.writeFile(
    path.join(DIST_DIR, 'index.html'),
    renderHomePage({ config, entries, categories }),
    'utf-8'
  );

  // 4. Render individual article pages
  for (const entry of entries) {
    const relatedEntries = entries
      .filter((other) => other.slug !== entry.slug)
      .sort((a, b) => {
        const aSame = a.category === entry.category ? 1 : 0;
        const bSame = b.category === entry.category ? 1 : 0;
        return bSame - aSame;
      })
      .slice(0, 3);

    const outDir = path.join(DIST_DIR, 'entries', entry.slug);
    await fs.mkdir(outDir, { recursive: true });
    await fs.writeFile(
      path.join(outDir, 'index.html'),
      renderArticlePage({ config, entry, relatedEntries }),
      'utf-8'
    );
  }

  // 5. Render Topics & About pages
  await fs.mkdir(path.join(DIST_DIR, 'topics'), { recursive: true });
  await fs.writeFile(
    path.join(DIST_DIR, 'topics', 'index.html'),
    renderTopicsPage({ config, entries, categories }),
    'utf-8'
  );

  await fs.mkdir(path.join(DIST_DIR, 'about'), { recursive: true });
  await fs.writeFile(
    path.join(DIST_DIR, 'about', 'index.html'),
    renderAboutPage({ config, entries }),
    'utf-8'
  );

  // 6. Write Search Index JSON & RSS Feed & .nojekyll
  const searchIndex = entries.map((e) => ({
    slug: e.slug,
    title: e.title,
    date: e.date,
    category: e.category,
    source: e.source,
    excerpt: e.excerpt,
    tags: e.tags,
    duration: e.duration,
    body: e.plainBody,
  }));

  await fs.writeFile(
    path.join(DIST_DIR, 'search-index.json'),
    JSON.stringify(searchIndex),
    'utf-8'
  );
  await fs.writeFile(path.join(DIST_DIR, 'feed.xml'), buildRssFeed(entries), 'utf-8');
  await fs.writeFile(path.join(DIST_DIR, '.nojekyll'), '', 'utf-8');

  const elapsed = Date.now() - startedAt;
  console.log(`[marginalia] Built ${entries.length} entries into dist/ in ${elapsed}ms`);
  return { entries, categories };
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  buildSite().catch((err) => {
    console.error('[marginalia] Build failed:', err);
    process.exit(1);
  });
}
