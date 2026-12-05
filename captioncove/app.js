'use strict';

const byId = id => document.getElementById(id);
const dialog = byId('details');
const catalog = 'https://v3-cinemeta.strem.io';
const tvmaze = 'https://api.tvmaze.com';
const subtitleSource = 'https://opensubtitles-v3.strem.io';
const featured = [
  { id: 'tt1375666', name: 'Inception', year: '2010', type: 'movie' },
  { id: 'tt0903747', name: 'Breaking Bad', year: '2008', type: 'series' },
  { id: 'tt2560140', name: 'Attack on Titan', year: '2013', type: 'series', anime: true },
  { id: 'tt0245429', name: 'Spirited Away', year: '2001', type: 'movie', anime: true },
  { id: 'tt0816692', name: 'Interstellar', year: '2014', type: 'movie' },
  { id: 'tt4574334', name: 'Stranger Things', year: '2016', type: 'series' },
  { id: 'tt0877057', name: 'Death Note', year: '2006', type: 'series', anime: true },
  { id: 'tt0111161', name: 'The Shawshank Redemption', year: '1994', type: 'movie' },
  { id: 'tt1853728', name: 'Django Unchained', year: '2012', type: 'movie' },
  { id: 'tt6751668', name: 'Parasite', year: '2019', type: 'movie' },
  { id: 'tt15398776', name: 'Oppenheimer', year: '2023', type: 'movie' },
  { id: 'tt18352538', name: 'Reborn Rich', year: '2022', type: 'series' },
  { id: 'tt7366338', name: 'Chernobyl', year: '2019', type: 'series' },
  { id: 'tt7660850', name: 'Succession', year: '2018', type: 'series' },
  { id: 'tt11280740', name: 'Severance', year: '2022', type: 'series' },
  { id: 'tt5311514', name: 'Your Name', year: '2016', type: 'movie', anime: true },
  { id: 'tt9335498', name: 'Demon Slayer', year: '2019', type: 'series', anime: true },
  { id: 'tt12343534', name: 'Jujutsu Kaisen', year: '2020', type: 'series', anime: true }
];
const localPosters = new Set(
  'tt0069947 tt0111161 tt0119395 tt0245429 tt0816692 tt0877057 tt0903747 tt11280740 tt12343534 tt1375666 tt15398776 tt18352538 tt1853728 tt24053860 tt2560140 tt4574334 tt5311514 tt6751668 tt7366338 tt7660850 tt9335498'.split(' ')
);
const tones = ['#285553', '#523f61', '#5c4136', '#284869'];
const categories = { movie: 'Movie', series: 'TV series', anime: 'Anime' };
const langNames = new Intl.DisplayNames(['en'], { type: 'language' });
const langAliases = { fre: 'fr', ger: 'de', chi: 'zh', dut: 'nl', cze: 'cs', gre: 'el', rum: 'ro', per: 'fa', pob: 'pt-BR', scc: 'sr', alb: 'sq', may: 'ms', und: 'und' };
let category = 'all';
let titles = featured;
let activeTitle;
let files = [];
let searchRequest;
let subtitleRequest;
let searchTimer;
let episodeRequest;
let episodeGroups = new Map();
let manualMode = false;
let fileGroups = [];
let showGroups = false;
let zipRequest;
const episodeCache = new Map();

async function json(url, signal) {
  const response = await fetch(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]) });
  if (!response.ok) throw new Error('Provider unavailable');
  return response.json();
}

function httpsUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' ? parsed.href : '';
  } catch {
    return '';
  }
}

function categoryOf(title) {
  return title.anime ? 'anime' : title.type;
}

