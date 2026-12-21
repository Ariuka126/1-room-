// Ulaanbaatar 1-room homes: renders data/listings.json as filterable cards.
const T = {
  en: {
    kicker: 'Family property search', title: 'Ulaanbaatar 1-room homes',
    sub: 'One-room homes for sale, picked for buying, renovating and renting out.',
    verdict: 'Verdict', district: 'District', size: 'Size', maxPrice: 'Max price', sort: 'Sort by',
    calc: 'Profit calculator', rent: 'Monthly rent (₮)', reno: 'Renovation cost (₮)',
    calcNote: 'Profit = rent × 0.9 − ₮100,000 for vacancy and fees. Homes that are new or already renovated skip the renovation cost.',
    profit: 'Profit / month', payback: 'Payback', map: 'Map', listing: 'Listing', photo: 'Tap to see photo',
    updated: d => `From unegui.mn · updated ${d} · checked every evening at 7 PM`,
    empty: 'No homes match these filters.',
    foot: 'Rent and renovation are estimates, not quotes. Map links point to the area, not the exact door. Check the papers and the building before you buy.',
    all: 'All', check: 'Check first', maybe: 'Maybe', skip: 'Skip', any: 'Any size',
    sPay: 'Fastest payback', sPrice: 'Lowest price', sPpm: 'Lowest price per m²',
    yrs: 'yrs', mo: '/ mo', unknownSize: 'size not given',
    count: (n, total) => `Showing ${n} of ${total} homes`,
    toLight: 'Switch to light mode', toDark: 'Switch to dark mode'
  },
  mn: {
    kicker: 'Гэр бүлийн үл хөдлөх хайлт', title: 'Улаанбаатарын 1 өрөө байрнууд',
    sub: 'Худалдаж аваад, засаад, түрээслэхэд тохирох 1 өрөө байрнууд.',
    verdict: 'Дүгнэлт', district: 'Дүүрэг', size: 'Талбай', maxPrice: 'Дээд үнэ', sort: 'Эрэмбэлэх',
    calc: 'Ашгийн тооцоолуур', rent: 'Сарын түрээс (₮)', reno: 'Засварын зардал (₮)',
    calcNote: 'Ашиг = түрээс × 0.9 − 100,000₮ (сул зогсолт, төлбөр). Шинэ эсвэл засвартай байранд засварын зардал тооцохгүй.',
    profit: 'Сарын ашиг', payback: 'Нөхөгдөх', map: 'Газрын зураг', listing: 'Зар', photo: 'Зураг харах',
    updated: d => `unegui.mn · ${d}-нд шинэчилсэн · орой бүр 19:00 цагт шалгана`,
    empty: 'Шүүлтүүрт тохирох байр алга.',
    foot: 'Түрээс ба засварын зардал таамаг. Газрын зураг байршлыг ойролцоогоор заана. Худалдан авахаас өмнө бичиг баримт, барилгыг шалгаарай.',
    all: 'Бүгд', check: 'Эхэлж үзэх', maybe: 'Магадгүй', skip: 'Алгасах', any: 'Бүх хэмжээ',
    sPay: 'Хурдан нөхөгдөх', sPrice: 'Хямд үнэ', sPpm: 'м² үнэ хямд',
    yrs: 'жил', mo: '/ сар', unknownSize: 'талбай тодорхойгүй',
    count: (n, total) => `${total} байраас ${n}-г харуулж байна`,
    toLight: 'Цайвар горим', toDark: 'Харанхуй горим'
  }
};
const DISTRICTS = {
  bz: { en: 'Bayanzurkh', mn: 'Баянзүрх' }, ku: { en: 'Khan-Uul', mn: 'Хан-Уул' },
  sh: { en: 'Songinokhairkhan', mn: 'Сонгинохайрхан' }, ch: { en: 'Chingeltei', mn: 'Чингэлтэй' },
  bg: { en: 'Bayangol', mn: 'Баянгол' }, sb: { en: 'Sukhbaatar', mn: 'Сүхбаатар' }
};

const store = {
  get(k, d) { try { return localStorage.getItem(k) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage unavailable */ } }
};

const state = {
  lang: store.get('lang', 'en'), theme: store.get('theme', 'dark'),
  verdict: 'all', dist: 'all', minSize: 0, maxPrice: null, sort: 'payback',
  rent: 1300000, reno: 15000000
};
let data = { updated: '', listings: [] };

const $ = id => document.getElementById(id);
const round = (x, d = 2) => Math.round(x * 10 ** d) / 10 ** d;
const money = m => state.lang === 'mn' ? `${round(m)} сая ₮` : `₮${round(m)}M`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function compute(l) {
  const profit = state.rent * 0.9 - 100000;
  const cost = l.price + (l.needsRenovation ? state.reno : 0);
  return { profit, payback: profit > 0 ? cost / (profit * 12) : Infinity, ppm: l.size ? l.price / l.size : Infinity };
}

