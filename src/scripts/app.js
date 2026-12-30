(() => {
  const STORAGE_KEY = 'marginalia_saved_entries_v1';
  const THEME_KEY = 'marginalia_theme_v1';
  const rootPrefix = document.documentElement.dataset.root || './';

  /* --------------------------------------------
     Theme Toggle (Light Default / Deep Obsidian Dark)
     -------------------------------------------- */
  const themeToggle = document.getElementById('theme-toggle');
  const themeLabel = document.getElementById('theme-toggle-label');

  function syncThemeUI() {
    const isDark = document.documentElement.dataset.theme === 'dark';
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    }
    if (themeLabel) {
      themeLabel.textContent = isDark ? 'Light' : 'Dark';
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const nextIsDark = document.documentElement.dataset.theme !== 'dark';
      if (nextIsDark) {
        document.documentElement.dataset.theme = 'dark';
      } else {
        delete document.documentElement.dataset.theme;
      }
      try {
        localStorage.setItem(THEME_KEY, nextIsDark ? 'dark' : 'light');
      } catch {
        // Ignore storage errors
      }
      syncThemeUI();
    });
  }

  syncThemeUI();

  /* --------------------------------------------
     Mobile Navigation Drawer Toggle
     -------------------------------------------- */
  const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
  const mobileNavDrawer = document.getElementById('mobile-nav-drawer');

  function setMobileMenuOpen(open) {
    if (!mobileMenuToggle || !mobileNavDrawer) return;
    mobileNavDrawer.hidden = !open;
    mobileMenuToggle.setAttribute('aria-expanded', String(open));
    const label = mobileMenuToggle.querySelector('span');
    if (label) label.textContent = open ? 'Close' : 'Menu';
  }

  if (mobileMenuToggle && mobileNavDrawer) {
    mobileMenuToggle.addEventListener('click', () => {
      setMobileMenuOpen(mobileNavDrawer.hidden);
    });

    mobileNavDrawer.addEventListener('click', (e) => {
      if (e.target.closest('a')) {
        setMobileMenuOpen(false);
      }
    });
  }

  /* --------------------------------------------
     Saved / Bookmark State (localStorage)
     -------------------------------------------- */
  function loadSaved() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
      return new Set();
    }
  }

  function persistSaved(set) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
    } catch {
      // Ignore storage quota / private mode errors
    }
  }

  let savedSlugs = loadSaved();

  function syncBookmarkUI() {
    document.querySelectorAll('[data-bookmark-slug]').forEach((btn) => {
      const slug = btn.dataset.bookmarkSlug;
      const isSaved = savedSlugs.has(slug);
      btn.classList.toggle('is-saved', isSaved);
      btn.setAttribute('aria-pressed', String(isSaved));
      const label = btn.querySelector('[data-bookmark-label]');
      if (label) label.textContent = isSaved ? 'Saved' : 'Save';
    });

    const badge = document.getElementById('saved-count-badge');
    if (badge) badge.textContent = String(savedSlugs.size);
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-bookmark-slug]');
    if (!btn) return;
    e.preventDefault();
    const slug = btn.dataset.bookmarkSlug;
    if (savedSlugs.has(slug)) {
      savedSlugs.delete(slug);
    } else {
      savedSlugs.add(slug);
    }
    persistSaved(savedSlugs);
    syncBookmarkUI();

    if (activeCategory === 'SAVED') {
      applyCategoryFilter('SAVED');
    }
  });

  /* --------------------------------------------
     Archive Category Filtering
     -------------------------------------------- */
  const archiveGrid = document.getElementById('archive-grid');
  const emptyState = document.getElementById('empty-state');
  const emptyTitle = document.getElementById('empty-state-title');
  const emptyCopy = document.getElementById('empty-state-copy');
  let activeCategory = 'ALL';

  function applyCategoryFilter(category) {
    activeCategory = category;
    if (!archiveGrid) return;

    document.querySelectorAll('[data-category-filter]').forEach((pill) => {
      pill.classList.toggle('is-active', pill.dataset.categoryFilter === category);
    });

    let visibleCount = 0;
    archiveGrid.querySelectorAll('.entry-card').forEach((card) => {
      const cardCat = card.dataset.category;
      const cardSlug = card.dataset.slug;
      let match = false;
      if (category === 'ALL') match = true;
      else if (category === 'SAVED') match = savedSlugs.has(cardSlug);
      else match = cardCat === category;

      card.hidden = !match;
      if (match) visibleCount += 1;
    });

    if (emptyState) {
      emptyState.hidden = visibleCount > 0;
      if (visibleCount === 0 && category === 'SAVED') {
        if (emptyTitle) emptyTitle.textContent = 'Your saved shelf is empty';
        if (emptyCopy) {
          emptyCopy.textContent =
            'Click the bookmark icon on any card or article page to pin high-signal reads here for quick revisiting.';
        }
      } else if (visibleCount === 0) {
        if (emptyTitle) emptyTitle.textContent = 'No entries in this category yet';
        if (emptyCopy) emptyCopy.textContent = 'Select another category or reset to browse all entries.';
      }
    }
  }

  document.addEventListener('click', (e) => {
    const filterBtn = e.target.closest('[data-category-filter]');
    if (filterBtn) {
      applyCategoryFilter(filterBtn.dataset.categoryFilter);
      if (window.location.hash === '#saved' && filterBtn.dataset.categoryFilter !== 'SAVED') {
        history.replaceState(null, '', window.location.pathname);
      }
      return;
    }

    const badgeShortcut = e.target.closest('[data-filter-shortcut]');
    if (badgeShortcut && archiveGrid) {
      e.preventDefault();
      applyCategoryFilter(badgeShortcut.dataset.filterShortcut);
      return;
    }

    if (e.target.closest('[data-reset-filter]')) {
      applyCategoryFilter('ALL');
      return;
    }

    const navSaved = e.target.closest('[data-nav-saved]');
    if (navSaved && archiveGrid) {
      e.preventDefault();
      applyCategoryFilter('SAVED');
      document.querySelector('.filter-bar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  if (archiveGrid && window.location.hash === '#saved') {
    applyCategoryFilter('SAVED');
  }

  syncBookmarkUI();

  /* --------------------------------------------
     Instant Full-Text Search Overlay (Ctrl+K / /)
     -------------------------------------------- */
  const overlay = document.getElementById('search-overlay');
  const searchInput = document.getElementById('search-input');
  const searchResults = document.getElementById('search-results');
  const searchStatus = document.getElementById('search-status');

  let searchIndex = null;
  let selectedIndex = -1;
  let currentMatches = [];

  async function ensureSearchIndex() {
    if (searchIndex) return searchIndex;
    try {
      const res = await fetch(`${rootPrefix}search-index.json`);
      if (!res.ok) throw new Error('Index unavailable');
      searchIndex = await res.json();
    } catch {
      searchIndex = [];
    }
    return searchIndex;
  }

  function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function highlightMatch(text, terms) {
    let safe = escapeHtml(text);
    for (const term of terms) {
      if (term.length < 2) continue;
      const rx = new RegExp(`(${escapeRegExp(term)})`, 'gi');
      safe = safe.replace(rx, '<mark>$1</mark>');
    }
    return safe;
  }

  function buildSnippet(item, terms) {
    const body = item.body || item.excerpt || '';
    const lower = body.toLowerCase();
    let idx = -1;
    for (const t of terms) {
      const pos = lower.indexOf(t);
      if (pos !== -1) {
        idx = pos;
        break;
      }
    }
    if (idx === -1) return item.excerpt.slice(0, 150);
    const start = Math.max(0, idx - 45);
    const end = Math.min(body.length, idx + 125);
    const prefix = start > 0 ? '…' : '';
    const suffix = end < body.length ? '…' : '';
    return prefix + body.slice(start, end).trim() + suffix;
  }

  function renderSearchResults(query) {
    if (!searchResults || !searchIndex) return;
    const raw = query.trim().toLowerCase();
    const terms = raw.split(/\s+/).filter(Boolean);

    if (!terms.length) {
      currentMatches = searchIndex.slice(0, 8);
      if (searchStatus) {
        searchStatus.textContent = `${searchIndex.length} entries indexed`;
      }
    } else {
      currentMatches = searchIndex
        .map((item) => {
          const titleL = item.title.toLowerCase();
          const excerptL = item.excerpt.toLowerCase();
          const tagsL = (item.tags || []).join(' ').toLowerCase();
          const sourceL = (item.source || '').toLowerCase();
          const catL = (item.category || '').toLowerCase();
          const bodyL = (item.body || '').toLowerCase();

          let score = 0;
          for (const t of terms) {
            let termHit = false;
            if (titleL.includes(t)) {
              score += 12;
              termHit = true;
            }
            if (tagsL.includes(t) || catL.includes(t)) {
              score += 8;
              termHit = true;
            }
            if (sourceL.includes(t)) {
              score += 6;
              termHit = true;
            }
            if (excerptL.includes(t)) {
              score += 4;
              termHit = true;
            }
            if (bodyL.includes(t)) {
              score += 2;
              termHit = true;
            }
            if (!termHit) return null;
          }
          return { item, score };
        })
        .filter(Boolean)
        .sort((a, b) => b.score - a.score)
        .map((entry) => entry.item);

      if (searchStatus) {
        searchStatus.textContent = `${currentMatches.length} ${
          currentMatches.length === 1 ? 'result' : 'results'
        } for "${query.trim()}"`;
      }
    }

    selectedIndex = currentMatches.length ? 0 : -1;

    if (!currentMatches.length) {
      searchResults.innerHTML = `<div class="search-empty">No entries matched "<strong>${escapeHtml(
        query.trim()
      )}</strong>". Try a keyword, tag, or source.</div>`;
      return;
    }

    searchResults.innerHTML = currentMatches
      .map((item, idx) => {
        const snippet = terms.length ? buildSnippet(item, terms) : item.excerpt;
        const href = `${rootPrefix}entries/${item.slug}/`;
        return `
          <a
            href="${href}"
            class="search-result-item ${idx === 0 ? 'is-selected' : ''}"
            role="option"
            data-result-index="${idx}"
          >
            <div class="search-result-head">
              <span class="search-result-title">${highlightMatch(item.title, terms)}</span>
              <span class="entry-badge">${escapeHtml(item.category)}</span>
            </div>
            <p class="search-result-snippet">${highlightMatch(snippet, terms)}</p>
          </a>
        `;
      })
      .join('');
  }

  async function openSearch(initialQuery = '') {
    if (!overlay || !searchInput) return;
    setMobileMenuOpen(false);
    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
    await ensureSearchIndex();
    searchInput.value = initialQuery;
    renderSearchResults(initialQuery);
    searchInput.focus();
    searchInput.setSelectionRange(searchInput.value.length, searchInput.value.length);
  }

  function closeSearch() {
    if (!overlay) return;
    overlay.hidden = true;
    document.body.style.overflow = '';
  }

  function updateSelection(nextIdx) {
    const items = searchResults?.querySelectorAll('.search-result-item');
    if (!items || !items.length) return;
    selectedIndex = (nextIdx + items.length) % items.length;
    items.forEach((el, i) => el.classList.toggle('is-selected', i === selectedIndex));
    items[selectedIndex].scrollIntoView({ block: 'nearest' });
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-open-search]')) {
      e.preventDefault();
      openSearch();
      return;
    }
    if (e.target.closest('[data-close-search]') || e.target === overlay) {
      closeSearch();
      return;
    }
    const tagBtn = e.target.closest('[data-search-tag]');
    if (tagBtn) {
      openSearch(tagBtn.dataset.searchTag);
    }
  });

  if (searchInput) {
    searchInput.addEventListener('input', () => renderSearchResults(searchInput.value));
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        updateSelection(selectedIndex + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        updateSelection(selectedIndex - 1);
      } else if (e.key === 'Enter' && selectedIndex >= 0 && currentMatches[selectedIndex]) {
        e.preventDefault();
        window.location.href = `${rootPrefix}entries/${currentMatches[selectedIndex].slug}/`;
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    const isTyping =
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLTextAreaElement ||
      e.target?.isContentEditable;

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (overlay && !overlay.hidden) closeSearch();
      else openSearch();
      return;
    }

    if (e.key === '/' && !isTyping && overlay?.hidden) {
      e.preventDefault();
      openSearch();
      return;
    }

    if (e.key === 'Escape') {
      if (overlay && !overlay.hidden) closeSearch();
      if (mobileNavDrawer && !mobileNavDrawer.hidden) setMobileMenuOpen(false);
    }
  });

  /* --------------------------------------------
     Article Reader Enhancements (Progress, TOC, Copy MD)
     -------------------------------------------- */
  const progressBar = document.getElementById('reading-progress');
  const articleProse = document.getElementById('article-prose');

  if (progressBar && articleProse) {
    const updateProgress = () => {
      const rect = articleProse.getBoundingClientRect();
      const total = articleProse.offsetHeight - window.innerHeight * 0.65;
      if (total <= 0) {
        progressBar.style.width = '100%';
        return;
      }
      const scrolled = Math.min(Math.max(-rect.top + 80, 0), total);
      progressBar.style.width = `${(scrolled / total) * 100}%`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  const tocLinks = document.querySelectorAll('#article-toc a');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const headings = [...tocLinks]
      .map((a) => document.getElementById(a.getAttribute('href').slice(1)))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            tocLinks.forEach((a) =>
              a.classList.toggle('is-active', a.getAttribute('href') === `#${entry.target.id}`)
            );
          }
        }
      },
      { rootMargin: '-10% 0px -75% 0px' }
    );
    headings.forEach((h) => observer.observe(h));
  }

  const copyBtn = document.getElementById('copy-markdown-btn');
  const rawMd = document.getElementById('raw-markdown-source');
  if (copyBtn && rawMd) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(rawMd.textContent || '');
        const span = copyBtn.querySelector('span');
        if (span) {
          const prev = span.textContent;
          span.textContent = 'Copied';
          setTimeout(() => {
            span.textContent = prev;
          }, 1600);
        }
      } catch {
        // Clipboard unavailable
      }
    });
  }
})();