function renderTitles() {
  const visible = titles.filter(title => category === 'all' || categoryOf(title) === category);
  byId('results').replaceChildren(...visible.map((title, index) => {
    const button = document.createElement('button');
    button.className = 'card';
    const year = title.year || title.releaseInfo;
    button.setAttribute('aria-label', 'Find subtitles for ' + title.name + (year ? ' (' + year + ')' : ''));
    const artwork = document.createElement('div');
    artwork.className = 'art';
    artwork.style.setProperty('--tone', tones[index % tones.length]);
    const fallback = document.createElement('span');
    fallback.textContent = title.name;
    artwork.setAttribute('aria-hidden', 'true');
    artwork.append(fallback);
    const posterBase = 'https://images.metahub.space/';
    const sources = [...new Set([
      localPosters.has(title.id) ? 'art/posters/' + title.id + '.webp' : '',
      httpsUrl(title.poster),
      httpsUrl(title.alternatePoster),
      posterBase + 'poster/small/' + title.id + '/img',
      posterBase + 'background/medium/' + title.id + '/img'
    ].filter(Boolean))];
    const image = new Image();
    image.alt = '';
    image.loading = index < 6 ? 'eager' : 'lazy';
    image.decoding = 'async';
    image.referrerPolicy = 'no-referrer';
    image.onload = () => {
      artwork.classList.add('has-poster');
      fallback.hidden = true;
    };
    image.onerror = () => {
      if (sources.length) image.src = sources.shift();
      else image.remove();
    };
    artwork.append(image);
    image.src = sources.shift();
    const info = document.createElement('div');
    info.className = 'card-info';
    const heading = document.createElement('h3');
    heading.textContent = title.name;
    const label = document.createElement('p');
    label.textContent = [categories[categoryOf(title)], year].filter(Boolean).join(' · ');
    info.append(heading, label);
    button.append(artwork, info);
    button.addEventListener('click', () => showTitle(title));
    return button;
  }));
  return visible.length;
}

function setStatus(note = '') {
  const count = renderTitles();
  byId('status').textContent = note || (count ? count + (count === 1 ? ' title' : ' titles') : 'No titles in this category.');
}

const worlds = {
  all: { route: 'discover', label: 'SUBTITLE LIBRARY', title: 'Find your', emphasis: 'subtitles.', name: 'Featured titles', hint: 'Search any title', description: 'Look up movies, TV series, and anime. Download subtitles in your language.', feature: 'tt0816692' },
  movie: { route: 'movies', label: 'FILM LIBRARY', title: 'Movie', emphasis: 'subtitles.', name: 'Featured movies', hint: 'Search movies', description: 'Find subtitles for films and match the release to your video.', feature: 'tt0816692' },
  series: { route: 'series', label: 'TELEVISION LIBRARY', title: 'TV series', emphasis: 'subtitles.', name: 'Featured series', hint: 'Search TV series', description: 'Find subtitles for an episode or browse the whole season.', feature: 'tt4574334' },
  anime: { route: 'anime', label: 'ANIME LIBRARY', title: 'Anime', emphasis: 'subtitles.', name: 'Featured anime', hint: 'Search anime', description: 'Look up anime films and series by their original or international title.', feature: 'tt2560140' }
};

function applyWorld() {
  const route = location.hash.slice(1);
  const match = Object.keys(worlds).find(key => worlds[key].route === route);
  if (!match && route && document.querySelector('[aria-current]')) return;
  category = match || 'all';
  const world = worlds[category];
  document.body.dataset.world = category;
  for (const link of document.querySelectorAll('[data-type]')) {
    if (link.dataset.type === category) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  byId('hero-label').textContent = world.label;
  const emphasis = document.createElement('em');
  emphasis.textContent = world.emphasis;
  byId('hero-title').replaceChildren(world.title, document.createElement('br'), emphasis);
  byId('hero-description').textContent = world.description;
  byId('query').placeholder = world.hint;
  const choices = category === 'all'
    ? ['tt4574334', world.feature, 'tt2560140'].map(id => featured.find(title => title.id === id))
    : featured.filter(title => categoryOf(title) === category).slice(0, 3);
  const mainIndex = choices.findIndex(title => title.id === world.feature);
  if (mainIndex >= 0) [choices[1], choices[mainIndex]] = [choices[mainIndex], choices[1]];
  byId('poster-stage').replaceChildren(...choices.map(title => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'spotlight-card';
    button.setAttribute('aria-label', 'Find subtitles for ' + title.name);
    const image = document.createElement('img');
    image.src = 'art/posters/' + title.id + '.webp';
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    const label = document.createElement('span');
    label.textContent = title.name;
    button.append(image, label);
    button.addEventListener('click', () => showTitle(title));
    return button;
  }));
  const query = byId('query').value.trim();
  if (query) searchTitles(query);
  else resetSearch();
}

window.addEventListener('hashchange', () => {
  applyWorld();
  if (Object.values(worlds).some(world => '#' + world.route === location.hash)) window.scrollTo(0, 0);
});

