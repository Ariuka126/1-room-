// "What sells fast" page: reads data/market.json (nightly scan of every 1- and 2-room ad on unegui.mn)
// and data/sold.json (homes taken off this website). Uses helpers from app.js, which loads after it.
const TI = {
  en: {
    navHomes: 'Homes', navSpeed: 'What sells fast',
    h: 'What sells fast', noData: 'No market data yet. It fills in after the next nightly check.',
    intro: (n, d) => `From all ${n} different 1- and 2-room homes for sale on Unegui in Ulaanbaatar on ${d}.`,
    t8: 'still for sale in week 8', t12: 'still for sale in week 12', tGone: 'homes gone from this website', of100: n => `${n} of 100`,
    fast: 'Call first', fastSub: '“Check first” homes posted in the last 7 days, fastest payback on top.',
    slow: 'Make a lower offer', slowSub: 'On sale 45 days or more, fastest payback on top. The last number is the payback if the seller takes 7% off.',
    none: 'No homes like this today.', off: 'at −7%',
    curve: 'How long homes stay for sale', curveSub: 'Homes still for sale, by weeks since the ad went up. 100 = an average new week.',
    curveNote: 'Unegui drops an ad after about a month unless the seller renews it, so part of the fall after week 4 is ads that ran out, not sales.',
    week: 'week', wk: n => `Week ${n}`,
    groups: 'Which homes sit unsold', groupsSub: 'Homes posted 5 to 13 weeks ago and still for sale, for every 100 new ones. A shorter bar means homes go faster.',
    by: 'Compare by', bySize: 'Size', byDist: 'District', byPrice: 'Price', byRel: 'Price level',
    tip: (o, n) => `${o} old homes still for sale, ${n} new in the last 4 weeks`, few: 'few homes',
    colGroup: 'Group', colScore: 'Unsold per 100 new', colNew: 'New (4 weeks)', colOld: 'Old, still for sale', colPrice: 'Middle price', table: 'Show as a table',
    rel: { low: '20%+ under its district', below: '10–20% under', usual: 'About usual', above: '10–25% over', high: '25%+ over' },
    under: p => `Under ${p}`, over: p => `Over ${p}`, r: n => `${n}-room`,
    fastest: (a, b) => `Fastest here: ${a}. Slowest: ${b}.`, same: 'No clear difference between these groups.',
    gone: 'Homes that are gone', goneSub: 'Taken off this website because the ad was removed. Unegui does not say why, so “likely sold” can include a few sellers who changed their mind.',
    goneMid: (d, n) => `Likely sold homes took about ${d} days (middle of ${n} homes).`, goneWait: n => `${n} likely sold so far. A reliable average needs about 30, so check back in a few weeks.`,
    sold: 'Likely sold', expired: 'Ad ran out', reposted: 'Reposted', days: n => `~${n} days`, more: n => `and ${n} more`
  },
  mn: {
    navHomes: 'Байрууд', navSpeed: 'Юу хурдан зарагддаг вэ',
    h: 'Юу хурдан зарагддаг вэ', noData: 'Зах зээлийн мэдээлэл хараахан алга. Дараагийн шалгалтын дараа гарна.',
    intro: (n, d) => `${d}-нд Unegui дээр Улаанбаатарт зарагдаж байсан ${n} өөр 1 ба 2 өрөө байраас.`,
    t8: '8 дахь долоо хоногт зарагдаагүй', t12: '12 дахь долоо хоногт зарагдаагүй', tGone: 'байр энэ сайтаас хасагдсан', of100: n => `100-аас ${n}`,
    fast: 'Эхэлж залгах', fastSub: 'Сүүлийн 7 хоногт гарсан “Эхэлж үзэх” байрууд. Хурдан нөхөгдөх нь дээрээ.',
    slow: 'Үнэ буулгуулах', slowSub: '45-аас дээш хоног зарагдаж буй байрууд. Сүүлийн тоо нь үнийг 7% буулгавал нөхөгдөх хугацаа.',
    none: 'Өнөөдөр ийм байр алга.', off: '−7% бол',
    curve: 'Байр хэр удаан зарагддаг вэ', curveSub: 'Зар гарснаас хойших долоо хоногоор, одоо ч зарагдаж буй байр. 100 = шинэ зарын дундаж долоо хоног.',
    curveNote: 'Эзэн нь сунгахгүй бол Unegui зарыг сар орчмын дараа хасдаг. Тиймээс 4 дэх долоо хоногоос хойших бууралтын зарим нь борлуулалт биш, хугацаа дууссан зар юм.',
    week: 'долоо хоног', wk: n => `${n}-р долоо хоног`,
    groups: 'Ямар байр зарагдахгүй удаж байна', groupsSub: '5–13 долоо хоногийн өмнө гарсан, одоо ч зарагдаж буй байрны тоо, 100 шинэ байр тутамд. Богино багана = хурдан зарагддаг.',
    by: 'Харьцуулах', bySize: 'Талбай', byDist: 'Дүүрэг', byPrice: 'Үнэ', byRel: 'Үнийн түвшин',
    tip: (o, n) => `Хуучин, зарагдаагүй ${o}; сүүлийн 4 долоо хоногт шинэ ${n}`, few: 'цөөн байр',
    colGroup: 'Бүлэг', colScore: '100 шинэ тутамд зарагдаагүй', colNew: 'Шинэ (4 долоо хоног)', colOld: 'Хуучин, зарагдаагүй', colPrice: 'Голч үнэ', table: 'Хүснэгтээр харах',
    rel: { low: 'Дүүргийнхээс 20%+ хямд', below: '10–20% хямд', usual: 'Ердийн', above: '10–25% үнэтэй', high: '25%+ үнэтэй' },
    under: p => `${p}-с доош`, over: p => `${p}-с дээш`, r: n => `${n} өрөө`,
    fastest: (a, b) => `Хамгийн хурдан: ${a}. Хамгийн удаан: ${b}.`, same: 'Эдгээр бүлгийн хооронд тод ялгаа алга.',
    gone: 'Хасагдсан байрууд', goneSub: 'Зар нь устсан тул энэ сайтаас хасав. Unegui шалтгааныг хэлдэггүй тул “Зарагдсан байх” дунд зарахаа больсон нь ч байж болно.',
    goneMid: (d, n) => `Зарагдсан байх магадлалтай байр ойролцоогоор ${d} хоног болсон (${n} байрны голч).`, goneWait: n => `Одоогоор ${n} байр зарагдсан байх магадлалтай. Найдвартай дундаж гаргахад 30 орчим хэрэгтэй тул хэдэн долоо хоногийн дараа шалгаарай.`,
    sold: 'Зарагдсан байх', expired: 'Зарын хугацаа дууссан', reposted: 'Дахин зарласан', days: n => `~${n} хоног`, more: n => `ба өөр ${n}`
  }
};
const REASONS = ['sold', 'expired', 'reposted'];
const FEW = 25; // groups with fewer old homes than this are marked as uncertain
const insight = { market: null, sold: [], by: 'size', rooms: '2' };

