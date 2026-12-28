import { escapeHtml, renderLayout } from './layout.mjs';

export function renderAboutPage({ config, entries }) {
  const rootPrefix = '../';

  const bodyHtml = `
    <section class="container">
      <div class="masthead-wrap">
        <h1 class="masthead-title masthead-title--subpage">ABOUT</h1>
      </div>

      <div class="page-intro">
        <p class="page-intro-lead">
          <strong>${escapeHtml(config.title)}</strong> is a personal knowledge vault and curation archive—built to hold high-signal essays, notes, and AI syntheses in plain Markdown so they stay fast to browse, search, and revisit for years.
        </p>
        <div class="article-prose">
          <p>
            Unlike algorithmic feeds or forgotten browser bookmark folders, every piece here is deliberately curated, cleanly formatted, statically generated, and hosted on GitHub Pages with zero tracking and zero database lock-in.
          </p>
        </div>
      </div>

      <div class="article-layout" style="padding-top: 3rem;">
        <aside class="article-sidebar">
          <div class="sidebar-block">
            <div class="sidebar-heading">Colophon</div>
            <div class="sidebar-kv">
              <div class="sidebar-kv-row"><span>Vault</span><span>${escapeHtml(config.title)}</span></div>
              <div class="sidebar-kv-row"><span>Curator</span><span>${escapeHtml(config.author)}</span></div>
              <div class="sidebar-kv-row"><span>Entries</span><span>${entries.length}</span></div>
              <div class="sidebar-kv-row"><span>Format</span><span>Markdown + Static HTML</span></div>
              <div class="sidebar-kv-row"><span>Hosting</span><span>GitHub Pages</span></div>
            </div>
          </div>
        </aside>

        <div class="article-prose">
          <h2>How This Vault Works</h2>
          <p>
            Every entry lives as a single Markdown file inside <code>content/entries/</code> with minimal YAML frontmatter for its title, date, category, source, excerpt, and monochrome cover artwork.
          </p>
          <ul>
            <li><strong>Add a new entry:</strong> Run <code>npm run new "Your Article Title"</code> or create a <code>.md</code> file directly in <code>content/entries/</code>.</li>
            <li><strong>Instant search:</strong> Press <code>/</code> or <code>Ctrl+K</code> from any page to search across titles, full text, tags, and sources.</li>
            <li><strong>Pin to revisit:</strong> Click the bookmark icon on any card or article to save it to your local <em>Saved</em> reading shelf.</li>
            <li><strong>Automatic publishing:</strong> Pushing to <code>main</code> triggers GitHub Actions to rebuild and deploy the static site automatically.</li>
          </ul>

          <h2>Design Principles</h2>
          <p>
            Inspired by Swiss modernist editorial grids: stark white paper, pure black ink, hairline 1px structural borders, monochrome artwork, and zero visual noise so the ideas carry all the weight.
          </p>
        </div>
      </div>
    </section>
  `;

  return renderLayout({
    config,
    pageTitle: 'About',
    description: `About ${config.title} — ${config.subtitle}`,
    rootPrefix,
    activeNav: 'about',
    extraStyles: ['styles/article.css'],
    bodyHtml,
    canonicalPath: 'about/',
  });
}
