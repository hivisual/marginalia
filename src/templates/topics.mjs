import { escapeHtml, renderLayout } from './layout.mjs';

export function renderTopicsPage({ config, entries, categories }) {
  const rootPrefix = '../';
  const totalWords = entries.reduce((sum, e) => sum + e.wordCount, 0);
  const tagMap = new Map();
  for (const entry of entries) {
    for (const tag of entry.tags) {
      tagMap.set(tag, (tagMap.get(tag) || 0) + 1);
    }
  }
  const sortedTags = [...tagMap.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

  const groupsHtml = categories
    .map((cat) => {
      const catEntries = entries.filter((e) => e.category === cat);
      if (!catEntries.length) return '';
      return `
        <section class="topic-group" id="cat-${escapeHtml(cat.toLowerCase().replace(/\s+/g, '-'))}">
          <div class="topic-group-header">
            <h2 class="topic-group-title">${escapeHtml(cat)}</h2>
            <span class="entry-index">${catEntries.length} ${catEntries.length === 1 ? 'entry' : 'entries'}</span>
          </div>
          <ul class="topic-list">
            ${catEntries
              .map(
                (entry) => `
              <li>
                <a class="topic-list-item" href="${rootPrefix}entries/${entry.slug}/">
                  <span class="entry-index">${escapeHtml(entry.catalogNumber)}</span>
                  <div>
                    <div class="topic-item-title">${escapeHtml(entry.title)}</div>
                    <div class="topic-item-source">${escapeHtml(entry.source)} &middot; ${entry.tags
                      .map((t) => `#${t}`)
                      .join(' ')}</div>
                  </div>
                  <span class="entry-index">${entry.duration} Min &rarr;</span>
                </a>
              </li>`
              )
              .join('')}
          </ul>
        </section>
      `;
    })
    .join('\n');

  const bodyHtml = `
    <section class="container">
      <div class="masthead-wrap">
        <h1 class="masthead-title masthead-title--subpage">TOPICS</h1>
      </div>

      <div class="page-intro">
        <p class="page-intro-lead">
          Every saved essay, framework, and distilled AI answer organized by category and tag for fast lookup and revisiting.
        </p>
        <div>
          <div class="filter-label">TAG INDEX</div>
          <div class="tag-cloud">
            ${sortedTags
              .map(
                ([tag, count]) =>
                  `<button type="button" class="pill-btn" data-search-tag="${escapeHtml(tag)}">#${escapeHtml(
                    tag
                  )} <span class="pill-count">${count}</span></button>`
              )
              .join('')}
          </div>
        </div>
      </div>

      <div class="stats-row">
        <div class="stat-cell">
          <div class="stat-value">${entries.length}</div>
          <div class="stat-label">Curated Entries</div>
        </div>
        <div class="stat-cell">
          <div class="stat-value">${categories.length}</div>
          <div class="stat-label">Categories</div>
        </div>
        <div class="stat-cell">
          <div class="stat-value">${totalWords.toLocaleString('en-US')}</div>
          <div class="stat-label">Indexed Words</div>
        </div>
      </div>

      <div class="archive-section">
        ${groupsHtml}
      </div>
    </section>
  `;

  return renderLayout({
    config,
    pageTitle: 'Topics',
    description: `Browse ${config.title} entries by category and tag.`,
    rootPrefix,
    activeNav: 'topics',
    bodyHtml,
    canonicalPath: 'topics/',
  });
}
