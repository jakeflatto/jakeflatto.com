(function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function initClipCollection(container) {
    if (!container || container.dataset.collectionInitialized) return;
    container.dataset.collectionInitialized = 'true';

    const pageSize = parseInt(container.dataset.pageSize, 10) || 10;
    const searchInput = container.querySelector('.clip-search-input');
    const filterButtons = Array.from(container.querySelectorAll('.clip-filter-pill'));
    const clearBtn = container.querySelector('.clip-clear-btn');
    const cards = Array.from(container.querySelectorAll('.clip-card'));
    const countBarEl = container.querySelector('.clip-search-count');
    const visibleCountEl = container.querySelector('.clip-visible-count');
    const emptyStateEl = container.querySelector('.clip-empty-state');
    const sentinelEl = container.querySelector('.clip-scroll-sentinel');

    let activeCategory = 'all';
    let renderedCount = Math.min(pageSize, cards.length);

    function isFiltered() {
      const query = searchInput ? searchInput.value.trim() : '';
      return query.length > 0 || activeCategory !== 'all';
    }

    function pauseHiddenCard(card) {
      const wrapper = card.querySelector('.yt-clip-wrapper');
      if (wrapper && typeof window.teardownYtClip === 'function') {
        window.teardownYtClip(wrapper);
      }
    }

    function revealCard(card, staggerIndex, forceReplay) {
      if (card.hidden || forceReplay) {
        card.hidden = false;

        if (prefersReducedMotion.matches) {
          card.style.animation = 'none';
          card.style.opacity = '1';
          return;
        }

        const delay = Math.min(staggerIndex * 0.12, 1.5);
        card.style.animation = 'none';
        card.style.opacity = '0';
        void card.offsetWidth;
        card.style.opacity = '';
        card.style.animation = `cascadeReveal 0.8s cubic-bezier(0.22, 1, 0.36, 1) ${delay}s forwards`;
      }
    }

    function updateSentinelVisibility() {
      if (!sentinelEl) return;
      sentinelEl.hidden = isFiltered() || renderedCount >= cards.length;
    }

    function loadNextBatch() {
      if (isFiltered() || renderedCount >= cards.length) return;

      const nextLimit = Math.min(renderedCount + pageSize, cards.length);
      let batchIndex = 0;

      for (let i = renderedCount; i < nextLimit; i++) {
        revealCard(cards[i], batchIndex++);
      }

      renderedCount = nextLimit;
      updateSentinelVisibility();
    }

    function applyFilters() {
      const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
      const filtered = isFiltered();
      let visibleCount = 0;

      cards.forEach((card, index) => {
        const title = card.dataset.title || '';
        const description = card.dataset.description || '';
        const category = card.dataset.category || '';

        const matchesSearch = !query || title.includes(query) || description.includes(query);
        const matchesCategory = activeCategory === 'all' || category === activeCategory;

        const shouldShow = filtered
          ? matchesSearch && matchesCategory
          : index < renderedCount;

        if (!shouldShow && !card.hidden) {
          pauseHiddenCard(card);
          card.hidden = true;
        } else if (shouldShow) {
          revealCard(card, visibleCount, true);
          visibleCount++;
        }
      });

      if (countBarEl) countBarEl.hidden = !filtered;
      if (visibleCountEl) visibleCountEl.textContent = visibleCount;
      if (emptyStateEl) emptyStateEl.hidden = visibleCount > 0;

      updateSentinelVisibility();
    }

    function clearAllFilters() {
      if (searchInput) searchInput.value = '';

      activeCategory = 'all';
      filterButtons.forEach((b) => {
        const isAll = (b.dataset.category || 'all') === 'all';
        b.classList.toggle('is-active', isAll);
        b.setAttribute('aria-pressed', isAll ? 'true' : 'false');
      });

      applyFilters();
    }

    if (sentinelEl && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            loadNextBatch();
          }
        },
        { rootMargin: '0px 0px 300px 0px' }
      );
      observer.observe(sentinelEl);
    }

    updateSentinelVisibility();

    if (searchInput) searchInput.addEventListener('input', applyFilters);
    if (clearBtn) clearBtn.addEventListener('click', clearAllFilters);

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const selected = btn.dataset.category || 'all';
        activeCategory = activeCategory === selected && selected !== 'all' ? 'all' : selected;

        filterButtons.forEach((b) => {
          const isMatch = (b.dataset.category || 'all') === activeCategory;
          b.classList.toggle('is-active', isMatch);
          b.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
        });

        applyFilters();
      });
    });
  }

  function initAll() {
    document.querySelectorAll('.clip-collection').forEach(initClipCollection);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();