function resetSearch() {
  clearTimeout(searchTimer);
  searchRequest?.abort();
  titles = featured;
  byId('clear-search').hidden = !byId('query').value;
  byId('results').removeAttribute('aria-busy');
  byId('result-heading').textContent = worlds[category].name;
  setStatus();
}

async function searchTitles(query) {
  clearTimeout(searchTimer);
  searchRequest?.abort();
  if (!query) {
    resetSearch();
    return;
  }
  const request = new AbortController();
  searchRequest = request;
  byId('results').setAttribute('aria-busy', 'true');
  byId('status').textContent = 'Searching…';
  const cinemeta = ['movie', 'series'].map(type =>
    json(catalog + '/catalog/' + type + '/top/search=' + encodeURIComponent(query) + '.json', request.signal)
      .then(data => (data.metas || []).map(meta => ({ ...meta, type })))
  );
  const international = json(tvmaze + '/search/shows?q=' + encodeURIComponent(query), request.signal)
    .then(results => results.map(({ show }) => ({
      id: show.externals?.imdb, mazeId: show.id, name: show.name, type: 'series',
      poster: show.image?.medium, year: show.premiered?.slice(0, 4),
      anime: show.type === 'Animation' && show.language === 'Japanese'
    })));
  const results = await Promise.allSettled([...cinemeta, international]);
  if (request.signal.aborted) return;
  const matches = featured.filter(title => title.name.toLowerCase().includes(query.toLowerCase()));
  const merged = new Map(matches.map(title => [title.id, title]));
  results.forEach(result => {
    if (result.status !== 'fulfilled') return;
    result.value.filter(title => /^tt\d+$/.test(title.id) && title.name).forEach(title => {
      const animation = Array.isArray(title.genres) && title.genres.includes('Animation');
      const japanese = /japan/i.test(title.country || '') || /[\u3040-\u30ff]/.test(title.name);
      const existing = merged.get(title.id);
      merged.set(title.id, {
        ...title, ...existing, mazeId: title.mazeId ?? existing?.mazeId,
        alternatePoster: title.mazeId ? title.poster : existing?.alternatePoster,
        anime: existing?.anime || title.anime || (animation && japanese)
      });
    });
  });
  titles = [...merged.values()];
  byId('result-heading').textContent = 'Results for “' + query + '”';
  byId('results').removeAttribute('aria-busy');
  const unavailable = results.filter(result => result.status === 'rejected').length;
  if (unavailable === results.length) setStatus('Live search is unavailable. Showing matching featured titles.');
  else if (unavailable) setStatus('Some live results are unavailable.');
  else if (!titles.length) setStatus('No titles found. Try the original or international title.');
  else setStatus();
}

byId('query').addEventListener('input', event => {
  clearTimeout(searchTimer);
  searchRequest?.abort();
  const query = event.target.value.trim();
  byId('clear-search').hidden = !event.target.value;
  if (!query) {
    resetSearch();
    return;
  }
  if (!event.isComposing) searchTimer = setTimeout(() => searchTitles(query), 350);
});
byId('query').addEventListener('compositionend', event => {
  clearTimeout(searchTimer);
  const query = event.target.value.trim();
  if (query) searchTimer = setTimeout(() => searchTitles(query), 350);
});
byId('search').addEventListener('submit', event => {
  event.preventDefault();
  searchTitles(byId('query').value.trim());
});

byId('clear-search').addEventListener('click', () => {
  const input = byId('query');
  input.value = '';
  resetSearch();
  input.focus({ preventScroll: true });
});

function resetSeasonExport() {
  zipRequest?.abort();
  zipRequest = undefined;
  byId('download-season').disabled = false;
  byId('zip-status').textContent = '';
}

function clearFiles() {
  resetSeasonExport();
  byId('season-export').hidden = true;
  subtitleRequest?.abort();
  subtitleRequest = undefined;
  files = [];
  fileGroups = [];
  byId('controls').hidden = true;
  byId('files').replaceChildren();
  byId('subtitle-status').textContent = '';
}

function updateEpisodePicker() {
  const episodes = episodeGroups.get(Number(byId('season-list').value)) || [];
  byId('episode-list').replaceChildren(...episodes.map(entry =>
    new Option('E' + entry.episode + (entry.name ? ' · ' + entry.name : ''), entry.episode)
  ));
}

