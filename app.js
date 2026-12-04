'use strict';
/* =========================================================
   Marquesina — recomendador de películas y series
   Sin dependencias. Datos en catalog.js. Estado en localStorage.
   ========================================================= */

/* ---------- utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const nn = s => norm(s).replace(/\(.*?\)/g, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const enc = encodeURIComponent;
const yearOf = s => { const m = /\b(1[89]\d\d|20\d\d)\b/.exec(s || ''); return m ? +m[1] : 0; };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cssu = u => encodeURI(u).replace(/'/g, '%27').replace(/"/g, '%22').replace(/\(/g, '%28').replace(/\)/g, '%29');
const stripHtml = h => String(h || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&rsquo;/g, "'").trim();
const fmtDur = m => { m = Math.round(m); const h = m / 60 | 0, r = m % 60; return h ? `${h} h${r ? ' ' + r + ' min' : ''}` : `${r} min`; };
const toMin = hhmm => { const [h, m] = String(hhmm || '20:00').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
const clock = m => { const d = Math.floor(m / 1440); const x = ((m % 1440) + 1440) % 1440; return `${String(x / 60 | 0).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}${d ? ' (+' + d + ' d)' : ''}`; };

const ICONS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  sliders: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  bookmark: '<path d="M6 4h12v17l-6-4-6 4z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  wheel: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01" stroke-width="3"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  lib: '<path d="M5 4v16M10 4v16M15 6.5l4 13.5"/>',
  up: '<path d="m6 15 6-6 6 6"/>', down: '<path d="m6 9 6 6 6-6"/>',
  thumb: '<path d="M7 11v9H4v-9zM7 11l4-8c1.6 0 2.6 1.1 2.2 3l-.7 3H19a2 2 0 0 1 2 2.3l-1.3 6.6A2 2 0 0 1 17.7 20H7"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/>',
  shuffle: '<path d="M3 7h3c4 0 5 10 9 10h6M3 17h3c1.6 0 2.7-1.2 3.6-2.7M15 7h6M18 4l3 3-3 3M18 14l3 3-3 3"/>',
  film: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 4v16M16 4v16M4 9h4M4 15h4M16 9h4M16 15h4"/>',
  trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  play: '<path d="M8 5v14l11-7z"/>'
};
const ic = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;

/* ---------- catálogo ---------- */
const gInfo = g => { const x = GENRES[g]; return x ? { em: x[0], h: x[1] } : { em: '🎬', h: 265 }; };
function finish(it) {
  it.genres = it.genres || [];
  it.cat = it.anime ? 'Anime' : it.genres.includes('Documental') ? 'Documentales' : it.movie ? 'Películas' : 'Series';
  it.moods = Object.keys(MOODS).filter(m => MOODS[m].some(g => it.genres.includes(g)));
  if (!it.movie && !it.epMin) it.epMin = it.anime ? 24 : (it.genres.includes('Comedia') && !it.genres.includes('Crimen') ? 25 : 50);
  return it;
}
const CAT = RAW.trim().split('\n').map((l, i) => {
  const [title, ty, year, g, rating, len, fl, syn] = l.split('|');
  return finish({ key: 'c' + i, title, movie: ty === 'P', year: +year, genres: g.split(','), rating: +rating, len: +len, anime: fl.includes('A'), mini: fl.includes('M'), syn });
});
const CAT_MAP = Object.fromEntries(CAT.map(i => [i.key, i]));
const byKey = k => CAT_MAP[k] || S.custom[k];
const genresFrom = text => { const t = Array.isArray(text) ? text.join(' ') : String(text || ''); return GENRE_WORDS.filter(([re]) => re.test(t)).map(([, g]) => g); };

/* ---------- estado ---------- */
const CATS = ['Todo', 'Películas', 'Series', 'Anime', 'Documentales'];
const KEY = 'marquesina-v2';
const defP = n => ({ name: n, likes: [], vetos: [], moods: [], learn: {}, liked: [] });
const fresh = () => ({
  mode: 'solo', tab: 'discover', cat: 'Todo', dur: 'any', showSeen: false, limit: 24, lib: 'saved',
  p: [defP('Yo'), defP('Mi novia')], seen: {}, saved: {}, custom: {},
  lists: [{ id: 1, name: 'Mi maratón', items: [] }], active: 1, start: '20:00', gap: 10, prep: {},
  wheel: { pool: 'rec', n: 8, keys: [] }, tmdb: '', hidden: {}
});
let S;
try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || 'null') || {}); } catch (e) { S = fresh(); }
S.wheel = Object.assign({ pool: 'rec', n: 8, keys: [] }, S.wheel);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
const UI = { sheet: null, key: null, anim: false, loading: null, shownSheet: null };
const SR = { q: '', loading: false, ext: [], err: '' };

const idxs = () => S.mode === 'solo' ? [0] : [0, 1];
const L = () => S.lists.find(l => l.id === S.active) || S.lists[0];
const seenBy = k => S.seen[k] || [];
const allSeen = k => idxs().every(i => seenBy(k).includes(i));
const stash = it => { if (!CAT_MAP[it.key]) S.custom[it.key] = it; };

/* ---------- datos de internet: pósters y descripciones ---------- */
let MEDIA = {}; try { MEDIA = JSON.parse(localStorage.getItem('marquesina-media') || '{}'); } catch (e) { }
let mediaTimer; const saveMedia = () => { clearTimeout(mediaTimer); mediaTimer = setTimeout(() => {
  const ks = Object.keys(MEDIA); if (ks.length > 700) ks.sort((a, b) => (MEDIA[a].t || 0) - (MEDIA[b].t || 0)).slice(0, ks.length - 600).forEach(k => delete MEDIA[k]);
  try { localStorage.setItem('marquesina-media', JSON.stringify(MEDIA)); } catch (e) { } }, 600); };
const posterUrl = it => it ? (it.poster || (MEDIA[it.key] && MEDIA[it.key].poster) || '') : '';
const bigUrl = it => (MEDIA[it.key] && MEDIA[it.key].big) || posterUrl(it);
const dispYear = it => it.year || (MEDIA[it.key] && MEDIA[it.key].year) || 0;

async function jget(url, headers) { const r = await fetch(url, headers ? { headers } : undefined); if (!r.ok) throw new Error(r.status); return r.json(); }
const queue = []; let running = 0;
function enqueue(fn) { queue.push(fn); pump(); }
function pump() { while (running < 3 && queue.length) { running++; queue.shift()().finally(() => { running--; pump(); }); } }

const TMDB_G = { 28: 'Acción', 12: 'Aventura', 16: 'Animación', 35: 'Comedia', 80: 'Crimen', 99: 'Documental', 18: 'Drama', 10751: 'Familiar', 14: 'Fantasía', 36: 'Historia', 27: 'Terror', 10402: 'Musical', 9648: 'Misterio', 10749: 'Romance', 878: 'Ciencia ficción', 53: 'Suspenso', 10752: 'Guerra', 10759: 'Acción', 10765: 'Ciencia ficción', 10768: 'Guerra', 10762: 'Familiar' };
function tmdb(path) {
  const k = S.tmdb.trim(), bearer = k.length > 40;
  return jget(`https://api.themoviedb.org/3${path}${bearer ? '' : (path.includes('?') ? '&' : '?') + 'api_key=' + k}`, bearer ? { Authorization: 'Bearer ' + k } : null);
}
const tmdbShape = (r, type) => ({
  poster: r.poster_path ? 'https://image.tmdb.org/t/p/w342' + r.poster_path : '', big: r.poster_path ? 'https://image.tmdb.org/t/p/w500' + r.poster_path : '',
  descEs: r.overview || '', year: yearOf(r.release_date || r.first_air_date), rating: r.vote_average ? +r.vote_average.toFixed(1) : 0, src: 'TMDB', type
});
const sameTitle = (names, t) => { const b = nn(t); return names.some(n => { const a = nn(n); return a && b && a === b; }); };