function cardHtml(l, t) {
  const c = compute(l);
  const d = DISTRICTS[l.district]?.[state.lang] ?? '';
  const size = l.size ? `${l.size} m²` : t.unknownSize;
  const ppm = isFinite(c.ppm) ? (state.lang === 'mn' ? `м² ${money(c.ppm / 1e6)}` : `${money(c.ppm / 1e6)} / m²`) : '';
  // unegui.mn sends a small logo instead of the photo when it is shown on another site,
  // so drop any image that comes back logo-sized and let the box link to the real photo.
  const img = l.photo ? `<img src="${esc(l.photo)}" alt="" loading="lazy" referrerpolicy="no-referrer" onload="if(this.naturalWidth<300)this.remove()" onerror="this.remove()">` : '';
  const photo = l.photo
    ? `<a class="photo" href="${esc(l.photo)}" target="_blank" rel="noopener noreferrer"><span>📷 ${esc(t.photo)}</span>${img}</a>`
    : `<div class="photo"></div>`;
  return `<article class="card">
  ${photo}
  <div class="body">
    <div class="row"><span class="badge ${l.verdict}">${esc(t[l.verdict])}</span><span class="small muted">${esc(ppm)}</span></div>
    <div class="price">${esc(money(l.price / 1e6))}</div>
    <div class="meta">${esc(size)} · ${esc(d)}</div>
    <div class="area">${esc(l.area)}</div>
    <div class="nums">
      <div><span>${esc(t.profit)}</span><span>${c.profit > 0 ? esc(money(c.profit / 1e6) + ' ' + t.mo) : '—'}</span></div>
      <div><span>${esc(t.payback)}</span><span>${isFinite(c.payback) ? esc(round(c.payback, 1) + ' ' + t.yrs) : '—'}</span></div>
    </div>
    <div class="actions">
      ${l.map ? `<a class="btn primary" href="${esc(l.map)}" target="_blank" rel="noopener"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>${esc(t.map)}</a>` : ''}
      <a class="btn ghost" href="${esc(l.link)}" target="_blank" rel="noopener">${esc(t.listing)}</a>
    </div>
  </div>
</article>`;
}

function fillSelect(el, opts, value) {
  el.innerHTML = opts.map(o => `<option value="${esc(o.v)}">${esc(o.label)}</option>`).join('');
  el.value = String(value);
}

function renderControls() {
  const t = T[state.lang];
  document.documentElement.lang = state.lang;
  document.documentElement.dataset.theme = state.theme;
  $('theme').setAttribute('aria-label', state.theme === 'dark' ? t.toLight : t.toDark);
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === state.lang)));
  document.querySelectorAll('[data-t]').forEach(el => { const v = t[el.dataset.t]; if (typeof v === 'string') el.textContent = v; });
  $('pills').innerHTML = ['all', 'check', 'maybe', 'skip'].map(v =>
    `<button type="button" data-verdict="${v}" aria-pressed="${state.verdict === v}">${esc(t[v])}</button>`).join('');
  const used = [...new Set(data.listings.map(l => l.district))].filter(k => DISTRICTS[k]);
  fillSelect($('f-dist'), [{ v: 'all', label: t.all }, ...used.map(k => ({ v: k, label: DISTRICTS[k][state.lang] }))], state.dist);
  fillSelect($('f-size'), [{ v: 0, label: t.any }, { v: 28, label: '28+ m²' }, { v: 30, label: '30+ m²' }, { v: 35, label: '35+ m²' }, { v: 40, label: '40+ m²' }], state.minSize);
  fillSelect($('f-sort'), [{ v: 'payback', label: t.sPay }, { v: 'price', label: t.sPrice }, { v: 'ppm', label: t.sPpm }], state.sort);
  $('max-label').textContent = money(state.maxPrice);
  $('updated').textContent = data.updated ? t.updated(data.updated) : '';
}

function renderCards() {
  const t = T[state.lang];
  const list = data.listings.filter(l =>
    (state.verdict === 'all' || l.verdict === state.verdict) &&
    (state.dist === 'all' || l.district === state.dist) &&
    (state.minSize === 0 || (l.size ?? 0) >= state.minSize) &&
    l.price <= state.maxPrice * 1e6);
  const key = { payback: l => compute(l).payback, price: l => l.price, ppm: l => compute(l).ppm }[state.sort];
  list.sort((a, b) => key(a) - key(b));
  $('grid').innerHTML = list.map(l => cardHtml(l, t)).join('');
  $('empty').hidden = list.length > 0;
  $('count').textContent = t.count(list.length, data.listings.length);
  $('max-label').textContent = money(state.maxPrice);
}

function render() { renderControls(); renderCards(); }

function bind() {
  $('theme').addEventListener('click', () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; store.set('theme', state.theme); renderControls(); });
  document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => { state.lang = b.dataset.lang; store.set('lang', state.lang); render(); }));
  $('pills').addEventListener('click', e => { const b = e.target.closest('[data-verdict]'); if (b) { state.verdict = b.dataset.verdict; render(); } });
  $('f-dist').addEventListener('change', e => { state.dist = e.target.value; renderCards(); });
  $('f-size').addEventListener('change', e => { state.minSize = Number(e.target.value); renderCards(); });
  $('f-sort').addEventListener('change', e => { state.sort = e.target.value; renderCards(); });
  $('f-max').addEventListener('input', e => { state.maxPrice = Number(e.target.value); renderCards(); });
  $('c-rent').addEventListener('input', e => { state.rent = Number(e.target.value) || 0; renderCards(); });
  $('c-reno').addEventListener('input', e => { state.reno = Number(e.target.value) || 0; renderCards(); });
}

async function init() {
  bind();
  try {
    const res = await fetch('data/listings.json', { cache: 'no-cache' });
    data = await res.json();
  } catch (err) {
    console.error('Could not load listings', err);
  }
  const prices = data.listings.map(l => l.price / 1e6);
  const lo = Math.floor(Math.min(...prices, 100) / 5) * 5, hi = Math.ceil(Math.max(...prices, 100) / 5) * 5;
  const slider = $('f-max');
  slider.min = lo; slider.max = hi; slider.value = hi;
  state.maxPrice = hi;
  render();
}
init();