function setManual(enabled) {
  manualMode = enabled;
  const haveEpisodes = episodeGroups.size > 0;
  byId('episode-pickers').hidden = enabled || !haveEpisodes;
  byId('manual-pickers').hidden = !enabled;
  byId('manual').hidden = !haveEpisodes;
  byId('manual').textContent = enabled ? 'Choose from episode list' : 'Enter episode number';
  byId('whole-season').hidden = enabled || !haveEpisodes;
  byId('lookup-button').hidden = byId('episodes').hidden || !enabled;
  for (const id of ['season', 'episode']) byId(id).disabled = !enabled;
}

async function listEpisodes(title, request) {
  const options = [
    json(catalog + '/meta/series/' + title.id + '.json', request.signal)
      .then(data => (data.meta?.videos || []).map(video => ({ ...video, name: video.title }))),
    (title.mazeId ? Promise.resolve({ id: title.mazeId }) :
      json(tvmaze + '/lookup/shows?imdb=' + title.id, request.signal))
      .then(show => json(tvmaze + '/shows/' + show.id + '/episodes?specials=1', request.signal))
      .then(data => data.map(video => ({ season: video.season, episode: video.number, name: video.name })))
  ];
  const results = await Promise.allSettled(options);
  if (request.signal.aborted) return;
  const unique = new Map();
  for (const result of results) {
    if (result.status !== 'fulfilled') continue;
    for (const video of result.value) {
      if (!Number.isInteger(video.season) || video.season < 0 || !Number.isInteger(video.episode) || video.episode < 1) continue;
      const key = video.season + ':' + video.episode;
      if (!unique.has(key)) unique.set(key, video);
    }
  }
  for (const video of [...unique.values()].sort((a, b) => a.season - b.season || a.episode - b.episode)) {
    if (!episodeGroups.has(video.season)) episodeGroups.set(video.season, []);
    episodeGroups.get(video.season).push(video);
  }
  byId('episode-status').textContent = episodeGroups.size ? '' : 'Episode listings unavailable. Enter the season and episode to look for subtitles.';
  byId('season-list').replaceChildren(...[...episodeGroups.keys()].map(season =>
    new Option(season === 0 ? 'Specials' : 'Season ' + season, season)
  ));
  if (episodeGroups.has(1)) byId('season-list').value = '1';
  updateEpisodePicker();
  setManual(!episodeGroups.size);
  if (episodeGroups.size) loadSelection(false);
}

function showTitle(title) {
  activeTitle = title;
  dialog.dataset.world = categoryOf(title);
  clearFiles();
  episodeRequest?.abort();
  episodeGroups = new Map();
  byId('kind').textContent = categories[categoryOf(title)];
  byId('title').textContent = title.name;
  byId('description').hidden = !title.description;
  byId('description').textContent = title.description || '';
  byId('episodes').hidden = title.type === 'movie';
  byId('episode-status').textContent = title.type === 'series' ? 'Loading episodes…' : '';
  for (const id of ['season', 'episode']) byId(id).value = '1';
  byId('provider').href = 'https://www.opensubtitles.org/en/search2/sublanguageid-all/moviename-' + encodeURIComponent(title.name.replaceAll('/', ' '));
  setManual(false);
  dialog.showModal();
  if (title.type === 'movie') {
    loadSelection(false);
    return;
  }
  episodeRequest = new AbortController();
  listEpisodes(title, episodeRequest);
}

dialog.addEventListener('close', () => {
  episodeRequest?.abort();
  clearFiles();
});
byId('season-list').addEventListener('change', () => {
  updateEpisodePicker();
  loadSelection(false);
});
byId('episode-list').addEventListener('change', () => loadSelection(false));
byId('manual-pickers').addEventListener('input', clearFiles);
byId('manual').addEventListener('click', () => {
  clearFiles();
  setManual(!manualMode);
  if (!manualMode) loadSelection(false);
});
byId('whole-season').addEventListener('click', () => loadSelection(true));

function languageName(code) {
  try {
    return langNames.of(langAliases[code] || code) || code;
  } catch {
    return code;
  }
}

async function fetchFiles(type, videoId, signal) {
  if (episodeCache.has(videoId)) return episodeCache.get(videoId);
  const data = await json(subtitleSource + '/subtitles/' + type + '/' + videoId + '.json', signal);
  const seen = new Set();
  const entries = [];
  for (const file of data.subtitles || []) {
    const url = httpsUrl(file.url);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    entries.push({
      url, lang: String(file.lang || 'und').toLowerCase(),
      release: file.movieReleaseName || file.subtitleFileName || '',
      format: typeof file.releaseFormat === 'string' ? file.releaseFormat : '',
      fps: Number.isFinite(file.fpsMilli) && file.fpsMilli > 0 ? file.fpsMilli / 1000 : null
    });
  }
  if (episodeCache.size >= 150) episodeCache.delete(episodeCache.keys().next().value);
  episodeCache.set(videoId, entries);
  return entries;
}