async function tmdbLookup(it) {
  const type = it.movie ? 'movie' : 'tv';
  for (const n of [ORIG[it.title], it.title].filter(Boolean)) {
    const d = await tmdb(`/search/${type}?language=es-MX&query=${enc(n)}${it.year ? (it.movie ? '&year=' : '&first_air_date_year=') + it.year : ''}`);
    if (d.results && d.results[0]) return tmdbShape(d.results[0], type);
  }
  return null;
}
async function tvmazeLookup(it) {
  const names = [ORIG[it.title], it.title].filter(Boolean);
  for (const n of names) {
    try {
      const s = await jget('https://api.tvmaze.com/singlesearch/shows?q=' + enc(n));
      if (!sameTitle(names, s.name)) continue;
      return { poster: s.image ? s.image.medium : '', big: s.image ? s.image.original : '', desc: stripHtml(s.summary), year: yearOf(s.premiered), min: s.averageRuntime || s.runtime || 0, rating: s.rating && s.rating.average || 0, src: 'TVMaze' };
    } catch (e) { }
  }
  return null;
}
async function wikiSearch(lang, q) {
  const d = await jget(`https://${lang}.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrsearch=${enc(q)}&gsrlimit=8&prop=pageimages|description|extracts&piprop=thumbnail&pithumbsize=600&exintro=1&explaintext=1&exsentences=4`);
  return Object.values((d.query && d.query.pages) || {}).sort((a, b) => a.index - b.index);
}
async function wikiLookup(it) {
  const names = [ORIG[it.title], it.title].filter(Boolean);
  const want = it.movie ? /pel[ií]cula|film/i : /serie|programa|anime|miniserie|telenovela|series/i;
  const attempts = [['es', names[names.length - 1]], ['es', names[0]], ['en', names[0]], ['en', names[names.length - 1]]];
  let best = null;
  for (const [lang, n] of attempts) {
    try {
      const hint = lang === 'es' ? (it.movie ? 'película' : 'serie de televisión') : (it.movie ? 'film' : 'TV series');
      const pages = await wikiSearch(lang, `${n} ${hint}${it.movie && it.year ? ' ' + it.year : ''}`);
      const ok = pages.filter(p => sameTitle(names, p.title) && (want.test(p.description || '') || lang === 'en'));
      const p = ok.find(x => x.thumbnail) || ok[0];
      if (!p) continue;
      const r = { poster: p.thumbnail ? p.thumbnail.source : '', desc: lang === 'es' ? p.extract : '', year: yearOf(p.description), src: 'Wikipedia' };
      if (r.poster) { if (best && best.desc && !r.desc) r.desc = best.desc; if (best && !r.year) r.year = best.year; return r; }
      if (!best) best = r;
    } catch (e) { }
  }
  return best;
}
async function fetchMedia(it, full = false) {
  let m = null;
  if (S.tmdb) { try { m = await tmdbLookup(it); } catch (e) { } }
  if (!m && !it.movie) { try { m = await tvmazeLookup(it); } catch (e) { } }
  if (!m || !m.poster || (full && !m.descEs && m.src !== 'TMDB')) {
    const w = await wikiLookup(it);
    if (w) {
      m = m || { src: w.src };
      m.poster = m.poster || w.poster; m.big = m.big || w.poster;
      if (w.desc) m.descEs = w.desc;
      m.year = m.year || w.year;
    }
  }
  const out = { poster: (m && m.poster) || '', big: (m && (m.big || m.poster)) || '', desc: (m && (m.descEs || m.desc)) || '', year: (m && m.year) || 0, min: (m && m.min) || 0, rating: (m && m.rating) || 0, src: (m && m.src) || '', full, t: Date.now() };
  if (!out.poster && !out.desc) out.none = 1;
  MEDIA[it.key] = out; saveMedia();
  return out;
}
const pending = new Set();
function loadPoster(k) {
  const it = byKey(k); if (!it) return;
  const m = MEDIA[k];
  if (it.poster || (m && (!m.none || Date.now() - m.t < 6048e5))) { applyPoster(k); return; }
  if (pending.has(k)) return; pending.add(k);
  enqueue(async () => { try { await fetchMedia(it); } catch (e) { } pending.delete(k); applyPoster(k); });
}
function applyPoster(k) {
  const it = byKey(k), u = posterUrl(it), sel = CSS.escape(k);
  $$(`.poster[data-pk="${sel}"]`).forEach(el => { el.classList.remove('load'); const uu = el.dataset.big ? bigUrl(it) : u; if (uu) { el.style.setProperty('--img', `url("${cssu(uu)}")`); el.classList.add('has'); checkFit(el, uu); } });
  $$(`.bg[data-bk="${sel}"]`).forEach(el => { if (u) el.style.backgroundImage = `url("${cssu(u)}")`; });
}
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); loadPoster(e.target.dataset.pk); } }), { rootMargin: '400px' }) : null;
/* Los pósters que no son verticales (banners, logos) se muestran completos sobre un fondo difuminado */
const RATIO = {};
function checkFit(el, u) {
  if (RATIO[u] !== undefined) { el.classList.toggle('fit', RATIO[u]); return; }
  const im = new Image();
  im.onload = () => { const r = im.naturalWidth / im.naturalHeight; RATIO[u] = r < .56 || r > .8; $$('.poster.has').forEach(p => { if (p.style.getPropertyValue('--img').includes(cssu(u))) p.classList.toggle('fit', RATIO[u]); }); };
  im.src = u;
}
function hydrate() {
  $$('.poster.has[style*="--img"]').forEach(el => { const m = /url\(["']?(.*?)["']?\)/.exec(el.style.getPropertyValue('--img')); if (m) { let u = m[1]; try { u = decodeURI(u); } catch (e) { } checkFit(el, u); } });
  $$('.bg[data-bk]').forEach(el => { const u = posterUrl(byKey(el.dataset.bk)); if (u) el.style.backgroundImage = `url("${cssu(u)}")`; });
  $$('.poster[data-pk]:not(.has)').forEach(el => { el.classList.add('load'); io ? io.observe(el) : loadPoster(el.dataset.pk); }); }
async function ensureDetails(it) {
  const m = MEDIA[it.key]; if (m && m.full) return;
  UI.loading = it.key; render();
  try { await fetchMedia(it, true); } catch (e) { }
  UI.loading = null; if (UI.sheet === 'detail' && UI.key === it.key) render();
}

/* búsqueda libre */
async function webSearch(q) {
  const tasks = [];
  if (S.tmdb) {
    tasks.push(tmdb(`/search/multi?language=es-MX&query=${enc(q)}`).then(d => (d.results || []).filter(r => r.media_type === 'movie' || r.media_type === 'tv').slice(0, 12).map(r => {
      const isM = r.media_type === 'movie', sh = tmdbShape(r, r.media_type);
      return finish({ key: 't' + r.media_type[0] + r.id, title: r.title || r.name, movie: isM, year: sh.year, genres: [...new Set((r.genre_ids || []).map(g => TMDB_G[g]).filter(Boolean))], rating: sh.rating, len: 0, syn: sh.descEs, poster: sh.poster, ext: 1 });
    })));
  } else {
    tasks.push(wikiSearch('es', `${q} película`).then(ps => ps.filter(p => /pel[ií]cula|film/i.test(p.description || '') && !/serie/i.test(p.description || '')).slice(0, 6).map(p => finish({
      key: 'w' + p.pageid, title: p.title.replace(/\s*\(.*?\)/, ''), movie: true, year: yearOf(p.description), genres: genresFrom(p.description), rating: 0, len: 0, syn: p.extract || '', poster: p.thumbnail ? p.thumbnail.source : '', ext: 1 }))));
    tasks.push(jget('https://api.tvmaze.com/search/shows?q=' + enc(q)).then(rs => rs.slice(0, 6).map(({ show: s }) => finish({
      key: 'v' + s.id, title: s.name, movie: false, year: yearOf(s.premiered), genres: genresFrom(s.genres || []), rating: s.rating && s.rating.average || 0, len: 0, epMin: s.averageRuntime || s.runtime || 0, syn: stripHtml(s.summary), poster: s.image ? s.image.medium : '', ext: 1 }))));
  }
  const rs = await Promise.allSettled(tasks); const out = [];
  rs.forEach(r => r.status === 'fulfilled' && out.push(...r.value));
  if (!out.length && rs.every(r => r.status === 'rejected')) throw new Error('offline');
  return out;
}
let sTimer;
function runSearch(now) {
  clearTimeout(sTimer);
  const q = SR.q.trim();
  if (q.length < 2) { SR.ext = []; SR.loading = false; render(); return; }
  const go = async () => {
    SR.loading = true; SR.err = ''; UI.anim = true; render();
    const mine = q;
    try { const r = await webSearch(q); if (SR.q.trim() !== mine) return; SR.ext = r; } catch (e) { SR.ext = []; SR.err = 'No pude conectarme a internet. Mostrando solo el catálogo.'; }
    SR.loading = false; UI.anim = true; render();
  };
  now ? go() : (sTimer = setTimeout(go, 500));
}

/* ---------- puntuación ---------- */
const hasPrefs = p => p.likes.length || Object.values(p.learn).some(v => v > 0);
function pScore(it, p) {
  const vals = it.genres.length ? it.genres.map(g => p.likes.includes(g) ? 1 : Math.min(.6, Math.max(0, p.learn[g] || 0) * .2)) : [0];
  const mx = Math.max(...vals), mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  const aff = hasPrefs(p) ? .65 * mx + .35 * mean : .6;
  const rt = Math.max(0, Math.min(1, ((it.rating || 7.2) - 6.5) / 3));
  const mood = p.moods.length ? (it.moods.some(m => p.moods.includes(m)) ? 1 : 0) : .6;
  return Math.round(100 * (.35 * rt + .40 * aff + .25 * mood));
}
function scoresFor(it) {
  const sc = idxs().map(i => pScore(it, S.p[i]));
  const total = sc.length === 1 ? sc[0] : Math.round(2 * sc[0] * sc[1] / ((sc[0] + sc[1]) || 1)); // media armónica: premia que ambos queden contentos
  return { it, sc, total };
}
const vetoed = it => idxs().some(i => it.genres.some(g => S.p[i].vetos.includes(g)));
function passes(it) {
  if (S.cat !== 'Todo' && it.cat !== S.cat) return false;
  const len = it.len || 0;
  if (S.dur === 'short' && len && (it.movie ? len > 105 : len > 2)) return false;
  if (S.dur === 'mid' && len && (it.movie ? len > 140 : len > 4)) return false;
  return true;
}
const rank = list => list.filter(it => passes(it) && !vetoed(it) && !S.hidden[it.key]).map(scoresFor).sort((a, b) => b.total - a.total || (b.it.rating || 0) - (a.it.rating || 0));

/* ---------- vistas: piezas ---------- */
const itemMin = (it, eps) => it.movie ? (it.len || MEDIA[it.key] && MEDIA[it.key].min || 110) : (eps || 2) * (it.epMin || (MEDIA[it.key] && MEDIA[it.key].min) || 45);
function lenTxt(it) { if (it.movie) return it.len ? fmtDur(it.len) : ''; return it.mini ? 'Miniserie' : it.len ? it.len + (it.len === 1 ? ' temporada' : ' temporadas') : ''; }
function metaHtml(it) {
  const y = dispYear(it), l = lenTxt(it);
  return `<span>${it.movie ? 'Película' : (it.anime ? 'Anime' : 'Serie')}</span>${y ? `<b>${y}</b>` : ''}${l ? `<b>${l}</b>` : ''}`;
}
function posterHtml(it, big) {
  const u = big ? bigUrl(it) : posterUrl(it), h = gInfo(it.genres[0]).h;
  return `<div class="poster${u ? ' has' : ''}" data-pk="${esc(it.key)}"${big ? ' data-big="1"' : ''} style="--h:${h};${u ? `--img:url('${cssu(u)}')` : ''}"><span class="pf">${gInfo(it.genres[0]).em}</span><span class="pt">${esc(it.title)}</span></div>`;
}
const inPlan = k => L().items.some(x => x.k === k);
function tile(r, i) {
  const { it, sc, total } = r, two = sc.length === 2, k = esc(it.key), hid = !!S.hidden[it.key];
  return `<article class="tile" data-act="open" data-k="${k}" style="--i:${Math.min(i, 20)}">
    <div class="pw">${posterHtml(it)}
      <span class="badge">${total}<small>%</small></span>
      ${allSeen(it.key) ? `<span class="seenmark" title="Ya la viste">${ic('check', 'sm')}</span>` : ''}
      <div class="peek"><span>${esc(it.syn || '')}</span></div>
      <div class="qa">
        <button data-act="plan-add" data-k="${k}" class="${inPlan(it.key) ? 'on' : ''}" title="${inPlan(it.key) ? 'Ya está en el maratón' : 'Añadir al maratón'}" aria-label="Añadir al maratón">${ic(inPlan(it.key) ? 'check' : 'plus', 'sm')}</button>
        <button data-act="save" data-k="${k}" class="${S.saved[it.key] ? 'on' : ''}" title="Guardar para después" aria-label="Guardar">${ic('bookmark', 'sm')}</button>
        <button data-act="${hid ? 'unhide' : 'hide'}" data-k="${k}" title="${hid ? 'Volver a mostrar' : 'No me interesa'}" aria-label="${hid ? 'Volver a mostrar' : 'No me interesa'}">${ic(hid ? 'shuffle' : 'x', 'sm')}</button>
      </div></div>
    <h3>${esc(it.title)}</h3><div class="meta">${metaHtml(it)}</div>
    ${two ? `<div class="pairline"><span>${esc(S.p[0].name)} ${sc[0]}</span><span>${esc(S.p[1].name)} ${sc[1]}</span></div>` : ''}
  </article>`;
}
const gridHtml = rs => rs.length ? `<div class="grid">${rs.map((r, i) => tile(r, i)).join('')}</div>` : '';

/* ---------- vistas ---------- */
function viewDiscover() {
  const ranked = rank(CAT), pool = ranked.filter(r => S.showSeen || !allSeen(r.it.key));
  const hero = pool[0], two = idxs().length === 2;
  const catOpts = [['Todo', 'cualquier cosa'], ['Películas', 'una película'], ['Series', 'una serie'], ['Anime', 'un anime'], ['Documentales', 'un documental']];
  const durOpts = [['any', 'lo que sea'], ['short', 'algo corto'], ['mid', 'una función normal']];
  const sel = (name, opts, cur, label) => `<select data-chg="${name}" aria-label="${label}">${opts.map(([v, t]) => `<option value="${v}"${v === cur ? ' selected' : ''}>${t}</option>`).join('')}</select>`;
  const moodRow = Object.keys(MOODS).map(m => `<button class="chip ${idxs().every(i => S.p[i].moods.includes(m)) ? 'on' : ''}" data-act="mood-today" data-m="${m}">${m}</button>`).join('');
  let h = `<p class="today">${two ? 'Esta noche queremos' : 'Esta noche quiero'} ver ${sel('cat', catOpts, S.cat, 'Qué quieres ver')} <span class="rest">que dure</span> ${sel('dur', durOpts, S.dur, 'Duración')}<span class="rest">, con ganas de</span></p>
    <div class="scroll-x">${moodRow}</div>`;
  if (idxs().every(i => !hasPrefs(S.p[i]))) h += `<div class="nudge"><span><b>Todavía no sé qué te gusta.</b> Marca tus géneros favoritos y el porcentaje de cada título se ajusta a ti${two ? ' y a tu pareja' : ''}.</span><button class="btn sm" data-act="prefs">Elegir géneros</button></div>`;
  if (hero) {
    const it = hero.it;
    h += `<section class="sunset"><div class="bg" data-bk="${esc(it.key)}"></div><div class="in">
      ${posterHtml(it)}<div><div class="kicker">${two ? `La mejor opción para ${esc(S.p[0].name)} y ${esc(S.p[1].name)}` : 'La mejor opción para hoy'}, ${hero.total}% de match</div>
      <h1>${esc(it.title)}</h1><div class="meta">${metaHtml(it)}${it.rating ? `<b>★ ${it.rating.toFixed(1)}</b>` : ''}<b>${it.genres.join(', ')}</b></div>
      <p class="syn">${esc(it.syn)}</p>
      <div class="row"><button class="btn" data-act="open" data-k="${esc(it.key)}">Ver detalles</button>
      <button class="btn ghost" data-act="plan-add" data-k="${esc(it.key)}">${ic(inPlan(it.key) ? 'check' : 'plus', 'sm')} ${inPlan(it.key) ? 'En tu maratón' : 'Al maratón'}</button>
      <button class="btn ghost" data-act="go-wheel">${ic('wheel', 'sm')} Dejarlo al azar</button></div></div></div></section>`;
  }
  /* estantes por ánimo: primero los que elegiste hoy, luego los demás */
  const SHELF = { 'Reír': 'Para reír', 'Adrenalina': 'Con adrenalina', 'Pensar': 'Para pensar', 'Romántico': 'Para enamorarse', 'Miedo': 'Para pasar miedo', 'Emotivo': 'Para emocionarse', 'Relax': 'Para desconectar', 'Aventura': 'De aventura' };
  const active = Object.keys(MOODS).filter(m => idxs().some(i => S.p[i].moods.includes(m)));
  const order = [...active, ...Object.keys(MOODS).filter(m => !active.includes(m))];
  const used = new Set(hero ? [hero.it.key] : []);
  let shelves = 0;
  for (const m of order) {
    if (shelves >= 3) break;
    const items = pool.filter(r => !used.has(r.it.key) && r.it.moods.includes(m)).slice(0, 10);
    if (items.length < 4) continue;
    items.forEach(r => used.add(r.it.key)); shelves++;
    h += `<section class="shelf"><h2 class="sec">${SHELF[m]}<small>${active.includes(m) ? 'lo que pediste hoy' : ''}</small></h2><div class="rail">${items.map((r, i) => tile(r, i)).join('')}</div></section>`;
  }
  const rest = pool.filter(r => !used.has(r.it.key));
  h += `<h2 class="sec">Todo lo demás <small>${rest.length} títulos</small><button class="chip ${S.showSeen ? 'on' : ''}" data-act="toggle-seen">Incluir las que ya vi</button></h2>`;
  const show = rest.slice(0, S.limit);
  h += show.length ? gridHtml(show) : `<div class="empty"><b>Nada con esta combinación</b>Cambia el formato o la duración, o quita algún “ni de broma” en Gustos.</div>`;
  if (rest.length > S.limit) h += `<p style="text-align:center;margin-top:24px"><button class="btn ghost" data-act="more">Ver más títulos</button></p>`;
  return h;
}

/* --- ruleta --- */
let wheelRot = -Math.PI / 2, spinning = false, wheelWin = null, bulbT = 0;
const wheelItems = () => S.wheel.keys.map(byKey).filter(Boolean);
function refill() {
  const w = S.wheel; let pool;
  if (w.pool === 'rec') pool = rank(CAT).filter(r => !allSeen(r.it.key)).slice(0, w.n * 3).map(r => r.it.key);
  else if (w.pool === 'all') pool = rank(CAT).map(r => r.it.key);
  else if (w.pool === 'saved') pool = Object.keys(S.saved).filter(byKey);
  else pool = L().items.map(x => x.k).filter(byKey);
  w.keys = shuffle(pool).slice(0, w.n); wheelWin = null;
}
function viewWheel() {
  const w = S.wheel;
  if (!w.keys.length && !w._init) { w._init = 1; refill(); }
  const cur = wheelItems();
  const pools = [['rec', 'Mis recomendadas'], ['saved', 'Guardadas'], ['plan', 'Mi maratón'], ['all', 'Todo el catálogo']];
  const res = wheelWin && byKey(wheelWin) ? resultHtml(byKey(wheelWin)) : '';
  return `<h2 class="sec first">Ruleta <small>Si no se deciden, que decida el azar.</small></h2>
  <div class="wheel-grid"><div>
    <div class="wheel-box"><div class="pointer" id="pointer"></div><canvas id="wheel" aria-label="Ruleta de títulos"></canvas><button class="hub" id="hub" data-act="spin" ${spinning || cur.length < 2 ? 'disabled' : ''}>GIRAR</button></div>
    <div id="res">${res}</div></div>
  <div>
    <div class="group"><h3>De dónde salen los títulos</h3><div class="chips">${pools.map(([v, t]) => `<button class="chip ${w.pool === v ? 'on' : ''}" data-act="pool" data-v="${v}">${t}</button>`).join('')}</div>
      <div class="row" style="align-items:center;margin-top:16px"><span>Cuántas opciones</span>
      <div class="stepper"><button data-act="wn" data-d="-1" aria-label="Menos opciones">−</button><b>${w.n}</b><button data-act="wn" data-d="1" aria-label="Más opciones">+</button></div>
      <button class="btn ghost sm" data-act="shuffle">${ic('shuffle', 'sm')} Mezclar</button></div></div>
    <div class="group"><h3>En la ruleta ahora (${cur.length})</h3>
      ${cur.length ? `<div class="chips">${cur.map(it => `<span class="slice"><span title="${esc(it.title)}">${esc(it.title)}</span><button data-act="slice-del" data-k="${esc(it.key)}" aria-label="Quitar ${esc(it.title)}">${ic('x', 'sm')}</button></span>`).join('')}</div>`
      : `<div class="muted">${w.pool === 'saved' ? 'No guardaste nada todavía. Usa el marcador en cualquier póster.' : w.pool === 'plan' ? 'Tu maratón está vacío. Añade títulos con el botón +.' : 'No hay títulos con tus filtros actuales.'}</div>`}
      <p class="hint">Quita los que no quieras antes de girar. Para meter uno concreto, ábrelo y elige “A la ruleta”.</p></div>
  </div></div>`;
}
function resultHtml(it) {
  const { total, sc } = scoresFor(it);
  return `<div class="result">${posterHtml(it)}<div><div class="kicker">Esta noche toca</div><h3>${esc(it.title)}</h3>
    <div class="meta">${metaHtml(it)}<b>${total}% de match</b>${sc.length === 2 ? `<b>${esc(S.p[0].name)} ${sc[0]}, ${esc(S.p[1].name)} ${sc[1]}</b>` : ''}</div>
    <div class="row"><button class="btn sm" data-act="plan-add" data-k="${esc(it.key)}">${ic(inPlan(it.key) ? 'check' : 'plus', 'sm')} ${inPlan(it.key) ? 'En el maratón' : 'Al maratón'}</button>
    <button class="btn ghost sm" data-act="open" data-k="${esc(it.key)}">Detalles</button>
    <button class="btn ghost sm" data-act="slice-del" data-k="${esc(it.key)}">Descartar</button></div></div></div>`;
}
const WCOL = [['#ffb487', '#2a1650'], ['#f08aa8', '#2a1650'], ['#b9a2ff', '#241046'], ['#ffd8a0', '#2a1650'], ['#9fd9d0', '#16303a'], ['#fff1e2', '#2a1650']];
function drawWheel() {
  const c = $('#wheel'); if (!c) return;
  const items = wheelItems(), dpr = Math.min(window.devicePixelRatio || 1, 2), s = c.clientWidth || 400;
  c.width = c.height = Math.round(s * dpr);
  const g = c.getContext('2d'); g.scale(dpr, dpr); g.clearRect(0, 0, s, s);
  const cs = getComputedStyle(document.body), deep = cs.getPropertyValue('--deep').trim() || '#1d1142';
  const cx = s / 2, cy = s / 2, ring = s / 2 - 2, R = s / 2 - Math.max(26, s * .06), n = items.length;
  g.beginPath(); g.arc(cx, cy, ring, 0, 7); g.fillStyle = deep; g.fill();
  const NB = 28; // bombillas del marco
  for (let i = 0; i < NB; i++) {
    const a = i * 2 * Math.PI / NB, x = cx + (ring - 11) * Math.cos(a), y = cy + (ring - 11) * Math.sin(a), on = (i + bulbT) % 2 === 0;
    g.beginPath(); g.arc(x, y, Math.max(4, s * .0115), 0, 7);
    g.shadowColor = on ? '#ffd8a0' : 'transparent'; g.shadowBlur = on ? 12 : 0; g.fillStyle = on ? '#fff0cf' : '#7a5a6e'; g.fill(); g.shadowBlur = 0;
  }
  if (!n) { g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fillStyle = '#17226a'; g.fill(); g.fillStyle = '#a3aee6'; g.font = '600 16px system-ui'; g.textAlign = 'center'; g.fillText('Sin títulos', cx, cy + s * .2); return; }
  const a = 2 * Math.PI / n;
  items.forEach((it, i) => {
    const st = wheelRot + i * a, idx = (n > 1 && i === n - 1 && i % 5 === 0) ? 5 : i % 5, [bg, fg] = WCOL[idx];
    g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, st, st + a); g.closePath(); g.fillStyle = bg; g.fill();
    g.strokeStyle = deep; g.lineWidth = 3; g.stroke();
    g.save(); g.translate(cx, cy); g.rotate(st + a / 2); g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillStyle = fg;
    const fs = Math.max(13, Math.min(22, s / (n > 8 ? 22 : 18)));
    g.font = `500 ${fs}px Fraunces,"Iowan Old Style",Georgia,serif`;
    const max = R * .62; let t = it.title; while (g.measureText(t).width > max && t.length > 4) t = t.slice(0, -2); if (t !== it.title) t = t.trimEnd() + '…';
    g.fillText(t, R - 16, 0); g.restore();
  });
  g.beginPath(); g.arc(cx, cy, R, 0, 7); g.strokeStyle = deep; g.lineWidth = 4; g.stroke();
}
function spin() {
  const items = wheelItems(); if (spinning) return;
  if (items.length < 2) { toast('Pon al menos 2 títulos en la ruleta'); return; }
  spinning = true; wheelWin = null; $('#hub').disabled = true; $('#res').innerHTML = '';
  const n = items.length, a = 2 * Math.PI / n, TAU = 2 * Math.PI;
  const w = Math.random() * n | 0, target = -Math.PI / 2 - (w + .5) * a + (Math.random() - .5) * a * .7;
  let delta = ((target - wheelRot) % TAU + TAU) % TAU; delta += TAU * (5 + (Math.random() * 3 | 0));
  const start = wheelRot, dur = 4800 + Math.random() * 1400, t0 = performance.now(); let last = -1;
  const idxAt = r => ((Math.floor((-Math.PI / 2 - r) / a) % n) + n) % n;
  (function frame(t) {
    const p = Math.min(1, (t - t0) / dur); wheelRot = start + delta * (1 - Math.pow(1 - p, 4));
    bulbT = Math.floor((t - t0) / (p < .8 ? 70 : 160)) % 2; drawWheel();
    const i = idxAt(wheelRot); if (i !== last) { last = i; const pt = $('#pointer'); if (pt) { pt.classList.remove('tick'); void pt.offsetWidth; pt.classList.add('tick'); } if (navigator.vibrate) navigator.vibrate(5); }
    if (p < 1) return requestAnimationFrame(frame);
    spinning = false; wheelWin = items[idxAt(wheelRot)].key; render(); confetti(); if (navigator.vibrate) navigator.vibrate([30, 40, 70]);
    const rb = $('#res'); if (rb) rb.scrollIntoView({ behavior: 'smooth', block: 'center' });
  })(t0);
}
function confetti() {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const c = $('#confetti'); c.width = innerWidth; c.height = innerHeight; const g = c.getContext('2d');
  const cols = ['#ffd8a0', '#ffb487', '#f08aa8', '#b9a2ff', '#fff1e2', '#9fd9d0'];
  const ps = Array.from({ length: 150 }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 240, y: innerHeight * .45, vx: (Math.random() - .5) * 15, vy: -Math.random() * 15 - 3, r: Math.random() * 6 + 3, c: cols[Math.random() * cols.length | 0], rot: Math.random() * 6, vr: (Math.random() - .5) * .4 }));
  const t0 = performance.now(); let prev = t0; (function loop(t) {
    const k = Math.min(3, (t - prev) / 16.7); prev = t; // normaliza por tiempo real
    g.clearRect(0, 0, c.width, c.height);
    ps.forEach(p => { p.vy += .38 * k; p.x += p.vx * k; p.y += p.vy * k; p.rot += p.vr * k; g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = p.c; g.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 1.6); g.restore(); });
    if (t - t0 < 2300) requestAnimationFrame(loop); else g.clearRect(0, 0, c.width, c.height);
  })(t0);
}

