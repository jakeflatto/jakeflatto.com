(function () {
  if (window.ytFacadeBound) return;
  window.ytFacadeBound = true;

  let activeWrapper = null;
  const isTouchDevice = navigator.maxTouchPoints > 0 || 'ontouchstart' in window;

  if (isTouchDevice) {
    document.querySelectorAll('.yt-clip-wrapper').forEach((wrapper) => {
      if (!wrapper.closest('.clip-card')) return;

      wrapper.classList.add('is-touch-device');
      const facade = wrapper.querySelector('.yt-facade-btn');
      if (facade) {
        facade.setAttribute('aria-label', `Load clip: ${wrapper.dataset.iframeTitle || 'video'}`);
      }
    });
  }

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

  function getFullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }

  function requestFullscreen(element) {
    const request = element.requestFullscreen || element.webkitRequestFullscreen;
    if (typeof request !== 'function') {
      return Promise.reject(new Error('Fullscreen is not supported for this element.'));
    }

    try {
      return Promise.resolve(request.call(element));
    } catch (error) {
      return Promise.reject(error);
    }
  }

  function exitFullscreen() {
    const exit = document.exitFullscreen || document.webkitExitFullscreen || document.webkitCancelFullScreen;
    if (typeof exit !== 'function') {
      return Promise.reject(new Error('Fullscreen exit is not supported in this browser.'));
    }

    try {
      return Promise.resolve(exit.call(document));
    } catch (error) {
      return Promise.reject(error);
    }
  }

  window.teardownYtClip = function (wrapper) {
    if (!wrapper) return;
    const fullscreenElement = getFullscreenElement();
    if (fullscreenElement && (fullscreenElement === wrapper || wrapper.contains(fullscreenElement))) {
      exitFullscreen().catch((error) => {
        console.error('Unable to exit player fullscreen while tearing down the clip.', error);
      });
    }
    wrapper.classList.remove('is-fullscreen');

    if (wrapper.ytCheckInterval) {
      clearInterval(wrapper.ytCheckInterval);
      wrapper.ytCheckInterval = null;
    }
    if (wrapper.ytFullscreenControlTimeout) {
      clearTimeout(wrapper.ytFullscreenControlTimeout);
      wrapper.ytFullscreenControlTimeout = null;
    }
    wrapper.classList.remove('is-controls-visible');
    wrapper.classList.remove('is-video-paused');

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

    const fullscreenButton = wrapper.querySelector('.yt-fullscreen-btn');
    if (fullscreenButton) fullscreenButton.hidden = true;

    const fullscreenStatus = wrapper.querySelector('.yt-fullscreen-status');
    if (fullscreenStatus) {
      fullscreenStatus.textContent = '';
      fullscreenStatus.hidden = true;
    }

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
    const fullscreenButton = wrapper.querySelector('.yt-fullscreen-btn');
    const fullscreenStatus = wrapper.querySelector('.yt-fullscreen-status');
    const unavailableOverlay = wrapper.querySelector('.yt-unavailable-overlay');
    const useWrapperFullscreen =
      !isTouchDevice &&
      window.isSecureContext &&
      typeof (wrapper.requestFullscreen || wrapper.webkitRequestFullscreen) === 'function';

    const startTime = parseFloat(wrapper.dataset.start) || 0;
    const rawEnd = wrapper.dataset.end;
    const endTime = rawEnd !== undefined && rawEnd !== '' ? parseFloat(rawEnd) : NaN;
    const hasEndTime = !isNaN(endTime);

    const iframe = document.createElement('iframe');
    iframe.id = wrapper.dataset.playerId;
    iframe.className = 'yt-clip-frame';
    const embedUrl = new URL(wrapper.dataset.embedSrc, document.baseURI);
    if (useWrapperFullscreen) {
      embedUrl.searchParams.set('fs', '0');
    }
    iframe.src = embedUrl.toString();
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

    function updateFullscreenButton() {
      if (!fullscreenButton) return;
      const isFullscreen = getFullscreenElement() === wrapper;
      wrapper.classList.toggle('is-fullscreen', isFullscreen);
      const label = isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen';
      fullscreenButton.setAttribute('aria-label', label);
      fullscreenButton.title = label;

      if (fullscreenStatus) {
        fullscreenStatus.textContent = '';
        fullscreenStatus.hidden = true;
      }
    }

    function scheduleFullscreenButtonHide() {
      if (wrapper.classList.contains('is-video-paused')) return;

      clearTimeout(wrapper.ytFullscreenControlTimeout);
      wrapper.ytFullscreenControlTimeout = setTimeout(() => {
        wrapper.classList.remove('is-controls-visible');
        wrapper.ytFullscreenControlTimeout = null;
      }, 4000);
    }

    function showFullscreenButton() {
      wrapper.classList.add('is-controls-visible');
      if (wrapper.classList.contains('is-video-paused')) {
        clearTimeout(wrapper.ytFullscreenControlTimeout);
        wrapper.ytFullscreenControlTimeout = null;
        return;
      }

      scheduleFullscreenButtonHide();
    }

    function setFullscreenButtonPaused(paused) {
      if (!useWrapperFullscreen || !fullscreenButton) return;

      wrapper.classList.toggle('is-video-paused', paused);
      if (paused) {
        showFullscreenButton();
      } else {
        scheduleFullscreenButtonHide();
      }
    }

    function showReplayOverlayAfterFullscreenExit() {
      const fullscreenElement = getFullscreenElement();
      if (!fullscreenElement || fullscreenElement === wrapper || !wrapper.contains(fullscreenElement)) {
        setOverlayVisible(true);
        return;
      }

      exitFullscreen().then(
        () => {
          updateFullscreenButton();
          setOverlayVisible(true);
        },
        (error) => {
          console.error('Unable to exit player fullscreen to show the replay overlay.', error);
          setOverlayVisible(true);
        }
      );
    }

    if (fullscreenButton) {
      fullscreenButton.hidden = !useWrapperFullscreen;
    }

    if (fullscreenStatus) {
      fullscreenStatus.textContent = '';
      fullscreenStatus.hidden = true;
    }

    if (useWrapperFullscreen && fullscreenButton && !wrapper.dataset.fullscreenBound) {
      wrapper.dataset.fullscreenBound = 'true';

      fullscreenButton.addEventListener('click', () => {
        const toggle = getFullscreenElement() === wrapper ? exitFullscreen() : requestFullscreen(wrapper);
        toggle.then(updateFullscreenButton, (error) => {
          console.error('Unable to toggle player fullscreen.', error);
          if (fullscreenStatus) {
            fullscreenStatus.textContent = 'Fullscreen is unavailable in this browser.';
            fullscreenStatus.hidden = false;
          }
        });
      });
      wrapper.addEventListener('pointerenter', showFullscreenButton);
      wrapper.addEventListener('pointermove', showFullscreenButton);
      iframe.addEventListener('pointerenter', showFullscreenButton);
      wrapper.addEventListener('pointerleave', scheduleFullscreenButtonHide);
      wrapper.addEventListener('fullscreenchange', updateFullscreenButton);
      wrapper.addEventListener('webkitfullscreenchange', updateFullscreenButton);
      updateFullscreenButton();
    }

    function initPlayer() {
      if (!document.body.contains(iframe)) return;

      const player = new YT.Player(iframe.id, {
        events: {
          onReady(event) {
            event.target.playVideo();
          },
          onError(event) {
            clearInterval(wrapper.ytCheckInterval);
            if (fullscreenButton) fullscreenButton.hidden = true;
            setOverlayVisible(false);
            if (unavailableOverlay) {
              const unavailableText = unavailableOverlay.querySelector('.yt-unavailable-text');
              if (unavailableText) {
                unavailableText.textContent =
                  event.data === 101 || event.data === 150
                    ? 'Embedding is disabled for this video by the uploader.'
                    : `YouTube could not load this video (error ${event.data}).`;
              }
              unavailableOverlay.hidden = false;
            }
            console.error('YouTube player error:', event.data);
          },
          onStateChange(event) {
            if (event.data === YT.PlayerState.PAUSED) {
              setFullscreenButtonPaused(true);
            } else if (event.data === YT.PlayerState.PLAYING) {
              setFullscreenButtonPaused(false);
            }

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
                  showReplayOverlayAfterFullscreenExit();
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