async function loadSelection(wholeSeason) {
  clearFiles();
  const request = new AbortController();
  subtitleRequest = request;
  showGroups = wholeSeason;
  const { id, type, name } = activeTitle;
  const season = Number(byId(manualMode ? 'season' : 'season-list').value);
  const episode = Number(byId(manualMode ? 'episode' : 'episode-list').value);
  const episodes = wholeSeason ? episodeGroups.get(season) : [{ episode }];
  const selections = type === 'movie' ? [{ id, suffix: '', label: name }] : episodes.map(entry => ({
    id: id + ':' + season + ':' + entry.episode,
    suffix: '.S' + season + 'E' + entry.episode,
    label: 'Episode ' + entry.episode + (entry.name ? ' · ' + entry.name : '')
  }));
  let completed = 0;
  let next = 0;
  const groups = [];
  const status = byId('subtitle-status');
  status.textContent = wholeSeason ? 'Checking ' + selections.length + ' episodes…' : 'Finding subtitles…';
  async function loadNext() {
    while (next < selections.length && !request.signal.aborted) {
      const index = next++;
      const selection = selections[index];
      try {
        groups[index] = { ...selection, entries: await fetchFiles(type, selection.id, request.signal) };
      } catch {
        groups[index] = { ...selection, entries: [], failed: true };
      }
      if (request.signal.aborted) return;
      completed += 1;
      if (wholeSeason) status.textContent = 'Checked ' + completed + ' of ' + selections.length + ' episodes…';
    }
  }
  await Promise.all(Array.from({ length: Math.min(4, selections.length) }, loadNext));
  if (request.signal.aborted) return;
  fileGroups = groups;
  files = groups.flatMap(group => group.entries);
  const select = byId('language');
  const counts = new Map();
  for (const file of files) counts.set(file.lang, (counts.get(file.lang) || 0) + 1);
  const languages = [...counts.keys()].sort((a, b) => languageName(a).localeCompare(languageName(b)));
  select.replaceChildren(new Option('All languages (' + files.length + ')', ''), ...languages.map(code =>
    new Option(languageName(code) + ' (' + counts.get(code) + ')', code)
  ));
  byId('controls').hidden = !files.length;
  byId('season-export').hidden = !wholeSeason || !files.length;
  if (wholeSeason) byId('season-export-title').textContent = season === 0 ? 'Specials ZIP' : 'Season ' + season + ' ZIP';
  renderFiles();
}

byId('lookup').addEventListener('submit', event => {
  event.preventDefault();
  loadSelection(false);
});

function previewCues(text) {
  const lines = text.split(/\r?\n/);
  const cues = [];
  for (let index = 0; index < lines.length && cues.length < 3; index += 1) {
    const timing = lines[index].match(/^\s*((?:\d+:)?\d{2}:\d{2}[.,]\d{3})\s+-->/);
    if (!timing) continue;
    const caption = [];
    while (lines[index + 1]?.trim() && !lines[index + 1].includes('-->')) {
      index += 1;
      caption.push(lines[index].replace(/<[^>]*>/g, '').trim());
    }
    const content = caption.join(' ').trim();
    if (content) cues.push({ time: timing[1], content: content.slice(0, 280) });
  }
  return cues;
}

async function loadPreview(url, signal) {
  const response = await fetch(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]) });
  if (!response.ok || !response.body || /html/i.test(response.headers.get('content-type') || '')) {
    throw new Error('Preview unavailable');
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let text = '';
  let remaining = 16384;
  try {
    while (remaining > 0) {
      const { done, value } = await reader.read();
      if (done) break;
      text += decoder.decode(value.subarray(0, remaining), { stream: true });
      remaining -= value.length;
    }
    return previewCues(text + decoder.decode());
  } finally {
    await reader.cancel().catch(() => {});
  }
}

