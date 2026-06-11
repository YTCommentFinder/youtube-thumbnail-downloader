// Content script – ThumbGrab
// Injects "Download Thumbnail" button into YouTube video pages
// and responds to video ID requests from popup

(function () {

  // ── Message listener ──────────────────────────────────────────────
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.type === 'GET_VIDEO_INFO') {
      const url = window.location.href;
      const match = url.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
      const videoId = match ? match[1] : null;

      // Try to grab title from page
      const titleEl =
        document.querySelector('h1.ytd-watch-metadata yt-formatted-string') ||
        document.querySelector('h1.title yt-formatted-string') ||
        document.querySelector('#title h1') ||
        document.querySelector('h1.ytd-video-primary-info-renderer');
      const title = titleEl ? titleEl.textContent.trim() : '';

      // Channel name
      const channelEl =
        document.querySelector('#channel-name a') ||
        document.querySelector('ytd-channel-name a') ||
        document.querySelector('#owner #channel-name a');
      const channel = channelEl ? channelEl.textContent.trim() : '';

      sendResponse({ videoId, title, channel, url });
      return true;
    }
  });

  // ── Button injection ──────────────────────────────────────────────
  let injected = false;

  function findActionsBar() {
    const selectors = [
      'segmented-like-dislike-button-view-model',
      '#actions-inner',
      '#menu-container #top-level-buttons-computed',
      '#top-level-buttons-computed',
      '#actions',
    ];
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el) return el;
    }
    return null;
  }

  function injectButton() {
    if (document.getElementById('thumbgrab-btn-wrapper')) return;
    if (!window.location.pathname.startsWith('/watch')) return;

    const target = findActionsBar();
    if (!target) return;

    const wrapper = document.createElement('div');
    wrapper.id = 'thumbgrab-btn-wrapper';
    wrapper.style.cssText = `
      display: inline-flex;
      align-items: center;
      margin-left: 8px;
      vertical-align: middle;
    `;

    const btn = document.createElement('button');
    btn.id = 'thumbgrab-btn';
    btn.title = 'ThumbGrab – Download Thumbnail';
    btn.innerHTML = `
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
           stroke="currentColor" stroke-width="2.5" stroke-linecap="round"
           stroke-linejoin="round" style="margin-right:6px;flex-shrink:0;">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
        <circle cx="8.5" cy="8.5" r="1.5"/>
        <polyline points="21 15 16 10 5 21"/>
      </svg>
      <span>Download Thumbnail</span>
    `;
    btn.style.cssText = `
      display: inline-flex;
      align-items: center;
      padding: 0 16px;
      height: 36px;
      border-radius: 18px;
      border: none;
      background: linear-gradient(135deg, #f59e0b 0%, #ef4444 100%);
      color: #fff;
      font-family: 'Roboto', Arial, sans-serif;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: opacity 0.15s, transform 0.15s, box-shadow 0.15s;
      box-shadow: 0 2px 10px rgba(245,158,11,0.4);
      white-space: nowrap;
      position: relative;
      z-index: 100;
    `;

    btn.addEventListener('mouseenter', () => {
      btn.style.opacity = '0.88';
      btn.style.transform = 'scale(1.04)';
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.opacity = '1';
      btn.style.transform = 'scale(1)';
    });
    btn.addEventListener('mousedown', () => { btn.style.transform = 'scale(0.97)'; });
    btn.addEventListener('mouseup',   () => { btn.style.transform = 'scale(1.04)'; });

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      chrome.runtime.sendMessage({ type: 'OPEN_POPUP' }, (response) => {
        if (chrome.runtime.lastError || !response?.success) {
          showTooltip('Click the ThumbGrab icon in your toolbar ↗');
        }
      });
    });

    wrapper.appendChild(btn);
    target.insertAdjacentElement('afterend', wrapper);
    injected = true;
  }

  function showTooltip(text) {
    const tip = document.createElement('div');
    tip.textContent = text;
    tip.style.cssText = `
      position: fixed; bottom: 24px; right: 24px;
      background: #111; color: #fff;
      font-size: 13px; padding: 8px 16px;
      border-radius: 8px; z-index: 99999;
      box-shadow: 0 4px 16px rgba(0,0,0,0.4);
      pointer-events: none;
    `;
    document.body.appendChild(tip);
    setTimeout(() => tip.remove(), 3000);
  }

  function tryInject() {
    injected = false;
    const existing = document.getElementById('thumbgrab-btn-wrapper');
    if (existing) existing.remove();

    let attempts = 0;
    const iv = setInterval(() => {
      injectButton();
      attempts++;
      if (injected || attempts > 30) clearInterval(iv);
    }, 400);
  }

  window.addEventListener('yt-navigate-finish', () => setTimeout(tryInject, 500));

  const observer = new MutationObserver(() => {
    if (!document.getElementById('thumbgrab-btn-wrapper') &&
        window.location.pathname.startsWith('/watch')) {
      injectButton();
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });

  tryInject();

})();
