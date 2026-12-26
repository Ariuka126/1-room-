// Ulaanbaatar 1-room homes: renders data/listings.json as filterable, animated cards.
const T = {
  en: {
    brand: 'UB Homes', live: 'Checked every night · 7 PM',
    h1a: 'Find the next', h1b: 'rental win.',
    sub: 'Every 1-room and 2-room home for sale on Unegui, scored for buying, renovating and renting out. Tap Details on any card for the full story.',
    statHomes: 'homes found', statCheck: 'worth a visit', statBest: 'best payback',
    district: 'District', size: 'Size', maxPrice: 'Max price', sort: 'Sort',
    calc: 'Profit calculator', rent: 'Rent compared with the area', rentUsual: 'Usual rent', reno: '1-room renovation',
    rooms: 'Rooms', anyRooms: 'All homes', r1: '1 room', r2: '2 rooms', roomsBadge: n => `${n} room${n > 1 ? 's' : ''}`,
    calcNote: 'Each home uses the usual rent for its rooms, size and area, from rent ads on Unegui. Slide to see what happens if rents are lower or higher. Profit = rent × 0.9 − ₮100,000 for empty months and fees. A 2-room renovation costs a third more than a 1-room. Homes that are new or already renovated skip the renovation cost.',
    likelyRent: 'Likely rent', rentSub: { area: 'From rent ads in the same area.', district: 'From rent ads in the same district, because this exact area has few.', none: 'No rent ads here, so this is a guess based on the cheapest district. Ask a local agent.' },
    profit: 'Profit / month', payback: 'Payback', ppm: 'Price per m²', map: 'Map', details: 'Details',
    seePhoto: 'See photo', photo: 'Tap to see photo', openListing: 'Open listing', close: 'Close',
    updated: d => `From unegui.mn · updated ${d}`,
    empty: 'No homes match. Try another district, size or verdict.',
    foot: 'Rents are the middle of what owners ask on Unegui, and renovation is an estimate. Profit is before income tax. Map links point to the area, not the exact door. Check the papers and the building before you buy.',
    all: 'All', check: 'Check first', maybe: 'Maybe', skip: 'Skip', allD: 'All districts', any: 'Any size',
    sPay: 'Fastest payback', sPrice: 'Lowest price', sPpm: 'Lowest price per m²', sNew: 'Newest ads', sOld: 'Longest on sale',
    onSale: n => n > 120 ? 'On sale 4+ months' : n < 1 ? 'New today' : `On sale ~${n} day${n === 1 ? '' : 's'}`, wasPrice: p => `was ${p}`,
    tipNew: 'New ad. Good homes at this price can go quickly, so call soon if you like it.',
    tipOld: 'On sale for a long time. The seller may accept a lower price, so make an offer.',
    yrs: 'yrs', mo: '/ mo', unknownSize: 'size not given',
    count: (n, total) => `Showing ${n} of ${total} homes`,
    toLight: 'Switch to light mode', toDark: 'Switch to dark mode'
  },
  mn: {
    brand: 'UB Байр', live: 'Орой бүр 19:00 цагт шалгана',
    h1a: 'Дараагийн ашигтай', h1b: 'байр.',
    sub: 'Unegui дээр зарагдаж буй 1 ба 2 өрөө байруудыг худалдан авах, засах, түрээслэх талаас нь үнэлэв. Дэлгэрэнгүйг үзэхийн тулд картын товчийг дарна уу.',
    statHomes: 'байр олдсон', statCheck: 'үзэх нь зүйтэй', statBest: 'хамгийн хурдан нөхөгдөх',
    district: 'Дүүрэг', size: 'Талбай', maxPrice: 'Дээд үнэ', sort: 'Эрэмбэ',
    calc: 'Ашгийн тооцоолуур', rent: 'Түрээс, тухайн хавийнхтай харьцуулбал', rentUsual: 'Ердийн түрээс', reno: '1 өрөөний засвар',
    rooms: 'Өрөө', anyRooms: 'Бүх байр', r1: '1 өрөө', r2: '2 өрөө', roomsBadge: n => `${n} өрөө`,
    calcNote: 'Байр бүрт Unegui-ийн түрээсийн зараас өрөө, талбай, байршлаар нь ердийн түрээсийг тооцов. Түрээс бага эсвэл их бол яахыг гулсуулж үзээрэй. Ашиг = түрээс × 0.9 − 100,000₮ (сул сар, төлбөр). 2 өрөөний засвар 1 өрөөнийхөөс гуравны нэгээр илүү. Шинэ эсвэл засвартай байранд засварын зардал тооцохгүй.',
    likelyRent: 'Боломжит түрээс', rentSub: { area: 'Тухайн хавийн түрээсийн зараас тооцов.', district: 'Энэ хавьд түрээсийн зар цөөн тул дүүргийн зараас тооцов.', none: 'Энд түрээсийн зар алга. Хамгийн хямд дүүргийн түрээсээр таамаглав. Орон нутгийн зуучлагчаас асуугаарай.' },
    profit: 'Сарын ашиг', payback: 'Нөхөгдөх', ppm: 'м² үнэ', map: 'Газрын зураг', details: 'Дэлгэрэнгүй',
    seePhoto: 'Зураг харах', photo: 'Зураг харах', openListing: 'Зар нээх', close: 'Хаах',
    updated: d => `unegui.mn · ${d}-нд шинэчилсэн`,
    empty: 'Тохирох байр алга. Өөр дүүрэг, талбай эсвэл дүгнэлт сонгоно уу.',
    foot: 'Түрээс нь Unegui дээр эздийн хүсэж буй үнийн голч, засварын зардал таамаг. Ашиг нь татварын өмнөх дүн. Газрын зураг байршлыг ойролцоогоор заана. Худалдан авахаас өмнө бичиг баримт, барилгыг шалгаарай.',
    all: 'Бүгд', check: 'Эхэлж үзэх', maybe: 'Магадгүй', skip: 'Алгасах', allD: 'Бүх дүүрэг', any: 'Бүх хэмжээ',
    sPay: 'Хурдан нөхөгдөх', sPrice: 'Хямд үнэ', sPpm: 'м² үнэ хямд', sNew: 'Шинэ зар', sOld: 'Удаан зарагдаж буй',
    onSale: n => n > 120 ? '4+ сар зарагдаж байна' : n < 1 ? 'Өнөөдрийн зар' : `~${n} хоног зарагдаж байна`, wasPrice: p => `өмнө нь ${p}`,
    tipNew: 'Шинэ зар. Таалагдвал эртхэн залгаарай.',
    tipOld: 'Удаан зарагдаж байгаа тул эзэн нь үнээ буулгаж магадгүй. Үнэ санал болгоорой.',
    yrs: 'жил', mo: '/ сар', unknownSize: 'талбай тодорхойгүй',
    count: (n, total) => `${total} байраас ${n}-г харуулж байна`,
    toLight: 'Цайвар горим', toDark: 'Харанхуй горим'
  }
};
const DISTRICTS = {
  bz: { en: 'Bayanzurkh', mn: 'Баянзүрх' }, ku: { en: 'Khan-Uul', mn: 'Хан-Уул' },
  sh: { en: 'Songinokhairkhan', mn: 'Сонгинохайрхан' }, ch: { en: 'Chingeltei', mn: 'Чингэлтэй' },
  bg: { en: 'Bayangol', mn: 'Баянгол' }, sb: { en: 'Sukhbaatar', mn: 'Сүхбаатар' },
  bn: { en: 'Baganuur', mn: 'Багануур' }, na: { en: 'Nalaikh', mn: 'Налайх' }, bt: { en: 'Bagakhangai', mn: 'Багахангай' }
};
const VERDICTS = ['all', 'check', 'maybe', 'skip'];
const RENO = 15000000;
const CHECK_YEARS = 9, MAYBE_YEARS = 10.5; // payback limits for "Check first" and "Maybe"

