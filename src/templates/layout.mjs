export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderCard(entry, rootPrefix = './') {
  const href = `${rootPrefix}entries/${entry.slug}/`;
  const imgSrc = `${rootPrefix}${entry.image}`;
  return `
    <article
      class="entry-card"
      data-slug="${escapeHtml(entry.slug)}"
      data-category="${escapeHtml(entry.category)}"
      data-tags="${escapeHtml(entry.tags.join(','))}"
    >
      <div class="entry-card-top">
        <span class="entry-index" aria-label="Entry ${escapeHtml(entry.catalogNumber)}">${escapeHtml(
          entry.catalogNumber
        )}</span>
        <button
          type="button"
          class="entry-badge"
          data-filter-shortcut="${escapeHtml(entry.category)}"
          aria-label="Filter by ${escapeHtml(entry.category)}"
        >${escapeHtml(entry.category)}</button>
      </div>

      <a class="entry-card-media" href="${href}" tabindex="-1">
        <img
          src="${imgSrc}"
          alt="${escapeHtml(entry.title)}"
          loading="lazy"
          decoding="async"
        />
      </a>

      <div class="entry-card-body">
        <h2 class="entry-card-title">
          <a href="${href}">${escapeHtml(entry.title)}</a>
        </h2>

        <p class="entry-card-excerpt">${escapeHtml(entry.excerpt)}</p>

        <div class="entry-card-meta">
          <div class="entry-meta-pairs">
            <div class="meta-pair">
              <strong>Source</strong><span>${escapeHtml(entry.source)}</span>
            </div>
            <span class="meta-dot" aria-hidden="true">&middot;</span>
            <div class="meta-pair">
              <strong>Duration</strong><span>${entry.duration} Min</span>
            </div>
          </div>
          <button
            type="button"
            class="bookmark-btn"
            data-bookmark-slug="${escapeHtml(entry.slug)}"
            aria-label="Save entry for revisit"
            aria-pressed="false"
            title="Save for quick revisit"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/>
            </svg>
          </button>
        </div>
      </div>
    </article>
  `;
}

