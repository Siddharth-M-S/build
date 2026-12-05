# Contributing to CaptionCove

Thanks for helping make CaptionCove better.

## Ways to help
- 🐛 Report bugs with the [bug report template](https://github.com/Siddharth-M-S/build/issues/new/choose)
- 💡 Suggest features
- 🌍 Add UI translations
- 🎨 Improve design and accessibility
- 📝 Improve docs

## Local setup
```sh
git clone https://github.com/Siddharth-M-S/build.git
cd build/captioncovo
python3 -m http.server 8000 --directory dist
```
Open http://localhost:8000. There is no build step: edit files in `captioncovo/dist/` and refresh.

## Pull requests
1. Fork the repo and create a branch: `git checkout -b feature/my-change`
2. Keep changes focused; plain HTML/CSS/JS, no new frameworks without discussion
3. Test movies, a TV series, an anime title, and a season ZIP before submitting
4. Check keyboard navigation and mobile layout
5. Open a PR using the template and describe what changed

## Code style
- Vanilla JavaScript (`'use strict'`), no build tooling
- Use HTTPS endpoints only
- Keep the app fully client-side: no tracking, no analytics, no secrets

By contributing, you agree your work is licensed under the MIT License and that you'll follow the [Code of Conduct](CODE_OF_CONDUCT.md).
