<div align="center">

# 🎬 CaptionCove — Free Subtitle Downloader for Movies, TV Series & Anime

**Find subtitles for movies, TV series, and anime, preview captions in your browser, and download a whole season as one ZIP. No ads, account, or API key required.**

[![Live Demo](https://img.shields.io/badge/demo-live-2ea44f?style=for-the-badge)](https://siddharth-m-s.github.io/build/captioncove/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue?style=for-the-badge)](LICENSE)
[![Made with JavaScript](https://img.shields.io/badge/vanilla-JavaScript-f7df1e?style=for-the-badge&logo=javascript&logoColor=black)](dist/app.js)
[![No build step](https://img.shields.io/badge/build-none%20needed-orange?style=for-the-badge)](#-run-locally)
[![Last commit](https://img.shields.io/github/last-commit/Siddharth-M-S/build?style=for-the-badge)](https://github.com/Siddharth-M-S/build/commits/main/)
[![Version: 1.0.0](https://img.shields.io/badge/version-1.0.0-596275?style=for-the-badge)](../CHANGELOG.md)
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
- 📦 **Full-season ZIP download** — one subtitle per episode in your selected language when available, packed into a ZIP in your browser, with a `Missing episodes.txt` report if episodes are skipped
- 👀 **Preview before you download** — read the first timestamped lines of an SRT or WebVTT file before downloading
- 🌍 **Every available language** — filter by language with file counts (English, Spanish, Hindi, Tamil, Arabic, Japanese, and more)
- 🔗 **Shareable links** — `#movies`, `#series`, `#anime` routes you can bookmark and share
- 🔒 **Private by design** — no CaptionCove backend, account, or analytics. Searches go directly to the listed providers
- ⚡ **Zero dependencies to install** — plain HTML, CSS & JavaScript; host it anywhere for free

## 🆚 Why CaptionCove?

CaptionCove is for people who want to look up subtitles manually in a browser. It puts title search, named episode selection, previews, and same-language season ZIPs in one place. The Anime section helps find Japanese animation, including both films and series. Coverage depends on the catalog and subtitle provider.

| Tool | Interface and use case | Subtitle workflow |
|---|---|---|
| **CaptionCove** | Static browser app for manual movie, series, and anime search | Preview SRT/WebVTT and export one file per available episode to a selected-language season ZIP. |
| [Subliminal](https://github.com/Diaoul/subliminal) | Python library and CLI for local media files and scripts | Searches supported providers and can scan or process multiple videos. Provider setup varies. |
| [OpenSubtitles](https://www.opensubtitles.com/) | Subtitle catalog and website | Browse releases and downloads on the provider's site. Some features and limits depend on account status. |
| Subscene | Former community subtitle site. The original service shut down in 2024. | Historical comparison only. |
| [Bazarr](https://www.bazarr.media/) | Self-hosted service for Sonarr and Radarr libraries | Automatically finds and manages subtitles for configured media libraries. |

## 🚀 Quick start

**Use it online:** 👉 https://siddharth-m-s.github.io/build/captioncove/

1. Search a movie, series, or anime title (or open **Movies / TV series / Anime**).
2. Open a title. For a series, choose the season and episode.
3. Pick a language, preview if you like, then click **Download**.
4. For a full season: **View season subtitles → choose language → Download season ZIP**.
5. Load the `.srt` file in VLC, MPV, MX Player, Plex, Jellyfin, Kodi, or any player's subtitle menu.

### Example searches

| What you’re watching | What to do |
|---|---|
| *Inception* | Search the movie title, choose a language, then preview or download a matching release. |
| *Breaking Bad*, season 3, episode 1 | Open the series, select **Season 3** and **Episode 1**, then download the subtitle that fits your copy. |
| *Attack on Titan*, season 1 | Open **Anime**, select the season and **View season subtitles**, pick a language, then select **Download season ZIP**. |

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

## Languages, formats, and configuration

The language menu includes every language returned for the selected title or episode. Availability varies by release and provider. Individual downloads can include formats such as SRT (.srt), WebVTT (.vtt), and ASS (.ass). Preview supports SRT and WebVTT. Season ZIPs can include SRT, WebVTT, or ASS when an eligible file is available.

The hosted and self-hosted app require no API key, environment variables, or account. The browser must be able to reach the metadata and subtitle providers.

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
- [ ] Hash-based release matching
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

Contributions are welcome — bug reports, features, translations, and design tweaks. Read [CONTRIBUTING.md](../CONTRIBUTING.md) to get started. If CaptionCove helped you, please [⭐ star the repo](https://github.com/Siddharth-M-S/build) so others can find it.

## ⚖️ Disclaimer

CaptionCove is an interface for publicly available subtitle data. It does not host subtitles or video content. Subtitles belong to their respective authors and providers. CaptionCove gets subtitle results from OpenSubtitles through Stremio. Please respect their terms and use subtitles only with media you have the right to watch.

## 📄 License

App source code: [MIT](LICENSE). Bundled [fflate](https://github.com/101arrowz/fflate) is MIT-licensed. The license does not cover third-party subtitles, metadata, or artwork.
