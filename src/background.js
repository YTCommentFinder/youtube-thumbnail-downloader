// Background service worker – ThumbGrab v1

chrome.runtime.onInstalled.addListener(() => {
  console.log('ThumbGrab v1 installed');
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {

  // Open popup from page button click
  if (request.type === 'OPEN_POPUP') {
    if (chrome.action && chrome.action.openPopup) {
      chrome.action.openPopup()
        .then(() => sendResponse({ success: true }))
        .catch(() => sendResponse({ success: false }));
    } else {
      sendResponse({ success: false });
    }
    return true;
  }

  // Download a thumbnail via chrome.downloads API
  if (request.type === 'DOWNLOAD_THUMBNAIL') {
    const { url, filename } = request;
    chrome.downloads.download(
      { url, filename, saveAs: false },
      (downloadId) => {
        if (chrome.runtime.lastError) {
          sendResponse({ success: false, error: chrome.runtime.lastError.message });
        } else {
          sendResponse({ success: true, downloadId });
        }
      }
    );
    return true;
  }

  // Check which thumbnail resolutions actually exist for a video
  if (request.type === 'CHECK_RESOLUTIONS') {
    const { videoId } = request;
    checkResolutions(videoId).then(sendResponse).catch((err) => {
      sendResponse({ error: err.message });
    });
    return true;
  }
});

// ─── Resolution checker ───────────────────────────────────────────────────────
// YouTube thumbnail URL patterns — check which ones actually return an image

const RESOLUTIONS = [
  { key: 'maxres',   label: 'Max Resolution', suffix: 'maxresdefault', width: 1280, height: 720  },
  { key: 'hq',       label: 'High Quality',   suffix: 'hqdefault',    width: 480,  height: 360  },
  { key: 'mq',       label: 'Medium Quality', suffix: 'mqdefault',    width: 320,  height: 180  },
  { key: 'sd',       label: 'Standard',       suffix: 'sddefault',    width: 640,  height: 480  },
  { key: 'default',  label: 'Default',        suffix: 'default',      width: 120,  height: 90   },
  { key: '0',        label: 'Frame 0',        suffix: '0',            width: 480,  height: 360  },
  { key: '1',        label: 'Frame 1',        suffix: '1',            width: 120,  height: 90   },
  { key: '2',        label: 'Frame 2',        suffix: '2',            width: 120,  height: 90   },
  { key: '3',        label: 'Frame 3',        suffix: '3',            width: 120,  height: 90   },
];

async function checkResolutions(videoId) {
  const results = [];

  await Promise.all(
    RESOLUTIONS.map(async (res) => {
      const url = `https://i.ytimg.com/vi/${videoId}/${res.suffix}.jpg`;
      try {
        const r = await fetch(url, { method: 'HEAD' });
        // YouTube returns a 120x90 placeholder for missing resolutions
        // Check Content-Length or just mark as available if status is 200
        const contentLength = parseInt(r.headers.get('content-length') || '0', 10);
        // A real thumbnail is >2KB; the placeholder "no thumbnail" image is ~1.3KB
        const available = r.ok && contentLength > 2000;
        if (available) {
          results.push({ ...res, url, available: true });
        }
      } catch {
        // Network error — skip
      }
    })
  );

  // Sort by width descending (highest res first)
  results.sort((a, b) => b.width - a.width);
  return { resolutions: results };
}
