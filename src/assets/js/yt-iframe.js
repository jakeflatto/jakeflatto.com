(function () {
  if (window.ytFacadeBound) return;
  window.ytFacadeBound = true;

  let activeWrapper = null;
  const isTouchDevice = navigator.maxTouchPoints > 0 || 'ontouchstart' in window;

  function loadYtApi(callback) {
    if (window.YT && window.YT.Player) {
      if (callback) callback();
      return;
    }

    if (callback) {
      window.ytReadyQueue = window.ytReadyQueue || [];
      window.ytReadyQueue.push(callback);
    }

    if (!window.ytApiLoading) {
      window.ytApiLoading = true;
      const tag = document.createElement('script');
      tag.src = ['https://www', 'youtube', 'com/iframe_api'].join('.');
      document.head.appendChild(tag);

      window.onYouTubeIframeAPIReady = function () {
        const queue = window.ytReadyQueue || [];
        window.ytReadyQueue = [];
        queue.forEach((fn) => fn());
      };
    }
  }

  window.teardownYtClip = function (wrapper) {
    if (!wrapper) return;
    if (wrapper.ytCheckInterval) {
      clearInterval(wrapper.ytCheckInterval);
      wrapper.ytCheckInterval = null;
    }

    const existingIframe = wrapper.querySelector('iframe.yt-clip-frame');
    if (existingIframe) {
      if (existingIframe.ytPlayer && typeof existingIframe.ytPlayer.destroy === 'function') {
        try {
          existingIframe.ytPlayer.destroy();
        } catch (e) {}
      }
      existingIframe.remove();
    }

    const overlay = wrapper.querySelector('.yt-replay-overlay');
    if (overlay) overlay.hidden = true;

    const facade = wrapper.querySelector('.yt-facade-btn');
    if (facade) facade.hidden = false;

    if (activeWrapper === wrapper) activeWrapper = null;
  };

  function activateWrapper(wrapper) {
    if (!wrapper || wrapper.querySelector('iframe.yt-clip-frame')) return;

    if (activeWrapper && activeWrapper !== wrapper) {
      window.teardownYtClip(activeWrapper);
    }
    activeWrapper = wrapper;

    const facade = wrapper.querySelector('.yt-facade-btn');
    const overlay = wrapper.querySelector('.yt-replay-overlay');
    const replayBtn = wrapper.querySelector('.yt-replay-badge');
    const unavailableOverlay = wrapper.querySelector('.yt-unavailable-overlay');

    const startTime = parseFloat(wrapper.dataset.start) || 0;
    const rawEnd = wrapper.dataset.end;
    const endTime = rawEnd !== undefined && rawEnd !== '' ? parseFloat(rawEnd) : NaN;
    const hasEndTime = !isNaN(endTime);

    const iframe = document.createElement('iframe');
    iframe.id = wrapper.dataset.playerId;
    iframe.className = 'yt-clip-frame';
    iframe.src = wrapper.dataset.embedSrc;
    iframe.title = wrapper.dataset.iframeTitle || 'YouTube video player';
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.allowFullscreen = true;

    if (facade) facade.hidden = true;
    wrapper.insertBefore(iframe, wrapper.firstChild);

    let clipEnded = false;
    let manualScrubbed = false;
    let lastTime = null;

    function setOverlayVisible(visible) {
      if (!overlay) return;
      overlay.hidden = !visible;
      if (visible && document.activeElement === iframe) {
        iframe.blur();
        window.focus();
      }
    }

    function initPlayer() {
      if (!document.body.contains(iframe)) return;

      const player = new YT.Player(iframe.id, {
        events: {
          onReady(event) {
            if (isTouchDevice) {
              event.target.mute();
            }
            event.target.playVideo();
          },
          onError() {
            clearInterval(wrapper.ytCheckInterval);
            setOverlayVisible(false);
            if (unavailableOverlay) unavailableOverlay.hidden = false;
          },
          onStateChange(event) {
            if (!hasEndTime) return;

            if (manualScrubbed) {
              setOverlayVisible(false);
              clearInterval(wrapper.ytCheckInterval);
              return;
            }

            const currentTime = event.target.getCurrentTime();

            if (
              lastTime !== null &&
              (event.data === YT.PlayerState.BUFFERING || event.data === YT.PlayerState.PLAYING) &&
              Math.abs(currentTime - lastTime) > 1.5
            ) {
              manualScrubbed = true;
              clipEnded = false;
              setOverlayVisible(false);
              clearInterval(wrapper.ytCheckInterval);
              return;
            }

            if (
              clipEnded &&
              (event.data === YT.PlayerState.BUFFERING || event.data === YT.PlayerState.PLAYING)
            ) {
              clipEnded = false;
              lastTime = startTime;
              setOverlayVisible(false);
              event.target.seekTo(startTime, true);
              return;
            }

            if (event.data === YT.PlayerState.PLAYING) {
              setOverlayVisible(false);
              if (lastTime === null) lastTime = currentTime;

              clearInterval(wrapper.ytCheckInterval);
              wrapper.ytCheckInterval = setInterval(() => {
                const now = event.target.getCurrentTime();

                if (lastTime !== null && Math.abs(now - lastTime) > 1.5) {
                  manualScrubbed = true;
                  clipEnded = false;
                  setOverlayVisible(false);
                  clearInterval(wrapper.ytCheckInterval);
                  return;
                }

                lastTime = now;

                if (now >= endTime) {
                  clearInterval(wrapper.ytCheckInterval);
                  clipEnded = true;
                  lastTime = endTime;
                  event.target.pauseVideo();
                  setOverlayVisible(true);
                }
              }, 200);
            } else {
              clearInterval(wrapper.ytCheckInterval);
            }
          }
        }
      });

      iframe.ytPlayer = player;

      if (hasEndTime && !wrapper.dataset.controlsBound) {
        wrapper.dataset.controlsBound = 'true';

        window.addEventListener('blur', () => {
          setTimeout(() => {
            if (document.activeElement === iframe && overlay && !overlay.hidden) {
              manualScrubbed = true;
              clipEnded = false;
              clearInterval(wrapper.ytCheckInterval);
              setOverlayVisible(false);
            }
          }, 0);
        });

        if (replayBtn) {
          replayBtn.addEventListener('click', () => {
            clipEnded = false;
            lastTime = startTime;
            setOverlayVisible(false);
            player.seekTo(startTime, true);
            player.playVideo();
          });
        }
      }
    }

    iframe.addEventListener(
      'load',
      () => {
        loadYtApi(initPlayer);
      },
      { once: true }
    );
  }

  document.addEventListener('click', (e) => {
    const facadeBtn = e.target.closest('.yt-facade-btn');
    if (!facadeBtn) return;
    activateWrapper(facadeBtn.closest('.yt-clip-wrapper'));
  });

  loadYtApi();
})();