const store = {
  get(k, d) { try { return localStorage.getItem(k) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage unavailable */ } }
};
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const state = {
  lang: store.get('lang', 'en'), theme: store.get('theme', 'dark'),
  verdict: 'all', rooms: 'all', dist: 'all', minSize: 0, maxPrice: null, sort: 'payback',
  rentAdj: 0, reno: RENO, open: null
};
let data = { updated: '', listings: [] };
let rents = null; // data/rents.json: middle asking rents by rooms, district, size and area
let adDates = []; // [date in days, ad id] points, newest first: ad ids go up steadily over time

// About how many days an ad has been up, worked out from its id. null when we cannot tell.
function daysOnSale(l) {
  const id = Number(l.id), pts = adDates;
  if (!pts.length || !id) return null;
  const today = Date.parse(data.updated) / 864e5;
  const found = today - Date.parse(l.dateFound) / 864e5;
  let day = pts[0][0];
  if (id < pts[pts.length - 1][1]) day = pts[pts.length - 1][0] - (pts[pts.length - 1][1] - id) / 2350;
  else for (let i = 1; i < pts.length; i++) if (id >= pts[i][1]) {
    if (id < pts[i - 1][1]) day = pts[i][0] + (pts[i - 1][0] - pts[i][0]) * (id - pts[i][1]) / (pts[i - 1][1] - pts[i][1]);
    break;
  }
  return Math.max(0, Math.round(Math.max(today - day, found)));
}