function previewControl(file, panel, index) {
  const button = document.createElement('button');
  const signal = subtitleRequest.signal;
  button.type = 'button';
  button.className = 'preview-button';
  button.textContent = 'Preview';
  button.setAttribute('aria-label', 'Preview ' + languageName(file.lang) + ' subtitle ' + (index + 1));
  button.setAttribute('aria-expanded', 'false');
  panel.setAttribute('aria-live', 'polite');
  let requested = false;
  button.onclick = async () => {
    panel.hidden = !panel.hidden;
    button.setAttribute('aria-expanded', String(!panel.hidden));
    if (panel.hidden || requested) return;
    requested = true;
    panel.textContent = 'Loading subtitle preview…';
    try {
      const cues = await loadPreview(file.url, signal);
      if (!cues.length) {
        panel.textContent = 'Preview unavailable for this file format. You can still download the file.';
        return;
      }
      panel.replaceChildren(...cues.map(({ time, content }) => {
        const line = document.createElement('p');
        const timestamp = document.createElement('span');
        timestamp.className = 'cue-time';
        timestamp.textContent = time;
        line.append(timestamp, document.createTextNode(content));
        return line;
      }));
    } catch {
      requested = false;
      panel.textContent = 'Couldn’t load the preview. You can still try downloading the file.';
    }
  };
  return button;
}

function saveBlob(blob, filename) {
  const objectUrl = URL.createObjectURL(blob);
  const download = document.createElement('a');
  download.href = objectUrl;
  download.download = filename;
  download.click();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 30000);
}

function safeTitle(name) {
  return name.replace(/[^\p{L}\p{N} ._-]/gu, '_').slice(0, 100);
}

async function fetchArchiveSubtitle(file, signal) {
  const response = await fetch(file.url, { signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]) });
  if (!response.ok || !response.body) throw new Error('Subtitle unavailable');
  const reader = response.body.getReader();
  const chunks = [];
  let bytes = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.length;
      if (bytes > 2 * 1024 * 1024) throw new Error('Subtitle file too large');
      chunks.push(value);
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
  const payload = new Uint8Array(bytes);
  let offset = 0;
  for (const chunk of chunks) {
    payload.set(chunk, offset);
    offset += chunk.length;
  }
  const sample = new TextDecoder().decode(payload.subarray(0, 8192)).trimStart();
  if (sample.startsWith('WEBVTT')) return { payload, extension: 'vtt' };
  if (sample.startsWith('[Script Info]')) return { payload, extension: 'ass' };
  if (previewCues(sample).length) return { payload, extension: 'srt' };
  throw new Error('Unsupported subtitle format');
}

async function downloadSeason() {
  if (zipRequest || !showGroups || !fileGroups.length) return;
  const select = byId('language');
  const language = select.value;
  const status = byId('zip-status');
  if (!language) {
    status.textContent = 'Choose a language first.';
    select.focus();
    return;
  }
  const request = new AbortController();
  zipRequest = request;
  const button = byId('download-season');
  const groups = fileGroups;
  const title = safeTitle(activeTitle.name);
  const season = Number(byId('season-list').value);
  const code = language.replace(/[^a-z0-9-]/g, '');
  button.disabled = true;
  const results = [];
  let next = 0;
  let checked = 0;
  status.textContent = 'Preparing ' + groups.length + ' episodes…';
  async function downloadNext() {
    while (next < groups.length && !request.signal.aborted) {
      const index = next++;
      const group = groups[index];
      const candidates = group.entries.filter(file => file.lang === language);
      for (const file of candidates.slice(0, 4)) {
        try {
          results[index] = await fetchArchiveSubtitle(file, request.signal);
          break;
        } catch {
          if (request.signal.aborted) return;
        }
      }
      checked += 1;
      status.textContent = 'Checked ' + checked + ' of ' + groups.length + ' episodes…';
    }
  }
  try {
    await Promise.all(Array.from({ length: Math.min(4, groups.length) }, downloadNext));
    if (request.signal.aborted) return;
    const entries = Object.create(null);
    const missing = [];
    groups.forEach((group, index) => {
      const result = results[index];
      if (result) entries[title + group.suffix + '.' + code + '.' + result.extension] = result.payload;
      else missing.push(group.label);
    });
    if (missing.length === groups.length) {
      status.textContent = 'No downloadable subtitles were found for this season and language.';
      return;
    }
    if (missing.length) {
      entries['Missing episodes.txt'] = new TextEncoder().encode(
        'No subtitle could be included for the following episodes in ' + languageName(language) + ':\n\n' + missing.join('\n') + '\n'
      );
    }
    const archive = window.fflate.zipSync(entries, { level: 1 });
    saveBlob(new Blob([archive], { type: 'application/zip' }), title + '.S' + season + '.' + code + '.zip');
    status.textContent = 'ZIP started with ' + (groups.length - missing.length) + ' of ' + groups.length + ' episodes.'
      + (missing.length ? ' See Missing episodes.txt for the skipped episodes.' : '');
  } catch {
    if (!request.signal.aborted) status.textContent = 'Couldn’t create the ZIP. Try again or download individual episodes.';
  } finally {
    if (zipRequest === request) {
      zipRequest = undefined;
      button.disabled = false;
    }
  }
}

