import { escapeHtml, renderCard, renderLayout } from './layout.mjs';

export function renderArticlePage({ config, entry, relatedEntries }) {
  const rootPrefix = '../../';
  const imgSrc = `${rootPrefix}${entry.image}`;
  const rawGithubUrl = `${config.repoUrl.replace(/\/$/, '')}/blob/main/content/entries/${entry.filename}`;

  const tocItemsHtml = entry.toc
    .map(
      (item) => `
      <li>
        <a href="#${escapeHtml(item.id)}" class="${item.level > 2 ? 'toc-sub' : ''}">${escapeHtml(item.text)}</a>
      </li>`
    )
    .join('');

  const tocAccordionHtml = entry.toc.length
    ? `
      <details class="article-toc" id="article-toc-details">
        <summary class="article-toc-summary">
          <span>In This Entry (${entry.toc.length})</span>
          <span class="article-toc-plus" aria-hidden="true">+</span>
        </summary>
        <ul class="toc-list article-toc-list" id="article-toc">
          ${tocItemsHtml}
        </ul>
      </details>
    `
    : '';

  const tagsHtml = entry.tags.length
    ? `
      <div class="meta-footer-block">
        <div class="sidebar-heading">Tags</div>
        <div class="sidebar-tags">
          ${entry.tags
            .map(
              (tag) =>
                `<a class="tag-chip" href="${rootPrefix}topics/#tag-${escapeHtml(tag)}">#${escapeHtml(tag)}</a>`
            )
            .join('')}
        </div>
      </div>
    `
    : '';

  const relatedHtml = relatedEntries.length
    ? `
      <section class="container related-section">
        <div class="related-header">
          <h2 class="related-title">More in the Vault</h2>
          <a class="back-link" href="${rootPrefix}">ALL ENTRIES &rarr;</a>
        </div>
        <div class="editorial-grid">
          ${relatedEntries.map((rel) => renderCard(rel, rootPrefix)).join('\n')}
        </div>
      </section>
    `
    : '';

  const bodyHtml = `
    <div class="reading-progress" id="reading-progress" aria-hidden="true"></div>

    <article class="container">
      <div class="article-shell">
        <div class="article-topbar">
          <a class="back-link" href="${rootPrefix}">&larr; GO BACK</a>
          <span class="article-kicker">NO. ${escapeHtml(entry.catalogNumber)} / ${escapeHtml(entry.category)}</span>
        </div>

        <header class="article-hero">
          <h1 class="article-title">${escapeHtml(entry.title)}</h1>
          <p class="article-lead">${escapeHtml(entry.excerpt)}</p>
        </header>

        <div class="article-meta-bar">
          <div class="article-meta-items">
            <div class="meta-pair"><strong>Source</strong><span>${escapeHtml(entry.source)}</span></div>
            <div class="meta-pair"><strong>Read</strong><span>${entry.duration} Min</span></div>
            <span class="entry-badge">${escapeHtml(entry.category)}</span>
          </div>

          <div class="article-actions">
            <button
              type="button"
              class="action-pill"
              data-bookmark-slug="${escapeHtml(entry.slug)}"
              aria-pressed="false"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/>
              </svg>
              <span data-bookmark-label>Save</span>
            </button>
            <button type="button" class="action-pill" id="copy-markdown-btn">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="9" y="9" width="13" height="13" rx="1"/>
                <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>
              </svg>
              <span>Copy MD</span>
            </button>
          </div>
        </div>

        <figure class="article-cover"${entry.coverRatio ? ` style="aspect-ratio: ${escapeHtml(entry.coverRatio)};"` : ''}>
          <img src="${imgSrc}" alt="${escapeHtml(entry.title)}" decoding="async" style="object-position: ${escapeHtml(entry.imagePosition || 'center')};" />
        </figure>

        <div class="article-reader">
          ${tocAccordionHtml}

          <div class="article-prose" id="article-prose">
            ${entry.html}
          </div>

          <footer class="article-meta-footer" aria-label="Article tags and record">
            ${tagsHtml}

            <div class="meta-footer-block">
              <div class="sidebar-heading">Archive Record</div>
              <div class="sidebar-kv">
                <div class="sidebar-kv-row">
                  <span>Index</span>
                  <span>No. ${escapeHtml(entry.catalogNumber)}</span>
                </div>
                <div class="sidebar-kv-row">
                  <span>Words</span>
                  <span>${entry.wordCount.toLocaleString('en-US')}</span>
                </div>
                <div class="sidebar-kv-row">
                  <span>File</span>
                  <a href="${escapeHtml(rawGithubUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(
                    entry.filename
                  )}</a>
                </div>
                ${
                  entry.sourceUrl
                    ? `<div class="sidebar-kv-row">
                        <span>Origin</span>
                        <a href="${escapeHtml(entry.sourceUrl)}" target="_blank" rel="noopener noreferrer">Open Link &nearr;</a>
                      </div>`
                    : ''
                }
              </div>
            </div>
          </footer>
        </div>
      </div>

      <script type="text/plain" id="raw-markdown-source">${entry.rawMarkdown.replace(/<\/script>/gi, '<\\/script>')}</script>
    </article>

    ${relatedHtml}
  `;

  return renderLayout({
    config,
    pageTitle: entry.title,
    description: entry.excerpt,
    rootPrefix,
    activeNav: 'archive',
    extraStyles: ['styles/article.css'],
    bodyHtml,
    canonicalPath: `entries/${entry.slug}/`,
  });
}
