// popup.js – ThumbGrab v1

// ─── Helpers ──────────────────────────────────────────────────────────────────

const $ = (id) => document.getElementById(id);
const msg = (type, payload) =>
  new Promise((resolve) =>
    chrome.runtime.sendMessage({ type, ...payload }, resolve)
  );

function showToast(text, duration = 2400) {
  const t = $('toast');
  t.textContent = text;
  t.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.add('hidden'), duration);
}

function sanitizeFilename(str) {
  return (str || 'thumbnail')
    .replace(/[<>:"/\\|?*]/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 80);
}

// ─── State ────────────────────────────────────────────────────────────────────

let currentVideoId   = null;
let currentTitle     = '';
let availableRes     = [];   // array of resolution objects
let activeRes        = null; // currently previewed resolution

// ─── Init ─────────────────────────────────────────────────────────────────────

(async function init() {
  bindEvents();
  await detectVideo();
})();

// ─── Events ───────────────────────────────────────────────────────────────────

function bindEvents() {
  $('refreshBtn').addEventListener('click', detectVideo);
  $('refreshBtn2').addEventListener('click', detectVideo);
  $('copyUrlBtn').addEventListener('click', copyUrl);
  $('downloadAllBtn').addEventListener('click', downloadAll);
}

// ─── Detect video ─────────────────────────────────────────────────────────────

async function detectVideo() {
  showState('detecting');

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab) throw new Error('no tab');

    // Try content script first for rich info
    const info = await chrome.tabs.sendMessage(tab.id, { type: 'GET_VIDEO_INFO' }).catch(() => null);

    let videoId = info?.videoId;
    let title   = info?.title   || '';
    let channel = info?.channel || '';

    // Fallback: parse URL directly
    if (!videoId) {
      const urlMatch = (tab.url || '').match(/[?&]v=([a-zA-Z0-9_-]{11})/);
      videoId = urlMatch ? urlMatch[1] : null;
    }

    if (!videoId) throw new Error('no video');

    currentVideoId = videoId;
    currentTitle   = title;

    // Update info card
    $('videoTitle').textContent   = title   || 'YouTube Video';
    $('videoChannel').textContent = channel || '';

    showState('video');
    await loadResolutions(videoId);

  } catch {
    showState('noVideo');
  }
}

// ─── Load resolutions ─────────────────────────────────────────────────────────