byId('download-season').addEventListener('click', downloadSeason);

function fileList(matches, suffix) {
  const list = document.createElement('ul');
  const title = safeTitle(activeTitle.name);
  matches.forEach((file, index) => {
    const item = document.createElement('li');
    const label = document.createElement('div');
    label.className = 'file-info';
    const language = document.createElement('strong');
    language.textContent = languageName(file.lang);
    const release = document.createElement('span');
    release.className = 'release';
    release.textContent = file.release || 'File ' + (index + 1);
    label.append(language, release);
    const specs = [file.format, file.fps ? file.fps + ' fps' : ''].filter(Boolean);
    if (specs.length) {
      const metadata = document.createElement('span');
      metadata.className = 'release';
      metadata.textContent = specs.join(' · ');
      label.append(metadata);
    }
    const link = document.createElement('a');
    link.className = 'download';
    link.href = file.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Download';
    link.setAttribute('aria-label', 'Download ' + languageName(file.lang) + ' subtitle ' + (index + 1));
    let loading = false;
    link.addEventListener('click', async event => {
      event.preventDefault();
      if (loading) return;
      loading = true;
      link.textContent = 'Downloading…';
      try {
        const response = await fetch(file.url, { signal: AbortSignal.timeout(12000) });
        if (!response.ok) throw new Error('Download failed');
        const blob = await response.blob();
        const signature = await blob.slice(0, 32).text();
        if (!blob.size || /html/i.test(blob.type)) throw new Error('Invalid file');
        const extension = signature.trimStart().startsWith('WEBVTT') ? 'vtt' : signature.startsWith('PK\u0003\u0004') ? 'zip' : signature.trimStart().startsWith('[Script Info]') ? 'ass' : 'srt';
        saveBlob(blob, title + suffix + '.' + file.lang.replace(/[^a-z0-9-]/g, '') + '.' + extension);
      } catch {
        const direct = link.cloneNode();
        direct.textContent = 'Open file';
        link.replaceWith(direct);
      } finally {
        loading = false;
        link.textContent = 'Download';
      }
    });
    const actions = document.createElement('div');
    actions.className = 'file-actions';
    const panel = document.createElement('div');
    panel.className = 'subtitle-preview';
    panel.hidden = true;
    actions.append(previewControl(file, panel, index), link);
    item.append(label, actions, panel);
    list.append(item);
  });
  return list;
}

function renderFiles() {
  const chosen = byId('language').value;
  const filter = entries => entries.filter(file => !chosen || file.lang === chosen);
  const count = filter(files).length;
  const failures = fileGroups.filter(group => group.failed).length;
  const status = byId('subtitle-status');
  const output = byId('files');
  output.replaceChildren();
  status.textContent = (count ? count + (count === 1 ? ' subtitle file' : ' subtitle files') : 'No subtitle files found.')
    + (failures ? ' ' + failures + (failures === 1 ? ' lookup failed.' : ' lookups failed.') + ' Try again.' : '');
  for (const group of fileGroups) {
    const matches = filter(group.entries);
    if (!showGroups) {
      if (matches.length) output.append(fileList(matches, group.suffix));
      continue;
    }
    const detail = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = group.label + ' · ' + (group.failed ? 'Unavailable' : matches.length + ' files');
    detail.append(summary);
    detail.open = false;
    if (matches.length) detail.append(fileList(matches, group.suffix));
    else {
      const note = document.createElement('p');
      note.textContent = group.failed ? 'Provider request failed.' : 'No files for this selection.';
      detail.append(note);
    }
    output.append(detail);
  }
}

byId('language').addEventListener('change', () => {
  resetSeasonExport();
  renderFiles();
});
applyWorld();