async function loadJson(path) {
  const res = await fetch(path, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json();
}

async function loadInsights() {
  const [cal, market, sold] = await Promise.allSettled(['data/calibration.json', 'data/market.json', 'data/sold.json'].map(loadJson));
  [cal, market, sold].forEach(r => { if (r.status === 'rejected') console.error('Could not load', r.reason); });
  if (cal.value) adDates = cal.value.points.map(([d, id]) => [Date.parse(d) / 864e5, id]).sort((a, b) => b[1] - a[1]);
  if (market.value) insight.market = market.value.days[market.value.days.length - 1] ?? null;
  if (sold.value) insight.sold = sold.value.homes;
}

// Homes still for sale by week since posting, as a share of an average new week (weeks 1-4 = 100).
function curve(m) {
  const w = m.weeks[1].map((x, i) => x + m.weeks[2][i]);
  const base = (w[0] + w[1] + w[2] + w[3]) / 4;
  return w.map(x => Math.round(100 * x / base));
}

function groupRows(m, ti) {
  const { by, rooms } = insight, S = m.seg;
  let keys;
  if (by === 'dist') keys = ['bz', 'ku', 'sh', 'ch', 'bg', 'sb'].map(d => [rooms + d, DISTRICTS[d][state.lang]]);
  else if (by === 'rel') keys = Object.entries(ti.rel).map(([k, label]) => ['rel-' + k, label]);
  else {
    const pre = by === 'price' ? 'p' : rooms + 'm';
    const ks = Object.keys(S).filter(k => k.startsWith(pre) && /\d-\d/.test(k));
    keys = ks.map((k, i) => {
      const [a, b] = k.slice(pre.length).split('-').map(Number);
      const u = by === 'price' ? v => money(v) : v => `${v} m²`;
      return [k, i === 0 ? ti.under(u(b)) : i === ks.length - 1 ? ti.over(u(a)) : `${u(a)} – ${u(b)}`];
    });
  }
  return keys.filter(([k]) => S[k] && S[k][0] > 0).map(([k, label]) => {
    const [fresh, old, price] = S[k], score = 100 * old / fresh;
    return { label, fresh, old, price, score, err: score * Math.sqrt(1 / Math.max(old, 1) + 1 / fresh), few: old < FEW };
  });
}

function verdictLine(rows, ti) {
  const sure = rows.filter(r => !r.few).sort((a, b) => a.score - b.score);
  if (sure.length < 2) return ti.same;
  const a = sure[0], b = sure[sure.length - 1];
  // Only call a winner when the gap is clearly bigger than chance.
  return b.score - a.score > 2 * Math.hypot(a.err, b.err) ? ti.fastest(a.label, b.label) : ti.same;
}

function dealRow(l, t, ti, cut) {
  const x = labels(l, t), n = daysOnSale(l);
  const less = cut ? round(compute({ ...l, price: l.price * .93 }).payback, 1) : null;
  return `<li><button type="button" data-open="${esc(l.id)}">
    <span class="d-main"><b>${esc(x.price)}</b> ${esc(t.roomsBadge(l.rooms || 1))} · ${esc(x.size)}<br><span class="muted small">${esc([x.district, l.area].filter(Boolean).join(' · '))}</span></span>
    <span class="d-side"><b>${esc(x.payback)}</b><br><span class="muted small">${esc(cut ? `${ti.off}: ${less} ${t.yrs}` : t.onSale(n))}</span></span></button></li>`;
}

function renderInsights() {
  const ti = TI[state.lang], t = T[state.lang], box = $('view-speed'), m = insight.market;
  document.querySelectorAll('[data-i]').forEach(el => { el.textContent = ti[el.dataset.i]; });
  const byPay = (a, b) => compute(a).payback - compute(b).payback;
  const aged = data.listings.map(l => [l, daysOnSale(l)]).filter(([, n]) => n !== null);
  // The same home is often advertised several times: show each price + size once.
  const once = list => { const seen = new Set(); return list.filter(l => { const k = [l.rooms, l.price, l.size, l.district].join(); return !seen.has(k) && seen.add(k); }); };
  const fast = once(aged.filter(([l, n]) => n <= 7 && l.verdict === 'check').map(([l]) => l).sort(byPay)).slice(0, 6);
  const slow = once(aged.filter(([l, n]) => n >= 45 && l.verdict !== 'skip').map(([l]) => l).sort(byPay)).slice(0, 6);
  const deals = (title, sub, list, cut) => `<section class="panel"><h2 class="display">${esc(title)}</h2><p class="muted">${esc(sub)}</p>
    ${list.length ? `<ul class="deals">${list.map(l => dealRow(l, t, ti, cut)).join('')}</ul>` : `<p>${esc(ti.none)}</p>`}</section>`;

  const gone = [...insight.sold].sort((a, b) => b.gone.localeCompare(a.gone) || a.days - b.days);
  const sold = gone.filter(h => h.reason === 'sold').map(h => h.days).sort((a, b) => a - b);
  const goneHtml = `<section class="panel wide"><h2 class="display">${esc(ti.gone)}</h2><p class="muted">${esc(ti.goneSub)}</p>
    <p>${esc(sold.length >= 30 ? ti.goneMid(sold[sold.length >> 1], sold.length) : ti.goneWait(sold.length))}</p>
    ${gone.length ? `<ul class="gone">${gone.slice(0, 20).map(h => `<li><span><b>${esc(money(h.price / 1e6))}</b> ${esc(t.roomsBadge(h.rooms || 1))} · ${esc(h.size ? h.size + ' m²' : t.unknownSize)}<br><span class="muted small">${esc([DISTRICTS[h.district]?.[state.lang], h.area].filter(Boolean).join(' · '))}</span></span>
      <span class="d-side"><b>${esc(ti.days(h.days))}</b><br><span class="muted small">${esc(REASONS.includes(h.reason) ? ti[h.reason] : '')} · ${esc(h.gone)}</span></span></li>`).join('')}</ul>${gone.length > 20 ? `<p class="muted">${esc(ti.more(gone.length - 20))}</p>` : ''}` : ''}</section>`;

  if (!m) { box.innerHTML = `<p class="empty">${esc(ti.noData)}</p><div class="panels">${deals(ti.fast, ti.fastSub, fast)}${deals(ti.slow, ti.slowSub, slow, true)}${goneHtml}</div>`; return; }

  const c = curve(m);
  const shown = c.slice(0, 13), top = Math.max(100, ...shown);
  const rows = groupRows(m, ti), max = Math.max(...rows.map(r => r.score), 1);
  const pick = (attr, cur, opts) => opts.map(([v, label]) => `<button type="button" data-${attr}="${v}" aria-pressed="${cur === v}">${esc(label)}</button>`).join('');
  const splitRooms = insight.by === 'size' || insight.by === 'dist';

  box.innerHTML = `
  <div><h2 class="display big">${esc(ti.h)}</h2><p class="muted">${esc(ti.intro(m.homes.toLocaleString('en-US'), m.date))}</p></div>
  <div class="stats three">
    <div class="stat"><b class="display">${esc(ti.of100(c[7]))}</b><span>${esc(ti.t8)}</span></div>
    <div class="stat"><b class="display">${esc(ti.of100(c[11]))}</b><span>${esc(ti.t12)}</span></div>
    <div class="stat"><b class="display">${gone.length}</b><span>${esc(ti.tGone)}</span></div>
  </div>
  <div class="panels">
    ${deals(ti.fast, ti.fastSub, fast)}
    ${deals(ti.slow, ti.slowSub, slow, true)}
    <section class="panel"><h2 class="display">${esc(ti.groups)}</h2><p class="muted">${esc(ti.groupsSub)}</p>
      <div class="picks"><div class="seg" role="group" aria-label="${esc(ti.by)}">${pick('by', insight.by, [['size', ti.bySize], ['dist', ti.byDist], ['price', ti.byPrice], ['rel', ti.byRel]])}</div>
      ${splitRooms ? `<div class="seg" role="group" aria-label="${esc(t.rooms)}">${pick('gr', insight.rooms, [['1', ti.r(1)], ['2', ti.r(2)]])}</div>` : ''}</div>
      <p><strong>${esc(verdictLine(rows, ti))}</strong></p>
      <div class="hbars">${rows.map(r => `<div class="hbar" tabindex="0" data-tip="${esc(ti.tip(r.old, r.fresh))}"><span>${esc(r.label)}${r.few ? ` <span class="muted small">(${esc(ti.few)})</span>` : ''}</span>
        <span class="h-track"><i class="${r.few ? 'few' : ''}" style="width:${(85 * r.score / max).toFixed(1)}%"></i><b>${Math.round(r.score)}</b></span></div>`).join('')}</div>
      <details><summary>${esc(ti.table)}</summary><div class="scroll"><table><thead><tr>${[ti.colGroup, ti.colScore, ti.colNew, ti.colOld, ti.colPrice].map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
        <tbody>${rows.map(r => `<tr><th scope="row">${esc(r.label)}</th><td>${Math.round(r.score)}</td><td>${r.fresh}</td><td>${r.old}</td><td>${esc(r.price ? money(r.price) : '—')}</td></tr>`).join('')}</tbody></table></div></details>
    </section>
    <section class="panel"><h2 class="display">${esc(ti.curve)}</h2><p class="muted">${esc(ti.curveSub)}</p>
      <div class="cols">${shown.map((v, i) => `<div class="col" tabindex="0" data-tip="${esc(ti.wk(i + 1))}: ${v}"><span class="c-bar" style="height:${(100 * v / top).toFixed(1)}%">${[0, 7, 11].includes(i) ? `<b>${v}</b>` : ''}</span><span class="small muted">${i + 1}</span></div>`).join('')}</div>
      <p class="small muted axis">${esc(ti.week)}</p><p class="muted small">${esc(ti.curveNote)}</p>
      <details><summary>${esc(ti.table)}</summary><div class="scroll"><table><tbody>${shown.map((v, i) => `<tr><th scope="row">${esc(ti.wk(i + 1))}</th><td>${v}</td></tr>`).join('')}</tbody></table></div></details>
    </section>
    ${goneHtml}
  </div>`;
}

function showView() {
  const v = location.hash === '#speed' ? 'speed' : 'homes';
  $('view-homes').hidden = v !== 'homes';
  $('view-speed').hidden = v !== 'speed';
  document.querySelectorAll('[data-view]').forEach(a => a.dataset.view === v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
}

function bindInsights() {
  window.addEventListener('hashchange', showView);
  showView();
  $('view-speed').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.open) { openSheet(b.dataset.open); return; }
    const [key, val] = b.dataset.by ? ['by', b.dataset.by] : ['gr', b.dataset.gr];
    if (key === 'by') insight.by = val; else insight.rooms = val;
    renderInsights();
    $('view-speed').querySelector(`[data-${key}="${val}"]`)?.focus();
  });
}
