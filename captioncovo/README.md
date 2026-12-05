# CaptionCove

**Live demo:** https://siddharth-m-s.github.io/build/captioncove/ · Full documentation: [main README](../README.md)

CaptionCove is a free subtitle-finding interface for movies, TV series, and anime. The app source is MIT-licensed and uses plain HTML, CSS, and JavaScript. No build, account, or API key is required. Discover, Movies, TV series, and Anime have shareable in-app links with category-specific search.

## Run locally

```sh
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000. To self-host, upload the contents of `dist` to any static host.

## Providers and coverage

The browser requests title metadata from Stremio Cinemeta and subtitle availability from Stremio's OpenSubtitles addon. Poster thumbnails and featured backdrops come from Metahub or the catalog response. The Anime filter recognizes featured anime and catalog entries identified as Japanese animation by the available metadata. Alternate titles can help when a title doesn't appear.

Live results depend on provider availability, coverage, and browser access. Series search also uses TVmaze whenever a result has an IMDb ID. Episode listings combine Cinemeta and TVmaze. Season browsing checks each listed episode and shows every language returned by the subtitle provider. CaptionCove fetches subtitle files on demand. Selected posters and backdrops are bundled for reliable display. The MIT license applies to app source only. Subtitle preview supports plain-text SRT and WebVTT files where the provider permits browser access.

## Season ZIP downloads

Open a series or anime season, select **View season subtitles**, choose a language, then select **Download season ZIP**. The browser builds the archive with one downloadable subtitle per available episode and lists skipped episodes in `Missing episodes.txt`. The bundled fflate 0.8.2 ZIP library is MIT-licensed.