async function loadResolutions(videoId) {
  $('checkingState').classList.remove('hidden');
  $('resGrid').classList.add('hidden');
  $('downloadAllWrap').classList.add('hidden');
  $('copySection').classList.add('hidden');
  $('resTabs').innerHTML = '';
  $('resGrid').innerHTML = '';
  $('thumbLoading').classList.remove('hidden');
  $('thumbPreview').style.opacity = '0';

  const result = await msg('CHECK_RESOLUTIONS', { videoId });
  $('checkingState').classList.add('hidden');

  if (result.error || !result.resolutions?.length) {
    // Fallback — always show hq at minimum
    availableRes = [
      { key: 'hq', label: 'High Quality', suffix: 'hqdefault', width: 480, height: 360,
        url: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`, available: true },
      { key: 'mq', label: 'Medium Quality', suffix: 'mqdefault', width: 320, height: 180,
        url: `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`, available: true },
      { key: 'default', label: 'Default', suffix: 'default', width: 120, height: 90,
        url: `https://i.ytimg.com/vi/${videoId}/default.jpg`, available: true },
    ];
  } else {
    availableRes = result.resolutions;
  }

  // Also build a maxres URL — always include it and let the image error handle fallback
  const hasMaxres = availableRes.find(r => r.key === 'maxres');
  if (!hasMaxres) {
    availableRes.unshift({
      key: 'maxres', label: 'Max Resolution', suffix: 'maxresdefault',
      width: 1280, height: 720,
      url: `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
      available: true,
    });
  }

  renderResolutions(videoId);
}

// ─── Render resolution tabs + grid ───────────────────────────────────────────

function renderResolutions(videoId) {
  const tabs = $('resTabs');
  const grid = $('resGrid');
  tabs.innerHTML = '';
  grid.innerHTML = '';

  availableRes.forEach((res, i) => {
    // ── Tab pill ──
    const tab = document.createElement('button');
    tab.className = 'res-tab' + (i === 0 ? ' active' : '');
    tab.textContent = res.label;
    tab.dataset.index = i;
    tab.addEventListener('click', () => selectResolution(i));
    tabs.appendChild(tab);

    // ── Grid card ──
    const card = document.createElement('div');
    card.className = 'res-card' + (i === 0 ? ' active' : '');
    card.dataset.index = i;
    card.innerHTML = `
      <div class="res-card-info">
        <span class="res-card-label">${res.label}</span>
        <span class="res-card-dims">${res.width} × ${res.height}</span>
      </div>
      <button class="btn-download-single" data-index="${i}" title="Download ${res.label}">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="7 10 12 15 17 10"/>
          <line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
        Download
      </button>
    `;
    card.addEventListener('click', (e) => {
      if (!e.target.closest('.btn-download-single')) {
        selectResolution(i);
      }
    });
    card.querySelector('.btn-download-single').addEventListener('click', (e) => {
      e.stopPropagation();
      downloadSingle(i);
    });
    grid.appendChild(card);
  });

  $('resGrid').classList.remove('hidden');
  $('downloadAllWrap').classList.remove('hidden');
  $('copySection').classList.remove('hidden');

  // Select first (highest) resolution
  selectResolution(0);
}

// ─── Select resolution (preview + highlight) ─────────────────────────────────

function selectResolution(index) {
  activeRes = availableRes[index];

  // Update tab active state
  document.querySelectorAll('.res-tab').forEach((t, i) => {
    t.classList.toggle('active', i === index);
  });
  // Update card active state
  document.querySelectorAll('.res-card').forEach((c, i) => {
    c.classList.toggle('active', i === index);
  });

  // Update preview badge
  $('previewBadge').textContent = activeRes.label;

  // Update preview image
  const img = $('thumbPreview');
  $('thumbLoading').classList.remove('hidden');
  img.style.opacity = '0';

  img.onload = () => {
    $('thumbLoading').classList.add('hidden');
    img.style.opacity = '1';
  };
  img.onerror = () => {
    // Try hq fallback
    if (activeRes.key !== 'hq') {
      img.src = `https://i.ytimg.com/vi/${currentVideoId}/hqdefault.jpg`;
    }
    $('thumbLoading').classList.add('hidden');
    img.style.opacity = '1';
  };
  img.src = activeRes.url + '?t=' + Date.now();

  // Update copy URL
  $('thumbUrlInput').value = activeRes.url;
}

// ─── Download single ──────────────────────────────────────────────────────────

async function downloadSingle(index) {
  const res = availableRes[index];
  if (!res) return;

  const safeTitle = sanitizeFilename(currentTitle || currentVideoId);
  const filename  = `${safeTitle}_${res.suffix}.jpg`;

  // Visual feedback on button
  const btn = document.querySelector(`.btn-download-single[data-index="${index}"]`);
  if (btn) {
    const orig = btn.innerHTML;
    btn.innerHTML = `<div class="spinner spinner-sm"></div>`;
    btn.disabled = true;

    const result = await msg('DOWNLOAD_THUMBNAIL', { url: res.url, filename });

    btn.innerHTML = orig;
    btn.disabled = false;

    if (result.success) {
      showToast(`✓ Downloaded: ${res.label}`);
    } else {
      showToast('⚠ Download failed — try again', 3500);
    }
  }
}

// ─── Download all ─────────────────────────────────────────────────────────────

async function downloadAll() {
  if (!availableRes.length) return;

  const btn = $('downloadAllBtn');
  btn.disabled = true;
  btn.innerHTML = `<div class="spinner spinner-sm"></div> Downloading…`;

  let count = 0;
  for (const res of availableRes) {
    const safeTitle = sanitizeFilename(currentTitle || currentVideoId);
    const filename  = `${safeTitle}_${res.suffix}.jpg`;
    const result    = await msg('DOWNLOAD_THUMBNAIL', { url: res.url, filename });
    if (result.success) count++;
    // Small delay between downloads to avoid browser throttling
    await new Promise(r => setTimeout(r, 300));
  }

  btn.disabled = false;
  btn.innerHTML = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <polyline points="7 10 12 15 17 10"/>
      <line x1="12" y1="15" x2="12" y2="3"/>
    </svg>
    Download All Resolutions
  `;

  showToast(`✓ Downloaded ${count} of ${availableRes.length} thumbnails`);
}

// ─── Copy URL ─────────────────────────────────────────────────────────────────

function copyUrl() {
  const url = $('thumbUrlInput').value;
  if (!url) return;
  navigator.clipboard.writeText(url).then(() => {
    showToast('URL copied to clipboard ✓');
  });
}

// ─── Show state helpers ───────────────────────────────────────────────────────

function showState(state) {
  $('detectingState').classList.add('hidden');
  $('noVideoState').classList.add('hidden');
  $('videoSection').classList.add('hidden');

  if (state === 'detecting') $('detectingState').classList.remove('hidden');
  if (state === 'noVideo')   $('noVideoState').classList.remove('hidden');
  if (state === 'video')     $('videoSection').classList.remove('hidden');
}
