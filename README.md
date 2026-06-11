<div align="center">

<img src="icons/icon128.png" alt="ThumbGrab Logo" width="80" />

# ThumbGrab – YouTube Thumbnail Downloader

**Download any YouTube video thumbnail in every available resolution — Max HD, HQ, SD, and more. One click, no fuss.**

[![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-4285F4?logo=googlechrome&logoColor=white)](https://github.com)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-green)](https://developer.chrome.com/docs/extensions/mv3/intro/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

🌐 **Developed by:** [theytcommentfinder.com](https://theytcommentfinder.com)
🖼 **Use this tool online (no install needed):** [YouTube Thumbnail Downloader](https://theytcommentfinder.com/yt-thumbnail-downloader)

</div>

---

## 📖 Table of Contents

- [Features](#-features)
- [Available Resolutions](#-available-resolutions)
- [Installation](#-installation)
- [How to Use](#-how-to-use)
- [FAQ](#-faq)
- [Privacy & Security](#-privacy--security)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

- 🖼 **Download button injected into YouTube** — a "Download Thumbnail" button appears next to Like/Dislike on every video page
- 📺 **Auto video detection** — popup opens with the current video's thumbnails already loaded, no URL needed
- 🔍 **All resolutions detected automatically** — checks which resolutions actually exist for the video (Max 1280×720, HQ 480×360, SD 640×480, and more)
- 👁 **Live preview** — see a full-width preview of the thumbnail before downloading
- ⚡ **Resolution tabs** — quickly switch between resolutions and preview each one
- ⬇️ **One-click download** — each resolution has its own Download button
- 📦 **Download All** — grab every available resolution in one click
- 🔗 **Copy URL** — copy the direct thumbnail URL to clipboard
- 🔒 **No API key needed** — works entirely with public YouTube thumbnail URLs

---

## 📐 Available Resolutions

| Resolution | Label | Dimensions | Notes |
|---|---|---|---|
| `maxresdefault.jpg` | Max Resolution | 1280 × 720 | Highest quality — not available on all videos |
| `sddefault.jpg` | Standard | 640 × 480 | 4:3 aspect ratio |
| `hqdefault.jpg` | High Quality | 480 × 360 | Always available |
| `mqdefault.jpg` | Medium Quality | 320 × 180 | Widescreen |
| `default.jpg` | Default | 120 × 90 | Smallest, always available |
| `0.jpg` | Frame 0 | 480 × 360 | Video frame thumbnail |
| `1.jpg` / `2.jpg` / `3.jpg` | Frames 1–3 | 120 × 90 | Secondary frame captures |

ThumbGrab automatically checks which resolutions exist for each video and only shows the ones that are actually available.

---

## 🚀 Installation

### Option A — Chrome Web Store *(coming soon)*

### Option B — Load Unpacked (Developer Mode)

1. **Download** this repository:
   - Click the green **Code** button → **Download ZIP**, unzip it
   - *Or* clone: `git clone https://github.com/YOUR_USERNAME/yt-thumbnail-downloader.git`

2. Open **Google Chrome** → go to:
   ```
   chrome://extensions
   ```

3. Enable **Developer mode** (toggle top-right)

4. Click **"Load unpacked"**

5. Select the `yt-thumbnail-downloader` folder (containing `manifest.json`)

6. The ThumbGrab icon appears in your toolbar — pin it for easy access

> **No API key required!** ThumbGrab uses YouTube's public thumbnail CDN directly — no Google Cloud setup needed.

---

## 📋 How to Use

### Method 1 — From the YouTube Video Page (Recommended)

1. Open any YouTube video in Chrome
2. Look for the amber **"🖼 Download Thumbnail"** button next to the Like/Dislike buttons
3. Click it — the ThumbGrab popup opens with the video's thumbnails loaded
4. Browse the available resolutions using the tabs
5. Click **"Download"** next to any resolution — or **"Download All Resolutions"** to grab everything at once
6. Files save to your default downloads folder

### Method 2 — From the Extension Popup

1. Navigate to a YouTube video
2. Click the **ThumbGrab icon** in your Chrome toolbar
3. The popup auto-detects the current video and loads all thumbnails
4. Select a resolution and click Download

### Copy the Thumbnail URL

Instead of downloading, you can copy the direct image URL using the **URL field** at the bottom of the popup — useful for embedding or sharing.

---

## ❓ FAQ

**Q: Why isn't Max Resolution (1280×720) available for some videos?**
A: YouTube only generates Max Resolution thumbnails for videos that were uploaded in HD (720p or higher). For older or low-quality videos, the highest available resolution may be HQ (480×360) or SD (640×480). ThumbGrab automatically detects and shows only the resolutions that exist.

**Q: The "Download Thumbnail" button doesn't appear on the page?**
A: Make sure you're on a `youtube.com/watch?v=...` page. Try refreshing — YouTube sometimes re-renders its layout. Also confirm the extension is enabled in `chrome://extensions`.

**Q: Where do downloaded files go?**
A: Files save to your browser's default downloads folder (usually `~/Downloads`). You can change this in Chrome Settings → Downloads.

**Q: What are the filename formats?**
A: Files are named `VideoTitle_resolution.jpg` — for example: `My_Video_Title_maxresdefault.jpg`. The title is sanitized to remove special characters.

**Q: Can I download thumbnails for private or age-restricted videos?**
A: No — thumbnail CDN URLs are only accessible for public videos. Private videos don't expose their thumbnails publicly.

**Q: Is there a limit on how many thumbnails I can download?**
A: No limit — ThumbGrab uses YouTube's public CDN directly, not the API, so there's no quota or rate limit.

**Q: Does this work on YouTube Shorts?**
A: Yes — Shorts use the same thumbnail CDN as regular videos.

---

## 🔒 Privacy & Security

- **No API key required** — ThumbGrab fetches thumbnails directly from `i.ytimg.com` (YouTube's public image CDN)
- **No data collected** — ThumbGrab has no backend server and sends nothing to any third party
- **Minimal permissions** — only `activeTab`, `tabs`, `storage`, and `downloads` are requested
- **No account access** — ThumbGrab never requests YouTube login or access to your account

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit: `git commit -m 'Add my feature'`
4. Push: `git push origin feature/my-feature`
5. Open a Pull Request

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

<div align="center">

Made with ❤️ by [theytcommentfinder.com](https://theytcommentfinder.com)

🖼 **Prefer no install?** Use the tool directly at [theytcommentfinder.com/yt-thumbnail-downloader](https://theytcommentfinder.com/yt-thumbnail-downloader)

</div>