export function renderLayout({
  config,
  pageTitle,
  description,
  rootPrefix = './',
  activeNav = 'archive',
  extraStyles = [],
  bodyHtml = '',
  canonicalPath = '',
}) {
  const fullTitle = pageTitle ? `${pageTitle} — ${config.title}` : `${config.title} — ${config.subtitle}`;
  const metaDesc = description || config.description;
  const canonicalUrl = `${config.siteUrl.replace(/\/$/, '')}/${canonicalPath.replace(/^\//, '')}`;

  const extraStyleLinks = extraStyles
    .map((href) => `  <link rel="stylesheet" href="${rootPrefix}${href}">`)
    .join('\n');

  return `<!DOCTYPE html>
<html lang="${escapeHtml(config.language || 'en')}" data-root="${escapeHtml(rootPrefix)}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(fullTitle)}</title>
  <meta name="description" content="${escapeHtml(metaDesc)}">
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
  <link rel="icon" type="image/svg+xml" href="${rootPrefix}favicon.svg">
  <link rel="alternate" type="application/rss+xml" title="${escapeHtml(config.title)} RSS Feed" href="${rootPrefix}feed.xml">
  <link rel="preconnect" href="https://api.fontshare.com" crossorigin>
  <link href="https://api.fontshare.com/v2/css?f[]=general-sans@400,500,600,700&display=swap" rel="stylesheet">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&display=swap" rel="stylesheet">
  <script>
    (function () {
      try {
        if (localStorage.getItem('marginalia_theme_v1') === 'dark') {
          document.documentElement.dataset.theme = 'dark';
        }
      } catch (e) {}
    })();
  </script>
  <link rel="stylesheet" href="${rootPrefix}styles/tokens.css">
  <link rel="stylesheet" href="${rootPrefix}styles/main.css">
${extraStyleLinks}
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to content</a>

  <header class="site-header">
    <div class="container">
      <div class="site-header-inner">
        <a class="site-brand" href="${rootPrefix}">Hivisual</a>

        <div class="site-nav-group">
          <nav class="site-nav" aria-label="Primary">
            <a href="${rootPrefix}" ${activeNav === 'archive' ? 'aria-current="page"' : ''}>Archive</a>
            <a href="${rootPrefix}topics/" ${activeNav === 'topics' ? 'aria-current="page"' : ''}>Topics</a>
            <a href="${rootPrefix}#saved" data-nav-saved>Saved</a>
            <a href="${rootPrefix}about/" ${activeNav === 'about' ? 'aria-current="page"' : ''}>About</a>
          </nav>

          <span class="nav-dash" aria-hidden="true"></span>

          <div class="site-utility-icons">
            <button
              type="button"
              class="icon-btn"
              data-open-search
              aria-label="Search archive (Ctrl+K or /)"
              title="Search archive (/)"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="7"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            </button>
            <a
              class="icon-btn desktop-only-icon"
              href="${escapeHtml(config.repoUrl)}"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub repository"
              title="GitHub Repository"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>
              </svg>
            </a>
            <a
              class="icon-btn desktop-only-icon"
              href="${rootPrefix}feed.xml"
              aria-label="RSS Feed"
              title="RSS Feed"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 11a9 9 0 0 1 9 9"/>
                <path d="M4 4a16 16 0 0 1 16 16"/>
                <circle cx="5" cy="19" r="1.2" fill="currentColor"/>
              </svg>
            </a>
            <button
              type="button"
              class="mobile-menu-btn"
              id="mobile-menu-toggle"
              aria-expanded="false"
              aria-controls="mobile-nav-drawer"
              aria-label="Toggle navigation menu"
            >
              <span>Menu</span>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <line x1="4" y1="9" x2="20" y2="9"/>
                <line x1="4" y1="15" x2="20" y2="15"/>
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Compact Mobile Navigation Drawer -->
      <nav class="mobile-nav-drawer" id="mobile-nav-drawer" hidden aria-label="Mobile navigation">
        <div class="mobile-nav-links">
          <a href="${rootPrefix}" ${activeNav === 'archive' ? 'aria-current="page"' : ''}>Archive</a>
          <a href="${rootPrefix}topics/" ${activeNav === 'topics' ? 'aria-current="page"' : ''}>Topics</a>
          <a href="${rootPrefix}#saved" data-nav-saved>Saved</a>
          <a href="${rootPrefix}about/" ${activeNav === 'about' ? 'aria-current="page"' : ''}>About</a>
        </div>
        <div class="mobile-nav-secondary">
          <a href="${escapeHtml(config.repoUrl)}" target="_blank" rel="noopener noreferrer">GitHub &nearr;</a>
          <a href="${rootPrefix}feed.xml">RSS Feed &nearr;</a>
        </div>
      </nav>
    </div>
  </header>

  <main id="main-content">
    ${bodyHtml}
  </main>

  <footer class="site-footer">
    <div class="container">
      <div class="footer-top">
        <div>
          <div class="footer-wordmark">${escapeHtml(config.title)}</div>
          <p class="footer-tagline">${escapeHtml(config.description)}</p>
        </div>
        <div class="footer-links">
          <a href="${rootPrefix}">Archive</a>
          <a href="${rootPrefix}topics/">Topics</a>
          <a href="${rootPrefix}about/">About</a>
          <a href="${rootPrefix}feed.xml">RSS Feed</a>
          <a href="${escapeHtml(config.repoUrl)}" target="_blank" rel="noopener noreferrer">GitHub</a>
        </div>
      </div>
      <div class="footer-bottom">
        <span>&copy; ${escapeHtml(config.title)} &middot; Curated by ${escapeHtml(config.author)}</span>
        <div class="footer-bottom-right">
          <span class="footer-shortcut">Press <kbd>/</kbd> or <kbd>Ctrl+K</kbd> anywhere to search</span>
          <button
            type="button"
            class="theme-toggle-btn"
            id="theme-toggle"
            aria-label="Toggle dark mode"
            aria-pressed="false"
          >
            <svg class="theme-icon-moon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            </svg>
            <svg class="theme-icon-sun" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="4"/>
              <line x1="12" y1="2" x2="12" y2="5"/>
              <line x1="12" y1="19" x2="12" y2="22"/>
              <line x1="4.22" y1="4.22" x2="6.34" y2="6.34"/>
              <line x1="17.66" y1="17.66" x2="19.78" y2="19.78"/>
              <line x1="2" y1="12" x2="5" y2="12"/>
              <line x1="19" y1="12" x2="22" y2="12"/>
              <line x1="4.22" y1="19.78" x2="6.34" y2="17.66"/>
              <line x1="17.66" y1="6.34" x2="19.78" y2="4.22"/>
            </svg>
            <span id="theme-toggle-label">Dark</span>
          </button>
        </div>
      </div>
    </div>
  </footer>

  <!-- Full-Text Search Overlay -->
  <div class="search-overlay" id="search-overlay" hidden role="dialog" aria-modal="true" aria-label="Search Marginalia archive">
    <div class="search-dialog">
      <div class="search-input-row">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7"/>
          <line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input
          type="search"
          id="search-input"
          class="search-input"
          placeholder="Search titles, full text, tags, or sources..."
          autocomplete="off"
          spellcheck="false"
        />
        <button type="button" class="search-close-btn" data-close-search>ESC</button>
      </div>
      <div class="search-results" id="search-results" role="listbox"></div>
      <div class="search-footer">
        <span id="search-status">Type to search all entries</span>
        <span>&uarr;&darr; navigate &middot; &crarr; open</span>
      </div>
    </div>
  </div>

  <script src="${rootPrefix}scripts/app.js" defer></script>
</body>
</html>
`;
}
