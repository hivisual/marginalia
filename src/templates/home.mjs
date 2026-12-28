import { escapeHtml, renderCard, renderLayout } from './layout.mjs';

export function renderHomePage({ config, entries, categories }) {
  const categoryButtons = categories
    .map(
      (cat) => `
      <button type="button" class="pill-btn" data-category-filter="${escapeHtml(cat)}">
        ${escapeHtml(cat)}
      </button>`
    )
    .join('');

  const cardsHtml = entries.map((entry) => renderCard(entry, './')).join('\n');

  const bodyHtml = `
    <section class="container">
      <div class="masthead-wrap">
        <h1 class="masthead-title">${escapeHtml(config.title)}</h1>
      </div>

      <div class="filter-bar">
        <div class="filter-bar-left">
          <span class="filter-label">CATEGORIES</span>
          <button type="button" class="inline-search-trigger" data-open-search>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7"/>
              <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <span>Search vault</span>
            <span class="kbd-hint">/</span>
          </button>
        </div>

        <div class="category-pills" role="tablist" aria-label="Filter entries by category">
          <button type="button" class="pill-btn is-active" data-category-filter="ALL">ALL</button>
          ${categoryButtons}
          <button type="button" class="pill-btn" data-category-filter="SAVED" id="saved-filter-pill">
            SAVED <span class="pill-count" id="saved-count-badge">0</span>
          </button>
        </div>
      </div>
    </section>

    <section class="container archive-section">
      <div class="editorial-grid" id="archive-grid">
        ${cardsHtml}
      </div>

      <div class="empty-state" id="empty-state" hidden>
        <h3 id="empty-state-title">No entries match this filter</h3>
        <p id="empty-state-copy">Try another category or save an entry using the bookmark icon to revisit it here.</p>
        <button type="button" class="pill-btn is-active" data-reset-filter>Show all entries</button>
      </div>
    </section>
  `;

  return renderLayout({
    config,
    pageTitle: '',
    description: config.description,
    rootPrefix: './',
    activeNav: 'archive',
    bodyHtml,
    canonicalPath: '',
  });
}