/* --- maratón / playlist --- */
function planCalc(l) {
  let t = toMin(S.start); const rows = l.items.map(x => { const it = byKey(x.k); if (!it) return null; const d = itemMin(it, x.eps); const s = t, e = t + d; t = e + S.gap; return { x, it, s, e, d }; }).filter(Boolean);
  const total = rows.reduce((a, r) => a + r.d, 0) + Math.max(0, rows.length - 1) * S.gap;
  return { rows, total, end: rows.length ? rows[rows.length - 1].e : toMin(S.start) };
}
const PREP = ['Palomitas y snacks', 'Bebidas', 'Mantas y cojines', 'Celulares en silencio', 'Luces bajas', 'Pausa cada 2 horas'];
function viewPlan() {
  const l = L(), { rows, total, end } = planCalc(l), two = idxs().length === 2;
  const sug = rank(CAT).filter(r => !allSeen(r.it.key) && !inPlan(r.it.key)).slice(0, 10);
  let h = `<h2 class="sec first">Maratón <small>Arma la función del día y mira a qué hora termina.</small></h2>
  <div class="plan-head"><div class="scroll-x" style="flex:1;min-width:0">${S.lists.map(x => `<button class="chip ${x.id === l.id ? 'on' : ''}" data-act="listsel" data-id="${x.id}">${esc(x.name)}${x.items.length ? ` (${x.items.length})` : ''}</button>`).join('')}
    <button class="chip" data-act="list-new">${ic('plus', 'sm')} Nueva lista</button></div>
    <button class="mini" data-act="list-rename" title="Renombrar" aria-label="Renombrar lista">${ic('edit', 'sm')}</button>
    <button class="mini del" data-act="list-del" title="Eliminar lista" aria-label="Eliminar lista">${ic('trash', 'sm')}</button></div>
  <div class="stats">
    <div class="stat"><small>Empieza a las</small><input type="time" value="${esc(S.start)}" data-chg="start" aria-label="Hora de inicio"></div>
    <div class="stat"><small>Descanso entre títulos</small><select data-chg="gap" aria-label="Descanso">${[0, 5, 10, 15, 20, 30].map(v => `<option value="${v}"${S.gap === v ? ' selected' : ''}>${v} min</option>`).join('')}</select></div>
    <div class="stat"><small>Dura en total</small><b>${rows.length ? fmtDur(total) : 'nada aún'}</b></div>
    <div class="stat"><small>Termina a las</small><b>${rows.length ? clock(end) : '--:--'}</b></div></div>
  <div class="group"><h3>${two ? '¿Cuánto tiempo tienen?' : '¿Cuánto tiempo tienes?'}</h3>
    <div class="chips">${[2, 4, 6, 8, 10].map(x => `<button class="chip" data-act="autofill" data-h="${x}">${x} horas</button>`).join('')}<button class="chip" data-act="plan-clear">${ic('trash', 'sm')} Vaciar lista</button></div>
    <p class="hint">Lleno la lista con lo que mejor encaja con ${two ? 'los dos' : 'tus gustos'} y las ganas de hoy, sin repetir el mismo género más de dos veces.</p></div>`;
  if (!rows.length) h += `<div class="empty"><b>Tu maratón está vacío</b>Toca + en cualquier póster, pide una ruleta con tu lista, o dime cuánto tiempo tienes y lo armo yo.</div>`;
  else {
    h += `<div class="rows">${rows.map((r, i) => `<div class="prow" style="--i:${i}">
      <div class="stub"><b>${clock(r.s).slice(0, 5)}</b><small>hasta ${clock(r.e).slice(0, 5)}${r.e >= 1440 ? ' (día siguiente)' : ''}</small></div>
      <div class="main">${posterHtml(r.it)}<div class="info" data-act="open" data-k="${esc(r.it.key)}"><h4>${esc(r.it.title)}</h4>
        <div class="meta">${metaHtml(r.it)}<b>${fmtDur(r.d)}</b></div>
        ${r.it.movie ? '' : `<div class="eps" data-noopen>Episodios <button data-act="eps" data-i="${i}" data-d="-1" aria-label="Un episodio menos">−</button><b>${r.x.eps}</b><button data-act="eps" data-i="${i}" data-d="1" aria-label="Un episodio más">+</button> de ${r.it.epMin || 45} min</div>`}</div></div>
      <div class="ctl"><button class="mini" data-act="mv" data-i="${i}" data-d="-1" ${i === 0 ? 'disabled' : ''} title="Subir" aria-label="Subir">${ic('up', 'sm')}</button>
        <button class="mini" data-act="mv" data-i="${i}" data-d="1" ${i === rows.length - 1 ? 'disabled' : ''} title="Bajar" aria-label="Bajar">${ic('down', 'sm')}</button>
        <button class="mini ${allSeen(r.it.key) ? 'on' : ''}" data-act="${allSeen(r.it.key) ? 'unseen' : 'seen'}" data-k="${esc(r.it.key)}" title="${allSeen(r.it.key) ? 'Ya la viste' : 'Marcar como vista'}" aria-label="Marcar como vista">${ic('check', 'sm')}</button>
        <button class="mini del" data-act="rm" data-i="${i}" title="Quitar del maratón" aria-label="Quitar">${ic('x', 'sm')}</button></div></div>`).join('')}</div>
      <div class="row" style="margin-top:18px"><button class="btn" data-act="copy">${ic('copy', 'sm')} Copiar plan</button>${navigator.share ? `<button class="btn ghost" data-act="share">${ic('share', 'sm')} Compartir</button>` : ''}
      <button class="btn ghost" data-act="plan-wheel">${ic('wheel', 'sm')} Ruleta con mi maratón</button></div>`;
  }
  if (sug.length) h += `<h2 class="sec">Para sumar a la función</h2><div class="grid">${sug.slice(0, 6).map((r, i) => tile(r, i)).join('')}</div>`;
  h += `<h2 class="sec">Antes de empezar</h2><div class="checks">${PREP.map((t, i) => `<label class="check ${S.prep[i] ? 'done' : ''}"><input type="checkbox" data-chg="prep" data-i="${i}" ${S.prep[i] ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  return h;
}
function planText() {
  const l = L(), { rows, total, end } = planCalc(l);
  return `${l.name}: de ${clock(toMin(S.start))} a ${clock(end)} (${fmtDur(total)})\n` + rows.map((r, i) => `${i + 1}. ${clock(r.s)}  ${r.it.title}${r.it.movie ? '' : ` (${r.x.eps} ep.)`}, ${fmtDur(r.d)}`).join('\n') + '\n\nHecho con Marquesina';
}

/* --- biblioteca --- */
function viewLibrary() {
  const subs = [['saved', 'Guardadas'], ['seen', 'Vistas'], ['liked', 'Me gustaron'], ['hidden', 'Ocultas']];
  const keys = S.lib === 'saved' ? Object.keys(S.saved) : S.lib === 'seen' ? Object.keys(S.seen).filter(k => seenBy(k).length) : S.lib === 'hidden' ? Object.keys(S.hidden) : [...new Set(idxs().flatMap(i => S.p[i].liked))];
  const rs = keys.map(byKey).filter(Boolean).map(scoresFor);
  const msg = { saved: 'Guarda títulos con el marcador para tenerlos aquí.', seen: 'Cuando marques algo como visto, aparece aquí.', liked: 'Dale “Me gusta” a lo que disfrutaste y afinas tus recomendaciones.', hidden: 'Los títulos que marcas con la X salen de tus recomendaciones y se guardan aquí.' }[S.lib];
  return `<h2 class="sec first">Biblioteca</h2><div class="chips" style="margin-bottom:22px">${subs.map(([v, t]) => `<button class="chip ${S.lib === v ? 'on' : ''}" data-act="lib" data-v="${v}">${t}</button>`).join('')}</div>`
    + (rs.length ? gridHtml(rs) : `<div class="empty"><b>Aquí no hay nada todavía</b>${msg}</div>`);
}

/* --- búsqueda --- */
function viewSearch() {
  const q = SR.q.trim(), nq = norm(q);
  const local = CAT.filter(it => norm(it.title).includes(nq) || norm(ORIG[it.title] || '').includes(nq)).map(scoresFor);
  let h = `<h2 class="sec first">Resultados para “${esc(q)}”</h2>`;
  if (local.length) h += `<h2 class="sec" style="font-size:22px;margin-top:10px">Ya en Marquesina</h2>${gridHtml(local)}`;
  h += `<h2 class="sec" style="font-size:22px">En internet ${SR.loading ? '<span class="spin"></span>' : ''}</h2>`;
  if (SR.err) h += `<div class="empty">${esc(SR.err)}</div>`;
  else if (!SR.loading && !SR.ext.length) h += `<div class="empty"><b>No encontré nada</b>Prueba con otro nombre o escríbelo en inglés.</div>`;
  const ext = SR.ext.filter(e => !local.some(l => nn(l.it.title) === nn(e.title) || nn(ORIG[l.it.title] || '') === nn(e.title)));
  h += `<div class="reslist">${ext.map((it, i) => `<article class="res" style="--i:${i}">${posterHtml(it)}<div><h4>${esc(it.title)}</h4>
    <div class="meta">${metaHtml(it)}${it.rating ? `<b>★ ${it.rating.toFixed(1)}</b>` : ''}</div>
    <p>${esc(it.syn || 'Sin descripción disponible.')}</p>
    <div class="row"><button class="btn sm" data-act="ext-open" data-k="${esc(it.key)}">Ver detalles</button>
    <button class="btn ghost sm" data-act="ext-plan" data-k="${esc(it.key)}">${ic('plus', 'sm')} Al maratón</button>
    <button class="btn ghost sm" data-act="ext-save" data-k="${esc(it.key)}" aria-label="Guardar">${ic('bookmark', 'sm')}</button></div></div></article>`).join('')}</div>`;
  if (!S.tmdb) h += `<p class="hint" style="margin-top:18px">Resultados de Wikipedia y TVMaze. Para fotos y datos más precisos, agrega una clave gratuita de TMDB en <a href="#" data-act="prefs" style="color:var(--bulb)">Gustos, sección Ajustes</a>.</p>`;
  return h;
}

/* ---------- hojas ---------- */
function detailHtml(it) {
  const m = MEDIA[it.key] || {}, two = idxs().length === 2, { sc, total } = scoresFor(it);
  const desc = m.desc || it.syn || 'Sin descripción disponible.';
  const likeBtns = idxs().map(i => `<button class="btn ghost ${S.p[i].liked.includes(it.key) ? 'on' : ''}" data-act="like" data-k="${esc(it.key)}" data-p="${i}">${ic('thumb', 'sm')} ${two ? esc(S.p[i].name) : 'Me gusta'}</button>`).join('');
  const isSeen = allSeen(it.key);
  const shared = two ? it.genres.filter(g => S.p[0].likes.includes(g) && S.p[1].likes.includes(g)) : [];
  return `<button class="close" data-act="close" aria-label="Cerrar">${ic('x')}</button>
  <div class="detail">${posterHtml(it, true)}<div>
    <h2>${esc(it.title)}</h2><div class="meta">${metaHtml(it)}${(it.rating || m.rating) ? `<b>★ ${(it.rating || m.rating).toFixed(1)}</b>` : ''}</div>
    <div class="tags">${it.anime ? '<span class="tag k">Anime</span>' : ''}${it.genres.map(g => `<span class="tag">${g}</span>`).join('')}${it.moods.slice(0, 3).map(x => `<span class="tag k">${x}</span>`).join('')}</div>
    <div class="match"><div><small>${two ? 'Match pareja' : 'Match'}</small><b>${total}%</b></div>${two ? sc.map((s, i) => `<div><small>${esc(S.p[i].name)}</small><b>${s}%</b></div>`).join('') : ''}</div>
    ${shared.length ? `<div class="src" style="color:var(--like)">Les gusta a los dos: ${shared.join(', ')}</div>` : ''}
    <div class="desc">${esc(desc)}</div>
    <div class="src">${UI.loading === it.key ? '<span class="spin"></span> Buscando más información…' : (m.src ? 'Descripción y foto: ' + esc(m.src) : '')}</div>
    <div class="acts"><button class="btn" data-act="plan-add" data-k="${esc(it.key)}">${ic(inPlan(it.key) ? 'check' : 'plus')} ${inPlan(it.key) ? 'En el maratón' : 'Al maratón'}</button>
      <button class="btn ghost ${S.saved[it.key] ? 'on' : ''}" data-act="save" data-k="${esc(it.key)}">${ic('bookmark')} ${S.saved[it.key] ? 'Guardada' : 'Guardar'}</button>
      <button class="btn ghost ${isSeen ? 'on' : ''}" data-act="${isSeen ? 'unseen' : 'seen'}" data-k="${esc(it.key)}">${ic('check')} ${isSeen ? 'Vista' : (two ? 'La vimos' : 'Ya la vi')}</button>
      ${likeBtns}
      <button class="btn ghost" data-act="wheel-add" data-k="${esc(it.key)}">${ic('wheel')} A la ruleta</button></div></div></div>`;
}
function prefsHtml() {
  const two = idxs().length === 2;
  const col = i => {
    const p = S.p[i], c = i === 0 ? 'var(--blue)' : 'var(--pink)';
    return `<div class="pc p${i}"><div class="ph"><span class="dot" style="background:${c}"></span><input value="${esc(p.name)}" data-chg="name" data-i="${i}" maxlength="20" aria-label="Nombre"></div>
      <span class="lbl" style="margin-top:4px">Géneros</span><div class="chips">${Object.keys(GENRES).map(g => { const st = p.likes.includes(g) ? 'like' : p.vetos.includes(g) ? 'veto' : ''; return `<button class="chip ${st}" data-act="genre" data-p="${i}" data-g="${g}">${g}${st === 'like' ? ' ✓' : st === 'veto' ? ' ✕' : ''}</button>`; }).join('')}</div>
      <div class="hint">1 toque = me gusta · 2 = ni de broma (se excluye) · 3 = neutral</div>
      <span class="lbl">¿Qué ganas tienes hoy?</span><div class="chips">${Object.keys(MOODS).map(m => `<button class="chip ${p.moods.includes(m) ? 'on' : ''}" data-act="mood" data-p="${i}" data-m="${m}">${m}</button>`).join('')}</div></div>`;
  };
  return `<button class="close" data-act="close" aria-label="Cerrar">${ic('x')}</button><div class="prefs"><h2>Mis gustos</h2>
    <div class="muted">${two ? 'Cada quien marca lo suyo; busco lo que les guste a los dos.' : 'Marca lo que te gusta y lo que no. Todo se guarda en este dispositivo.'}</div>
    <div class="pcols ${two ? 'two' : ''}">${idxs().map(col).join('')}</div>
    <span class="lbl" style="margin-top:22px">Ajustes</span>
    <div class="pc"><div style="font-weight:700;margin-bottom:4px">Clave de TMDB (opcional)</div>
      <input class="field" type="password" placeholder="Pega aquí tu API key (v3) o token (v4)" value="${esc(S.tmdb)}" data-chg="tmdb" autocomplete="off">
      <div class="hint">Mejora fotos, descripciones en español y géneros en la búsqueda. Es gratis en themoviedb.org → Ajustes → API. Se guarda solo en este dispositivo.</div>
      <div style="margin-top:12px"><button class="btn ghost sm" data-act="clear-cache">Borrar fotos en caché</button> <button class="btn ghost sm" data-act="reset">Reiniciar todo</button></div></div>
    <div class="sticky-foot"><button class="btn" style="width:100%;justify-content:center" data-act="close">Listo</button></div></div>`;
}
function renderSheet() {
  const box = $('#sheet'); let html = '', cls = '', cur = null;
  if (UI.sheet === 'detail' && byKey(UI.key)) { html = detailHtml(byKey(UI.key)); cls = 'modal'; cur = 'd' + UI.key; }
  else if (UI.sheet === 'prefs') { html = prefsHtml(); cls = 'drawer'; cur = 'prefs'; }
  if (!html) { box.innerHTML = ''; UI.shownSheet = null; return; }
  const prev = $('.sh', box), top = prev ? prev.scrollTop : 0, isNew = UI.shownSheet !== cur;
  box.innerHTML = `<div class="ov" data-act="close" style="${isNew ? '' : 'animation:none'}"></div><div class="sh ${cls}" role="dialog" aria-modal="true" style="${isNew ? '' : 'animation:none'}">${html}</div>`;
  if (!isNew) $('.sh', box).scrollTop = top;
  UI.shownSheet = cur;
}

/* ---------- render principal ---------- */
const TABS = [['discover', 'Descubrir', 'compass'], ['wheel', 'Ruleta', 'wheel'], ['plan', 'Maratón', 'list'], ['library', 'Biblioteca', 'lib']];
function renderChrome() {
  const planN = L().items.length;
  $('#dtabs').innerHTML = TABS.map(([v, t, i]) => `<button class="${S.tab === v && SR.q.trim().length < 2 ? 'on' : ''}" data-act="tab" data-v="${v}">${ic(i, 'sm')}${t}${v === 'plan' && planN ? ` <small>(${planN})</small>` : ''}</button>`).join('');
  $('#btabs').innerHTML = TABS.map(([v, t, i]) => `<button class="${S.tab === v && SR.q.trim().length < 2 ? 'on' : ''}" data-act="tab" data-v="${v}">${ic(i)}<span>${t}${v === 'plan' && planN ? ' ' + planN : ''}</span></button>`).join('');
  $('#modeSeg').classList.toggle('couple', S.mode === 'pareja');
  document.body.dataset.mode = S.mode;
  const th = $('meta[name=theme-color]'); if (th) th.content = S.mode === 'pareja' ? '#3a1556' : '#1f1347';
  $$('#modeSeg button').forEach(b => b.classList.toggle('on', b.dataset.v === S.mode));
  $('#prefsDot').classList.toggle('hide', idxs().every(i => hasPrefs(S.p[i])));
  $('#searchForm').classList.toggle('has', !!SR.q);
}
function render() {
  const searching = SR.q.trim().length >= 2;
  const view = $('#view');
  const html = searching ? viewSearch() : { discover: viewDiscover, wheel: viewWheel, plan: viewPlan, library: viewLibrary }[S.tab]();
  view.className = UI.anim ? 'view anim' : 'view';
  view.innerHTML = html + `<footer class="foot">Valoraciones aproximadas. Fotos y textos de Wikipedia, TVMaze y TMDB (este producto usa la API de TMDB pero no está avalado ni certificado por TMDB).</footer>`;
  UI.anim = false;
  renderChrome(); renderSheet();
  document.body.classList.toggle('lock', !!UI.sheet);
  hydrate();
  if (S.tab === 'wheel' && !searching) requestAnimationFrame(drawWheel);
}

/* ---------- eventos ---------- */
let undoFn = null;
function toast(t, undo) {
  const e = $('#toast'); undoFn = undo || null;
  e.innerHTML = `<span>${esc(t)}</span>${undo ? '<button data-act="undo">Deshacer</button>' : ''}`;
  e.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => { e.classList.remove('show'); undoFn = null; }, undo ? 5500 : 2000);
}
const toggle = (arr, v) => { const i = arr.indexOf(v); i < 0 ? arr.push(v) : arr.splice(i, 1); };
function addPlan(k, quiet) {
  const it = byKey(k); if (!it) return; stash(it); const l = L();
  if (l.items.some(x => x.k === k)) { if (!quiet) toast('Ya está en ' + l.name); return false; }
  l.items.push({ k, eps: it.movie ? 0 : 2 }); if (!quiet) toast('Añadida a ' + l.name); return true;
}
const ANIM = new Set(['tab', 'mode', 'cat', 'lib', 'pool', 'shuffle', 'wn', 'listsel', 'autofill', 'clearq', 'go-wheel', 'plan-wheel', 'slice-del']);

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  if (e.target.closest('[data-noopen]') && b.dataset.act === 'open') return;
  const a = b.dataset.act, k = b.dataset.k, pi = +b.dataset.p, i = +b.dataset.i, d = +b.dataset.d;
  if (a === 'prefs') e.preventDefault();
  if (spinning && a !== 'spin') return;
  if (ANIM.has(a)) UI.anim = true;
  switch (a) {
    case 'tab': S.tab = b.dataset.v; SR.q = ''; $('#q').value = ''; UI.sheet = null; window.scrollTo({ top: 0 }); break;
    case 'mode': S.mode = b.dataset.v; S.limit = 24; if (S.tab === 'wheel') refill(); break;
    case 'prefs': UI.sheet = 'prefs'; break;
    case 'close': UI.sheet = null; break;
    case 'open': UI.sheet = 'detail'; UI.key = k; ensureDetails(byKey(k)); break;
    case 'ext-open': { const it = SR.ext.find(x => x.key === k); if (it) { stash(it); UI.sheet = 'detail'; UI.key = k; ensureDetails(it); } break; }
    case 'ext-plan': { const it = SR.ext.find(x => x.key === k); if (it) { stash(it); addPlan(k); } break; }
    case 'ext-save': { const it = SR.ext.find(x => x.key === k); if (it) { stash(it); S.saved[k] = 1; toast('Guardada en tu biblioteca'); } break; }
    case 'cat': S.cat = b.dataset.v; S.limit = 24; break;
    case 'toggle-seen': S.showSeen = !S.showSeen; break;
    case 'more': S.limit += 24; break;
    case 'mood-today': { const on = idxs().every(x => S.p[x].moods.includes(b.dataset.m)); idxs().forEach(x => { const m = S.p[x].moods, j = m.indexOf(b.dataset.m); if (on) m.splice(j, 1); else if (j < 0) m.push(b.dataset.m); }); break; }
    case 'genre': { const p = S.p[pi], g = b.dataset.g; if (p.likes.includes(g)) { p.likes.splice(p.likes.indexOf(g), 1); p.vetos.push(g); } else if (p.vetos.includes(g)) p.vetos.splice(p.vetos.indexOf(g), 1); else p.likes.push(g); break; }
    case 'mood': toggle(S.p[pi].moods, b.dataset.m); break;
    case 'like': { const p = S.p[pi], it = byKey(k), on = !p.liked.includes(k); stash(it); toggle(p.liked, k); it.genres.forEach(g => p.learn[g] = Math.max(0, (p.learn[g] || 0) + (on ? 1 : -1))); toast(on ? `Anotado: más como “${it.title}” para ${p.name}` : 'Quitado'); break; }
    case 'save': { const it = byKey(k); if (S.saved[k]) delete S.saved[k]; else { stash(it); S.saved[k] = 1; toast('Guardada'); } break; }
    case 'seen': { stash(byKey(k)); S.seen[k] = idxs().slice(); toast('Marcada como vista'); break; }
    case 'unseen': { const cur = seenBy(k).filter(x => !idxs().includes(x)); cur.length ? S.seen[k] = cur : delete S.seen[k]; break; }
    case 'lib': S.lib = b.dataset.v; break;
    case 'plan-add': addPlan(k); break;
    case 'wheel-add': { stash(byKey(k)); if (!S.wheel.keys.includes(k)) S.wheel.keys.push(k); S.wheel.n = Math.max(S.wheel.n, S.wheel.keys.length); wheelWin = null; toast('Añadida a la ruleta'); break; }
    /* ruleta */
    case 'go-wheel': S.tab = 'wheel'; S.wheel.pool = 'rec'; refill(); window.scrollTo({ top: 0 }); break;
    case 'plan-wheel': S.tab = 'wheel'; S.wheel.pool = 'plan'; refill(); window.scrollTo({ top: 0 }); break;
    case 'pool': S.wheel.pool = b.dataset.v; refill(); break;
    case 'wn': S.wheel.n = Math.max(3, Math.min(12, S.wheel.n + d)); refill(); break;
    case 'shuffle': refill(); break;
    case 'slice-del': S.wheel.keys = S.wheel.keys.filter(x => x !== k); if (wheelWin === k) wheelWin = null; break;
    case 'spin': spin(); return;
    /* maratón */
    case 'listsel': S.active = +b.dataset.id; break;
    case 'list-new': { const n = prompt('Nombre del nuevo maratón', 'Maratón ' + (S.lists.length + 1)); if (n) { const id = Date.now(); S.lists.push({ id, name: n.trim().slice(0, 30), items: [] }); S.active = id; } break; }
    case 'list-rename': { const n = prompt('Nuevo nombre', L().name); if (n) L().name = n.trim().slice(0, 30); break; }
    case 'list-del': { if (confirm(`¿Eliminar “${L().name}”?`)) { S.lists = S.lists.filter(x => x.id !== L().id); if (!S.lists.length) S.lists = [{ id: 1, name: 'Mi maratón', items: [] }]; S.active = S.lists[0].id; } break; }
    case 'plan-clear': { const l = L(), old = l.items.slice(); if (!old.length) return; l.items = []; toast('Vacié ' + l.name, () => { l.items = old; save(); render(); }); break; }
    case 'rm': { const l = L(), [gone] = l.items.splice(i, 1), at = i; if (gone) toast('Quité “' + (byKey(gone.k) || {}).title + '”', () => { l.items.splice(at, 0, gone); save(); render(); }); break; }
    case 'hide': { const it = byKey(k); S.hidden[k] = 1; stash(it); toast('Ya no verás “' + it.title + '”', () => { delete S.hidden[k]; save(); render(); }); break; }
    case 'unhide': delete S.hidden[k]; toast('Vuelve a aparecer en tus recomendaciones'); break;
    case 'undo': if (undoFn) { const f = undoFn; undoFn = null; $('#toast').classList.remove('show'); f(); } return;
    case 'mv': { const it = L().items, j = i + d; if (j >= 0 && j < it.length) [it[i], it[j]] = [it[j], it[i]]; break; }
    case 'eps': { const x = L().items[i]; x.eps = Math.max(1, Math.min(30, (x.eps || 2) + d)); break; }
    case 'autofill': {
      const cap = +b.dataset.h * 60, l = L(); let used = planCalc(l).total; const used_g = {}; let added = 0;
      for (const r of rank(CAT)) {
        if (l.items.length >= 14) break; if (allSeen(r.it.key) || inPlan(r.it.key)) continue;
        const dd = itemMin(r.it, 2) + (l.items.length ? S.gap : 0), g = r.it.genres[0];
        if (used + dd > cap * 1.05 || (used_g[g] || 0) >= 2) continue;
        l.items.push({ k: r.it.key, eps: r.it.movie ? 0 : 2 }); used += dd; used_g[g] = (used_g[g] || 0) + 1; added++;
      }
      toast(added ? `Añadí ${added} títulos` : 'No encontré nada que quepa'); break;
    }
    case 'copy': (navigator.clipboard ? navigator.clipboard.writeText(planText()) : Promise.reject()).then(() => toast('Plan copiado'), () => toast('No pude copiar')); return;
    case 'share': navigator.share({ title: L().name, text: planText() }).catch(() => { }); return;
    case 'clearq': SR.q = ''; SR.ext = []; $('#q').value = ''; break;
    case 'clear-cache': MEDIA = {}; try { localStorage.removeItem('marquesina-media'); } catch (er) { } toast('Caché borrada'); break;
    case 'reset': if (confirm('¿Borrar gustos, vistas, guardadas y maratones?')) { S = fresh(); wheelWin = null; UI.sheet = null; } else return; break;
    default: return;
  }
  save(); render();
});
document.addEventListener('change', e => {
  const t = e.target, c = t.dataset.chg; if (!c) return;
  if (c === 'dur') { S.dur = t.value; S.limit = 24; UI.anim = true; }
  else if (c === 'cat') { S.cat = t.value; S.limit = 24; UI.anim = true; }
  else if (c === 'start') S.start = t.value || '20:00';
  else if (c === 'gap') S.gap = +t.value;
  else if (c === 'prep') S.prep[+t.dataset.i] = t.checked;
  else if (c === 'name') S.p[+t.dataset.i].name = t.value.trim() || (t.dataset.i === '0' ? 'Yo' : 'Mi novia');
  else if (c === 'tmdb') { S.tmdb = t.value.trim(); MEDIA = {}; try { localStorage.removeItem('marquesina-media'); } catch (er) { } toast(S.tmdb ? 'Clave guardada' : 'Clave quitada'); }
  save(); render();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && UI.sheet) { UI.sheet = null; render(); } });