const $ = id => document.getElementById(id);
const round = (x, d = 2) => Math.round(x * 10 ** d) / 10 ** d;
const money = m => state.lang === 'mn' ? `${round(m, 1)} сая ₮` : `₮${round(m, 1)}M`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Usual monthly rent for a home: the middle rent of its district and size, times how its area compares.
// `from` says how good the match is: 'area', 'district', or 'none' when there are no rent ads there.
function usualRent(l) {
  const r = l.rooms || 1;
  if (!rents) return { rent: r === 2 ? 1700000 : 1300000, from: 'none' };
  const own = rents.base[r + l.district];
  // Outer districts have no rent ads: use the cheapest district.
  const base = own ?? Object.entries(rents.base).filter(([k]) => k.startsWith(String(r))).map(([, v]) => v).sort((a, b) => a[0] - b[0])[0];
  const mid = (l.size && base[1 + rents.bands[r].findIndex(b => l.size < b)]) || base[0];
  const area = own && rents.areas[`${r}${l.district}|${l.rentArea || l.area}`];
  return { rent: Math.round(mid * (area ? area[0] : 1) * 20) * 50000, from: !own ? 'none' : area ? 'area' : 'district' };
}

function compute(l, adj = state.rentAdj, reno = state.reno) {
  const rent = usualRent(l).rent * (1 + adj / 100);
  const profit = rent * 0.9 - 100000;
  const cost = l.price + (l.needsRenovation ? reno * (l.rooms === 2 ? 4 / 3 : 1) : 0);
  return { rent, profit, payback: profit > 0 ? cost / (profit * 12) : Infinity, ppm: l.size ? l.price / l.size : Infinity };
}

// The verdict follows the payback at usual rents, so it stays right when rents change.
// Homes with an open question (not finished, half-basement, no rent ads) are "maybe" at best.
function verdict(l) {
  const c = compute(l, 0, RENO), two = l.rooms === 2;
  const unsure = /not finished/i.test(l.condition) || /basement/i.test(l.note) || usualRent(l).from === 'none';
  if (c.payback <= CHECK_YEARS && !unsure && (two || c.ppm <= 3.9e6)) return 'check';
  return c.payback <= MAYBE_YEARS ? 'maybe' : 'skip';
}

function labels(l, t) {
  const c = compute(l);
  return {
    c,
    price: money(l.price / 1e6),
    size: l.size ? `${l.size} m²` : t.unknownSize,
    district: DISTRICTS[l.district]?.[state.lang] ?? '',
    ppm: isFinite(c.ppm) ? `${money(c.ppm / 1e6)} / m²` : '',
    payback: isFinite(c.payback) ? `${round(c.payback, 1)} ${t.yrs}` : '—',
    rent: `${money(c.rent / 1e6)} ${t.mo}`,
    profit: c.profit > 0 ? `${money(c.profit / 1e6)} ${t.mo}` : '—',
    // Bar fills as payback gets shorter: 6 years or less is full, 20 years or more is nearly empty.
    bar: isFinite(c.payback) ? Math.max(6, Math.min(100, (20 - c.payback) / 14 * 100)) : 6
  };
}

const PIN = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
const PIC = '<svg aria-hidden="true" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 8"/></svg>';

function saleLine(l, t) {
  const n = daysOnSale(l), was = l.firstPrice > l.price ? t.wasPrice(money(l.firstPrice / 1e6)) : '';
  const text = [n === null ? '' : t.onSale(n), was].filter(Boolean).join(' · ');
  return text ? `<div class="sale small">${esc(text)}</div>` : '';
}

function cardHtml(l, t, i) {
  const x = labels(l, t);
  // unegui.mn sends a small logo instead of the photo when it is shown on another site,
  // so drop any image that comes back logo-sized and let the box link to the real photo.
  const img = l.photo ? `<img src="${esc(l.photo)}" alt="" loading="lazy" referrerpolicy="no-referrer" onload="if(this.naturalWidth<300)this.remove()" onerror="this.remove()">` : '';
  const badge = `<span class="badge ${esc(l.verdict)}">${esc(t[l.verdict])}</span>`;
  const photo = l.photo
    ? `<a class="photo" href="${esc(l.photo)}" target="_blank" rel="noopener noreferrer">${PIC}<span>${esc(t.photo)}</span>${img}${badge}</a>`
    : `<div class="photo">${PIC}${badge}</div>`;
  return `<article class="card" style="animation-delay:${Math.min(i, 12) * 60}ms">
  ${photo}
  <div class="body">
    <div class="row"><span class="price display">${esc(x.price)}</span><span class="small muted">${esc(x.ppm)}</span></div>
    <div class="meta"><span class="rooms">${esc(t.roomsBadge(l.rooms || 1))}</span> <strong>${esc(x.size)}</strong> · ${esc(x.district)}${l.area ? ` <span class="muted">· ${esc(l.area)}</span>` : ''}</div>
    ${saleLine(l, t)}
    <div class="meter">
      <div class="row"><span>${esc(t.payback)}</span><strong>${esc(x.payback)}</strong></div>
      <div class="track"><div class="fill ${esc(l.verdict)}" style="width:${x.bar}%"></div></div>
      <div>${esc(t.likelyRent)} <strong data-n="rent">${esc(x.rent)}</strong></div>
      <div>${esc(t.profit)} <strong data-n="profit">${esc(x.profit)}</strong></div>
    </div>
    <div class="actions">
      ${l.map ? `<a class="btn solid" href="${esc(l.map)}" target="_blank" rel="noopener">${PIN}${esc(t.map)}</a>` : ''}
      <button class="btn ghost" type="button" data-open="${esc(l.id)}">${esc(t.details)}</button>
    </div>
  </div>
</article>`;
}

function fillSelect(el, opts, value) {
  el.innerHTML = opts.map(o => `<option value="${esc(o.v)}">${esc(o.label)}</option>`).join('');
  el.value = String(value);
}

function countUp(el, to, suffix = '') {
  if (reduceMotion.matches || !isFinite(to)) { el.textContent = isFinite(to) ? to + suffix : '—'; return; }
  const start = performance.now(), dec = Number.isInteger(to) ? 0 : 1;
  const step = now => {
    const p = Math.min(1, (now - start) / 900), e = 1 - (1 - p) ** 3;
    el.textContent = (to * e).toFixed(dec) + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function renderStats(animate) {
  const t = T[state.lang], L = data.listings;
  const best = Math.min(...L.map(l => compute(l).payback));
  const vals = [[$('s-total'), L.length, ''], [$('s-check'), L.filter(l => l.verdict === 'check').length, ''], [$('s-best'), isFinite(best) ? round(best, 1) : Infinity, ' ' + t.yrs]];
  vals.forEach(([el, v, s]) => animate ? countUp(el, v, s) : (el.textContent = isFinite(v) ? v + s : '—'));
}

function renderControls() {
  const t = T[state.lang];
  document.documentElement.lang = state.lang;
  document.documentElement.dataset.theme = state.theme;
  $('theme').setAttribute('aria-label', state.theme === 'dark' ? t.toLight : t.toDark);
  $('sh-close').setAttribute('aria-label', t.close);
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === state.lang)));
  document.querySelectorAll('[data-t]').forEach(el => { const v = t[el.dataset.t]; if (typeof v === 'string') el.textContent = v; });
  $('tabs').querySelectorAll('button').forEach(b => b.remove());
  $('tabs').insertAdjacentHTML('beforeend', VERDICTS.map(v =>
    `<button type="button" data-verdict="${v}" aria-pressed="${state.verdict === v}">${esc(t[v])}</button>`).join(''));
  $('rooms').innerHTML = [['all', t.anyRooms], ['1', t.r1], ['2', t.r2]].map(([v, label]) =>
    `<button type="button" data-rooms="${v}" aria-pressed="${state.rooms === v}">${esc(label)}</button>`).join('');
  $('rooms').setAttribute('aria-label', t.rooms);
  $('mark').style.transform = `translateX(${VERDICTS.indexOf(state.verdict) * 100}%)`;
  const used = [...new Set(data.listings.map(l => l.district))].filter(k => DISTRICTS[k]);
  fillSelect($('f-dist'), [{ v: 'all', label: t.allD }, ...used.map(k => ({ v: k, label: DISTRICTS[k][state.lang] }))], state.dist);
  fillSelect($('f-size'), [{ v: 0, label: t.any }, { v: 28, label: '28+ m²' }, { v: 30, label: '30+ m²' }, { v: 35, label: '35+ m²' }, { v: 40, label: '40+ m²' }, { v: 50, label: '50+ m²' }], state.minSize);
  fillSelect($('f-sort'), [{ v: 'payback', label: t.sPay }, { v: 'price', label: t.sPrice }, { v: 'ppm', label: t.sPpm }, { v: 'new', label: t.sNew }, { v: 'old', label: t.sOld }], state.sort);
  $('updated').textContent = data.updated ? t.updated(data.updated) : '';
  renderCalc();
}

function renderCalc() {
  $('rent-label').textContent = state.rentAdj ? `${state.rentAdj > 0 ? '+' : '−'}${Math.abs(state.rentAdj)}%` : T[state.lang].rentUsual;
  $('reno-label').textContent = money(state.reno / 1e6);
  $('max-label').textContent = money(state.maxPrice);
}

function filtered() {
  const list = data.listings.filter(l =>
    (state.verdict === 'all' || l.verdict === state.verdict) &&
    (state.rooms === 'all' || String(l.rooms || 1) === state.rooms) &&
    (state.dist === 'all' || l.district === state.dist) &&
    (state.minSize === 0 || (l.size ?? 0) >= state.minSize) &&
    l.price <= state.maxPrice * 1e6);
  const key = { payback: l => compute(l).payback, price: l => l.price, ppm: l => compute(l).ppm, new: l => daysOnSale(l) ?? Infinity, old: l => -(daysOnSale(l) ?? -1) }[state.sort];
  return list.sort((a, b) => key(a) - key(b));
}

// Full redraw replays the entrance animation; used when the set of cards changes.
function renderCards() {
  const t = T[state.lang], list = filtered();
  $('grid').innerHTML = list.map((l, i) => cardHtml(l, t, i)).join('');
  $('empty').hidden = list.length > 0;
  $('count').textContent = t.count(list.length, data.listings.length);
  renderCalc();
}

// Calculator moves only update numbers in place, so the bars slide instead of the cards re-entering.
function updateNumbers() {
  const t = T[state.lang];
  const cards = [...$('grid').querySelectorAll('.card')];
  const list = filtered();
  if (state.sort === 'payback' && cards.length === list.length &&
      list.every((l, i) => cards[i].querySelector('[data-open]')?.dataset.open === String(l.id))) {
    list.forEach((l, i) => {
      const x = labels(l, t), card = cards[i];
      card.querySelector('.meter .row strong').textContent = x.payback;
      card.querySelector('[data-n="rent"]').textContent = x.rent;
      card.querySelector('[data-n="profit"]').textContent = x.profit;
      card.querySelector('.fill').style.width = x.bar + '%';
    });
    renderCalc();
  } else {
    renderCards();
  }
  renderStats(false);
  renderInsights();
  if (state.open) fillSheet();
}

function fillSheet() {
  const t = T[state.lang], l = data.listings.find(x => String(x.id) === state.open);
  if (!l) return;
  const x = labels(l, t);
  $('sh-badge').className = 'badge ' + l.verdict;
  $('sh-badge').textContent = t[l.verdict];
  $('sh-price').textContent = x.price;
  $('sh-area').textContent = [x.size, x.district, l.area].filter(Boolean).join(' · ');
  $('sh-rent').textContent = x.rent;
  $('sh-rentsub').textContent = t.rentSub[usualRent(l).from];
  $('sh-profit').textContent = x.profit;
  $('sh-payback').textContent = x.payback;
  $('sh-ppm').textContent = x.ppm || '—';
  $('sh-note').textContent = l.note || '';
  const n = daysOnSale(l);
  $('sh-sale').textContent = n === null ? '' : [t.onSale(n) + '.', n <= 7 && l.verdict === 'check' ? t.tipNew : n >= 45 ? t.tipOld : ''].join(' ').trim();
  const set = (id, href) => { const a = $(id); a.hidden = !href; if (href) a.href = href; };
  set('sh-photo', l.photo); set('sh-map', l.map); set('sh-link', l.link);
}

function openSheet(id) {
  state.open = String(id);
  fillSheet();
  const d = $('sheet');
  if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
}

function render() { renderControls(); renderCards(); renderStats(false); renderInsights(); if (state.open) fillSheet(); }

function bind() {
  bindInsights();
  $('theme').addEventListener('click', () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; store.set('theme', state.theme); renderControls(); });
  document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => { state.lang = b.dataset.lang; store.set('lang', state.lang); render(); }));
  $('tabs').addEventListener('click', e => { const b = e.target.closest('[data-verdict]'); if (b) { state.verdict = b.dataset.verdict; renderControls(); renderCards(); } });
  $('f-dist').addEventListener('change', e => { state.dist = e.target.value; renderCards(); });
  $('f-size').addEventListener('change', e => { state.minSize = Number(e.target.value); renderCards(); });
  $('f-sort').addEventListener('change', e => { state.sort = e.target.value; renderCards(); });
  $('f-max').addEventListener('input', e => { state.maxPrice = Number(e.target.value); renderCards(); });
  $('c-rent').addEventListener('input', e => { state.rentAdj = Number(e.target.value) || 0; updateNumbers(); });
  $('rooms').addEventListener('click', e => { const b = e.target.closest('[data-rooms]'); if (b) { state.rooms = b.dataset.rooms; renderControls(); renderCards(); } });
  $('c-reno').addEventListener('input', e => { state.reno = Number(e.target.value) || 0; updateNumbers(); });
  $('grid').addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) openSheet(b.dataset.open); });
  const sheet = $('sheet');
  $('sh-close').addEventListener('click', () => sheet.close());
  // A click on the dimmed area outside the panel closes it.
  sheet.addEventListener('click', e => {
    const r = sheet.getBoundingClientRect();
    if (e.target === sheet && (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right || e.clientY > r.bottom)) sheet.close();
  });
  sheet.addEventListener('close', () => { state.open = null; });
}

async function init() {
  bind();
  try {
    const res = await fetch('data/listings.json', { cache: 'no-cache' });
    data = await res.json();
  } catch (err) {
    console.error('Could not load listings', err);
  }
  await loadInsights();
  try { rents = await loadJson('data/rents.json'); } catch (err) { console.error('Could not load rents', err); }
  data.listings.forEach(l => { l.verdict = verdict(l); });
  const prices = data.listings.map(l => l.price / 1e6);
  const lo = Math.floor(Math.min(...prices, 100) / 5) * 5, hi = Math.ceil(Math.max(...prices, 100) / 5) * 5;
  const slider = $('f-max');
  slider.min = lo; slider.max = hi; slider.value = hi;
  state.maxPrice = hi;
  renderControls();
  renderCards();
  renderStats(true);
  renderInsights();
}
init();
