(function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function copyWithExecCommand(text) {
    const activeElement = document.activeElement;
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.setAttribute('aria-hidden', 'true');
    textarea.tabIndex = -1;
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '0';
    textarea.style.width = '1px';
    textarea.style.height = '1px';
    textarea.style.padding = '0';
    textarea.style.border = '0';
    textarea.style.opacity = '0';
    textarea.style.fontSize = '16px';

    try {
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      textarea.setSelectionRange(0, text.length);
      return document.execCommand('copy');
    } finally {
      textarea.remove();
      if (activeElement && typeof activeElement.focus === 'function') {
        activeElement.focus();
      }
    }
  }

  async function copyTextToClipboard(text) {
    let clipboardError;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return;
      } catch (error) {
        clipboardError = error;
      }
    }

    try {
      if (copyWithExecCommand(text)) return;
    } catch (fallbackError) {
      if (clipboardError) {
        console.error('Clipboard API and fallback copy both failed.', clipboardError, fallbackError);
      }
      throw fallbackError;
    }

    throw clipboardError || new Error('Clipboard copy is unavailable in this browser.');
  }

  function initClipCollection(container) {
    if (!container || container.dataset.collectionInitialized) return;
    container.dataset.collectionInitialized = 'true';

    const pageSize = parseInt(container.dataset.pageSize, 10) || 10;
    const searchInput = container.querySelector('.clip-search-input');
    const filterButtons = Array.from(container.querySelectorAll('.clip-filter-pill'));
    const clearBtn = container.querySelector('.clip-clear-btn');
    const cards = Array.from(container.querySelectorAll('.clip-card'));
    const shareButtons = Array.from(container.querySelectorAll('.clip-share-link'));
    const shareFeedbackEls = Array.from(container.querySelectorAll('.clip-share-feedback'));
    const shareFeedbackTimers = new Map();
    const countBarEl = container.querySelector('.clip-search-count');
    const visibleCountEl = container.querySelector('.clip-visible-count');
    const emptyStateEl = container.querySelector('.clip-empty-state');
    const sentinelEl = container.querySelector('.clip-scroll-sentinel');

    let activeCategory = 'all';
    const clipParam = new URLSearchParams(window.location.search).get('clip');
    const requestedClipTerm = clipParam ? clipParam.trim() : '';
    const sharedCard = requestedClipTerm
      ? cards.find((card) => card.dataset.clipKey === requestedClipTerm)
      : null;
    let activeSharedClipKey = sharedCard ? requestedClipTerm : null;
    let renderedCount = Math.min(pageSize, cards.length);

    if (requestedClipTerm && searchInput) {
      searchInput.value = sharedCard ? sharedCard.dataset.title || '' : requestedClipTerm;
    }

    function isFiltered() {
      const query = searchInput ? searchInput.value.trim() : '';
      return query.length > 0 || activeCategory !== 'all' || Boolean(activeSharedClipKey);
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

        const matchesSearch = activeSharedClipKey
          ? card.dataset.clipKey === activeSharedClipKey
          : !query || title.includes(query) || description.includes(query);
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
      activeSharedClipKey = null;
      filterButtons.forEach((b) => {
        const isAll = (b.dataset.category || 'all') === 'all';
        b.classList.toggle('is-active', isAll);
        b.setAttribute('aria-pressed', isAll ? 'true' : 'false');
      });

      applyFilters();
    }

    function resetShareFeedback(feedback) {
      const timers = shareFeedbackTimers.get(feedback) || [];
      timers.forEach((timer) => window.clearTimeout(timer));
      shareFeedbackTimers.delete(feedback);
      feedback.classList.remove('is-fading');
      feedback.textContent = '';
      feedback.hidden = true;
      delete feedback.dataset.status;
    }

    function clearShareFeedback() {
      shareFeedbackEls.forEach(resetShareFeedback);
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

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        activeSharedClipKey = null;
        applyFilters();
      });
    }
    if (clearBtn) clearBtn.addEventListener('click', clearAllFilters);

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeSharedClipKey = null;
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

    shareButtons.forEach((button) => {
      const feedback = button.parentElement.querySelector('.clip-share-feedback');

      function showFeedback(message, status) {
        feedback.textContent = message;
        feedback.dataset.status = status;
        feedback.hidden = false;
        const fadeTimer = window.setTimeout(() => {
          feedback.classList.add('is-fading');
          const hideTimer = window.setTimeout(
            () => resetShareFeedback(feedback),
            prefersReducedMotion.matches ? 0 : 300
          );
          shareFeedbackTimers.set(feedback, [hideTimer]);
        }, 2000);
        shareFeedbackTimers.set(feedback, [fadeTimer]);
      }

      button.addEventListener('click', async () => {
        clearShareFeedback();
        const card = button.closest('.clip-card');
        if (!card || !card.dataset.clipKey || !feedback) {
          console.error('Cannot copy clip link: the share button is missing its clip or feedback element.');
          return;
        }

        try {
          const shareUrl = new URL(window.location.href);
          shareUrl.pathname = shareUrl.pathname.replace(/\/+$/, '') || '/';
          shareUrl.searchParams.set('clip', card.dataset.clipKey);
          await copyTextToClipboard(shareUrl.href);
          showFeedback('Link copied to clipboard!', 'success');
        } catch (error) {
          console.error('Unable to copy clip share link.', error);
          showFeedback('Could not copy. Try the HTTPS version or check browser clipboard permissions.', 'error');
        }
      });
    });

    if (requestedClipTerm) {
      applyFilters();
      if (sharedCard) {
        requestAnimationFrame(() => {
          sharedCard.scrollIntoView({
            behavior: prefersReducedMotion.matches ? 'auto' : 'smooth',
            block: 'center'
          });
        });
      }
    }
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