$('#q').addEventListener('input', e => { SR.q = e.target.value; $('#searchForm').classList.toggle('has', !!SR.q); if (SR.q.trim().length < 2) { SR.ext = []; render(); } else runSearch(false); });
$('#searchForm').addEventListener('submit', e => { e.preventDefault(); SR.q = $('#q').value; runSearch(true); $('#q').blur(); });
window.addEventListener('resize', () => { if (S.tab === 'wheel') drawWheel(); });
/* la barra superior se esconde al bajar y vuelve al subir */
let lastY = 0;
window.addEventListener('scroll', () => {
  const y = window.scrollY, top = $('.top');
  if (y > lastY + 6 && y > 140 && !UI.sheet) top.classList.add('away'); else if (y < lastY - 6 || y < 60) top.classList.remove('away');
  lastY = y;
}, { passive: true });
/* las bombillas de la ruleta parpadean despacio mientras esperas */
if (!matchMedia('(prefers-reduced-motion:reduce)').matches) setInterval(() => { if (!spinning && !document.hidden && $('#wheel')) { bulbT = (bulbT + 1) % 2; drawWheel(); } }, 600);

/* ---------- arranque ---------- */
$$('[data-ic]').forEach(el => el.innerHTML = ic(el.dataset.ic));
render();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });
