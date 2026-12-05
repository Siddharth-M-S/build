<div align="center">

# 🎬 CaptionCove — Free Subtitle Downloader for Movies, TV Series & Anime

**Search, preview, and download subtitles (SRT / VTT) in any language — and grab a whole season as one ZIP. No ads, no account, no API key.**

[![Live Demo](https://img.shields.io/badge/demo-live-2ea44f?style=for-the-badge)](https://siddharth-m-s.github.io/build/captioncove/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue?style=for-the-badge)](LICENSE)
[![Made with JavaScript](https://img.shields.io/badge/vanilla-JavaScript-f7df1e?style=for-the-badge&logo=javascript&logoColor=black)](dist/app.js)
[![No build step](https://img.shields.io/badge/build-none%20needed-orange?style=for-the-badge)](#-run-locally)
[![GitHub stars](https://img.shields.io/github/stars/Siddharth-M-S/build?style=for-the-badge)](https://github.com/Siddharth-M-S/build/stargazers)

[**🚀 Try it live**](https://siddharth-m-s.github.io/build/captioncove/) · [Features](#-features) · [Why CaptionCove?](#-why-captioncove) · [Run locally](#-run-locally) · [FAQ](#-faq)

</div>

<!-- Add a screenshot or GIF here: docs/screenshot.png -->
<!-- ![CaptionCove screenshot](docs/screenshot.png) -->

---

## ✨ Features

- 🔎 **One search for everything** — movies, TV shows, and anime in a single subtitle finder
- 🎌 **Dedicated Anime section** — recognises Japanese animation so anime subtitles aren't buried under live-action results
- 📺 **Season & episode browser** — pick a season and episode from real episode listings (Cinemeta + TVmaze), or type the number manually
- 📦 **Full-season ZIP download** — one subtitle per episode in your language, packed into a ZIP in your browser, with a `Missing episodes.txt` report
- 👀 **Preview before you download** — read the first lines of SRT / WebVTT files to check sync and quality
- 🌍 **Every available language** — filter by language with file counts (English, Spanish, Hindi, Tamil, Arabic, Japanese, and more)
- 🔗 **Shareable links** — `#movies`, `#series`, `#anime` routes you can bookmark and share
- 🔒 **Private by design** — no backend, no login, no cookies, no tracking
- ⚡ **Zero dependencies to install** — plain HTML, CSS & JavaScript; host it anywhere for free

## 🆚 Why CaptionCove?

Most subtitle sites are full of pop-ups, fake download buttons, captchas, and sign-up walls. Most open-source subtitle tools are command-line only. CaptionCove fills the gap: a clean, open-source **web app** that anyone can use in a browser.

| | **CaptionCove** | Typical subtitle websites | CLI tools (e.g. Subliminal) | Media-server add-ons (e.g. Bazarr) |
|---|:---:|:---:|:---:|:---:|
| Works in any browser, no install | ✅ | ✅ | ❌ | ❌ |
| No ads / pop-ups / fake buttons | ✅ | ❌ | ✅ | ✅ |
| No account or API key | ✅ | ⚠️ often required | ⚠️ often required | ⚠️ setup required |
| Whole-season ZIP in one click | ✅ | ❌ | ⚠️ scripts | ✅ |
| Dedicated anime browsing | ✅ | ⚠️ rare | ❌ | ❌ |
| Subtitle preview before download | ✅ | ⚠️ rare | ❌ | ❌ |
| Free & open source (MIT) | ✅ | ❌ | ✅ | ✅ |
| Self-host on static hosting for free | ✅ | ❌ | — | ❌ (needs server) |

## 🚀 Quick start

**Use it online:** 👉 https://siddharth-m-s.github.io/build/captioncove/

1. Search a movie, series, or anime title (or open **Movies / TV series / Anime**).
2. Open a title. For a series, choose the season and episode.
3. Pick a language, preview if you like, then click **Download**.
4. For a full season: **View season subtitles → choose language → Download season ZIP**.
5. Load the `.srt` file in VLC, MPV, MX Player, Plex, Jellyfin, Kodi, or any player's subtitle menu.

## 💻 Run locally

```sh
git clone https://github.com/Siddharth-M-S/build.git
cd build/captioncovo
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000. No `npm install`, no build step.

### Self-host

Upload the contents of `dist/` to any static host — GitHub Pages, Netlify, Vercel, Cloudflare Pages, or your own server.

## 🧩 How it works

```
Browser ──► Stremio Cinemeta  (title search & metadata)
        ──► TVmaze            (episode listings for series)
        ──► OpenSubtitles via Stremio addon (subtitle availability & files)
        ──► fflate            (builds season ZIP files locally)
```

Everything runs client-side in your browser. CaptionCove has no server of its own.

## 🌐 Providers and coverage

- **Title search & metadata:** Stremio Cinemeta
- **Episode listings:** Cinemeta + TVmaze (used whenever a series has an IMDb ID)
- **Subtitles:** Stremio's OpenSubtitles addon — every language returned by the provider is shown
- **Posters & backdrops:** Metahub or the catalog response; selected artwork is bundled in `dist/art/` for reliable display
- **Anime detection:** featured anime plus catalog entries identified as Japanese animation

Live results depend on provider availability, coverage, and browser access. Subtitle files are fetched on demand. Alternate titles can help when a title doesn't appear.

## 📁 Project structure

```
captioncovo/
├── dist/
│   ├── index.html        # App shell
│   ├── app.js            # Search, episodes, subtitles, preview, ZIP
│   ├── style.css         # Styles
│   ├── art/              # Bundled posters & category art
│   └── vendor/fflate-0.8.2.js   # ZIP library (MIT)
├── LICENSE
└── README.md
```

## 🗺️ Roadmap

- [ ] Drag-and-drop a video file to auto-detect the title and episode
- [ ] Hash-based matching for perfectly synced subtitles
- [ ] Remember preferred language
- [ ] More subtitle sources (e.g. anime-focused providers)
- [ ] Subtitle timing shift / sync tool
- [ ] PWA / installable app and dark-light theme toggle
- [ ] UI translations (Hindi, Tamil, Spanish, …)

Have an idea? [Open a feature request](https://github.com/Siddharth-M-S/build/issues/new/choose).

## ❓ FAQ

**Is CaptionCove free?** Yes. It's free and open source under the MIT license.

**Do I need an account or API key?** No.

**Which formats are supported?** Files come from the provider as delivered, usually `.srt`. In-app preview supports SRT and WebVTT.

**Why can't I find a subtitle?** Coverage depends on the subtitle provider. Try an alternate or original title (for anime, try the Japanese/romaji name) or use the "Search this title on OpenSubtitles" link.

**Does it download movies or videos?** No. CaptionCove only finds subtitle/caption files.

## 🤝 Contributing

Contributions are welcome — bug reports, features, translations, and design tweaks. Read [CONTRIBUTING.md](../CONTRIBUTING.md) to get started. If CaptionCove helped you, please **⭐ star the repo** so others can find it.

## ⚖️ Disclaimer

CaptionCove is an interface for publicly available subtitle data. It does not host subtitles or video content. Subtitles belong to their respective authors and providers (OpenSubtitles and others). Please respect their terms and use subtitles only with media you have the right to watch.

## 📄 License

App source code: [MIT](LICENSE). Bundled [fflate](https://github.com/101arrowz/fflate) is MIT-licensed. The license does not cover third-party subtitle files or metadata.

---

<div align="center">
<sub>Keywords: subtitle downloader, subtitles for movies, TV series subtitles, anime subtitles, download SRT, caption downloader, OpenSubtitles alternative, season subtitle ZIP, free subtitle finder, open source.</sub>
</div>
