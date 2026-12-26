// Market scan. Runs inside an open unegui.mn tab (Claude in Chrome's javascript_tool), because the
// site only answers a real browser. It only reads public list and ad pages.
//
// 1. Run this whole file in the tab. It works in the background (about 2-3 minutes).
// 2. Poll `ubScan.state` until it says "done" (or "error: ...").
// 3. Read `ubScan.out` in slices of 950 characters (`ubScan.out.slice(0,950)`, ...), join them
//    unchanged, save as scan.json, and run `python3 scripts/update.py scan.json`.
window.ubScan = { state: 'starting', out: '' };
(async () => {
  const S = window.ubScan;
  const RAW = 'https://raw.githubusercontent.com/Ariuka126/1-room-/main/data/';
  const BASE = '/l-hdlh/l-hdlh-zarna/oron-suuts-zarna/';
  const DIST = { 'Баянзүрх': 'bz', 'Хан-Уул': 'ku', 'Сонгинохайрхан': 'sh', 'Чингэлтэй': 'ch', 'Баянгол': 'bg', 'Сүхбаатар': 'sb' };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const get = async u => {
    for (let a = 0; ; a++) {
      try {
        const r = await fetch(u, { cache: 'no-store' }), t = await r.text();
        if (/<title>Just a moment/.test(t)) throw new Error('blocked by the site check');
        return t;
      } catch (e) { if (a >= 3) throw e; await sleep(2500); }
    }
  };
  const pool = async (jobs, n, fn) => {
    const q = [...jobs];
    await Promise.all(Array.from({ length: n }, async () => { while (q.length) { await fn(q.shift()); await sleep(300); } }));
  };
  const median = a => { const s = a.filter(Boolean).sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; };
  const price = t => {
    const m = t.match(/^([\d.,]+) ?(сая|тэрбум)? ?₮$/);
    if (!m) return null;
    const v = +m[1].replace(/,/g, '');
    return m[2] === 'тэрбум' ? v * 1000 : m[2] ? v : v / 1e6;
  };
  // "Published" text -> days since the ad was last renewed. Weeks and months are floors.
  const renewedDays = t => {
    if (/^Өнөөдөр|(цагийн|минутын) өмнө/.test(t)) return 0;
    if (/^Өчигдөр/.test(t)) return 1;
    const n = parseInt(t, 10);
    if (/өдрийн өмнө/.test(t)) return n;
    if (/долоо хоногийн өмнө/.test(t)) return n * 7;
    if (/сарын өмнө/.test(t)) return n * 30;
    return null;
  };
  // Building and street names in an ad link, without the words every ad uses.
  const COMMON = /^(oroo|uruu|bair|bair[a-z]*|zarna|zarn|khudaldana|khudaldaa|oron|suuts|khotkhon[a-z]*|khoroo|khoroolo?l[a-z]*|shine|tald|khoino|baruun|zuun|urd|khoid|khazhuud|davkhar[a-z]*|togoo|tusdaa|tustai|zasvar[a-z]*|tavilga[a-z]*|buren|belen|khiamd|iaaraltai|duureg|surguul[a-z]*|tsetserleg[a-z]*|emneleg[a-z]*|emnelgiin|toirog|toirgiin|ulaankhuaran[a-z]*|ugsarmal[a-z]*|residence|apartment|town)$/;
  const names = href => new Set((href.match(/adv\/\d+_([^/]*)/)?.[1] || '').split('-').filter(w => /^[a-z]{4,}$/.test(w) && !COMMON.test(w)));
  // Size bands in m² (upper limits; the last band is open).
  const BANDS = { 1: [25, 31, 36, 999], 2: [40, 47, 55, 999] };
  async function readRents() {
    const RENT = '/l-hdlh/l-hdlh-treesllne/oron-suuts/', seen = new Set(), rows = [], jobs = [];
    let expected = 0;
    const read = (rooms, html) => {
      new DOMParser().parseFromString(html, 'text/html').querySelectorAll('ul.flex.flex-col.gap-4 > li').forEach(li => {
        const id = ((li.querySelector('a[href*="/adv/"]')?.getAttribute('href') || '').match(/adv\/(\d+)/) || [])[1];
        if (!id || seen.has(id)) return;
        seen.add(id);
        li.querySelectorAll('script,style').forEach(s => s.remove());
        const t = [], w = document.createTreeWalker(li, NodeFilter.SHOW_TEXT);
        while (w.nextNode()) { const v = w.currentNode.data.replace(/\s+/g, ' ').trim(); if (v) t.push(v); }
        const loc = (t.find(s => s.includes(' — ')) || '').split(' — '), title = t[t.length - 1] || '';
        const z = title.match(/(\d{2,3}(?:[.,]\d+)?) ?(?:м2|мк|м²|m2|м кв)/i), size = z ? +z[1].replace(',', '.') : null;
        const p = t.map(price).find(v => v);
        // Under 0.5M is usually a price per day; over 6M is usually a typing mistake.
        if (loc[0] !== 'Улаанбаатар' || !DIST[loc[1]] || !(p >= 0.5 && p <= 6)) return;
        rows.push({ rooms, d: DIST[loc[1]], area: loc[2] || '', p, size: size >= 14 && size <= 150 ? size : null, key: [rooms, ...loc, p, size || title].join('|') });
      });
    };
    for (const r of [1, 2]) {
      const html = await get(`${RENT}${r}-r/?page=1`);
      const count = +(html.replace(/\\"/g, '"').match(/"count":(\d+)/) || [])[1] || 0;
      expected += count;
      read(r, html);
      for (let n = 2; n <= Math.ceil(count / 60); n++) jobs.push([r, n]);
    }
    let done = 0;
    const all = jobs.length;
    await pool(jobs, 3, async ([r, n]) => { read(r, await get(`${RENT}${r}-r/?page=${n}`)); S.state = `rent pages ${++done}/${all}`; });
    const homes = [...new Map(rows.map(x => [x.key, x])).values()];
    const mid = a => { const s = a.map(x => x.p).sort((x, y) => x - y), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
    const band = x => BANDS[x.rooms].findIndex(b => x.size < b);
    // A middle taken from few ads is pulled towards the wider group, as if there were 6 average ads more.
    const pull = (v, n, wide) => (v * n + wide * 6) / (n + 6);
    // base: [middle rent of all sizes, then of each size band] in millions; null when there are under 5 ads.
    const base = {}, areas = {};
    for (const r of [1, 2]) for (const d of Object.values(DIST)) {
      const s = homes.filter(x => x.rooms === r && x.d === d);
      if (s.length < 5) continue;
      base[r + d] = [+mid(s).toFixed(2), ...BANDS[r].map((_, i) => { const b = s.filter(x => x.size && band(x) === i); return b.length < 5 ? null : +pull(mid(b), b.length, mid(s)).toFixed(2); })];
      // areas: how much dearer or cheaper an area is than its district for the same size, and its number of ads.
      for (const a of new Set(s.map(x => x.area).filter(Boolean))) {
        const m = s.filter(x => x.area === a);
        if (m.length < 5) continue;
        const f = mid(m.map(x => ({ p: x.p / ((x.size && base[r + d][band(x) + 1]) || base[r + d][0]) })));
        areas[`${r}${d}|${a}`] = [+pull(f, m.length, 1).toFixed(3), m.length];
      }
    }
    return { expected, read: seen.size, homes: homes.length, bands: BANDS, base, areas };
  }
  try {
    const bust = '?t=' + Date.now();
    const tracked = JSON.parse(await get(RAW + 'listings.json' + bust)).listings;
    // window.ubPoints is only for the very first run, before calibration.json is on main.
    const points = window.ubPoints || JSON.parse(await get(RAW + 'calibration.json' + bust)).points;
    const date = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10); // Ulaanbaatar

    // Read every 1- and 2-room list page.
    const ads = new Map(), total = {};
    const read = (rooms, html) => {
      const d = new DOMParser().parseFromString(html, 'text/html');
      d.querySelectorAll('ul.flex.flex-col.gap-4 > li').forEach(li => {
        const a = li.querySelector('a[href*="/adv/"]');
        const id = a && +(a.getAttribute('href').match(/adv\/(\d+)/) || [])[1];
        if (!id) return;
        li.querySelectorAll('script,style').forEach(s => s.remove());
        const t = [], w = document.createTreeWalker(li, NodeFilter.SHOW_TEXT);
        while (w.nextNode()) { const v = w.currentNode.data.replace(/\s+/g, ' ').trim(); if (v) t.push(v); }
        const loc = (t.find(s => s.includes(' — ')) || '').split(' — '), title = t[t.length - 1] || '';
        const z = title.match(/(\d{2,3}(?:[.,]\d+)?) ?(?:м2|мк|м²|m2|м кв)/i);
        const size = z ? +z[1].replace(',', '.') : null, p = t.map(price).find(v => v) || null;
        const okP = p >= 30 && p <= 3000 ? p : null;
        const ppm = okP && size >= 14 && size <= 150 ? okP / size : null;
        ads.set(id, {
          id, rooms, names: names(a.getAttribute('href')), price: okP, size, title, ub: loc[0] === 'Улаанбаатар', dist: DIST[loc[1]] || 'other',
          ppm: ppm >= 1.2 && ppm <= 14 ? ppm : null, renewed: t.map(renewedDays).find(v => v !== null && !isNaN(v)) ?? null
        });
      });
    };
    for (const r of [1, 2]) {
      const html = await get(`${BASE}${r}-r/?page=1`);
      total[r] = +(html.replace(/\\"/g, '"').match(/"count":(\d+)/) || [])[1] || 0;
      read(r, html);
    }
    const jobs = [];
    for (const r of [1, 2]) for (let n = 2; n <= Math.ceil(total[r] / 60); n++) jobs.push([r, n]);
    let done = 0;
    await pool(jobs, 3, async ([r, n]) => { read(r, await get(`${BASE}${r}-r/?page=${n}`)); S.state = `pages ${++done}/${jobs.length}`; });

    // Rent ads: monthly rent by district, size and area, for the payback numbers on the website.
    let rents = null;
    try { rents = await readRents(); } catch (e) { S.rentError = String(e); } // the website keeps the last good rents

    // Tracked homes missing from the lists: open the ad itself to see if it is closed or gone.
    const code = { 0: '0', 1: '1', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: 'a', 14: 'b', 21: 'c', 28: 'd' };
    const gone = [], unknown = [], prices = {};
    const missing = tracked.filter(l => !ads.has(+l.id));
    await pool(missing, 3, async l => {
      const html = (await get(l.link.replace('https://www.unegui.mn', ''))).replace(/\\"/g, '"');
      // A closed ad keeps its full page and only says so in "is_closed"; later the page says it no longer exists.
      const closed = (html.match(/"is_closed":(true|false)/) || [])[1] === 'true';
      if (!closed && html.includes('"advert_view"')) return;
      if (!closed && !/"status":"gone"/.test(html) && !/<title>(404|Энэ зар одоо байхгүй)/.test(html)) { unknown.push(l.id); return; }
      // Same home under another ad: same size, similar price and a shared building or street name.
      const mine = names(l.link);
      const twin = [...ads.values()].find(a => a.id !== +l.id && a.ub && a.rooms === (l.rooms || 1) && a.dist === l.district &&
        a.size && l.size && Math.abs(a.size - l.size) < 0.15 && a.price && Math.abs(a.price - l.price / 1e6) <= 0.05 * a.price &&
        [...a.names].some(w => mine.has(w)));
      gone.push(twin ? [l.id, String(twin.id)] : [l.id]);
    });
    const ages = tracked.map(l => {
      const a = ads.get(+l.id);
      if (!a) return '-';
      if (a.price && Math.abs(a.price * 1e6 - l.price) > 50000) prices[l.id] = Math.round(a.price * 1e6);
      return a.renewed === null ? '?' : code[a.renewed] || 'e';
    }).join('');

    // Estimated age of an ad, from its id.
    const maxId = Math.max(...ads.keys());
    const cal = [...points.filter(p => p[0] < date), [date, maxId]].map(([d, i]) => [(Date.parse(date) - Date.parse(d)) / 864e5, i]).sort((a, b) => b[1] - a[1]);
    const age = id => {
      for (let i = 1; i < cal.length; i++) if (id >= cal[i][1]) {
        const [a, x] = cal[i - 1], [b, y] = cal[i];
        return a + (b - a) * (x - id) / (x - y || 1);
      }
      const [b, y] = cal[cal.length - 1];
      return b + (y - id) / 2350;
    };
    // One row per home: the same home is often posted several times, so keep the oldest ad.
    const homes = new Map();
    for (const a of ads.values()) {
      if (!a.ub) continue;
      const k = [a.rooms, a.dist, a.price, a.size || a.title].join('|');
      if (!homes.has(k) || a.id < homes.get(k).id) homes.set(k, a);
    }
    const H = [...homes.values()].map(a => ({ ...a, age: age(a.id) }));
    // For each group: [homes first posted in the last 4 weeks, homes first posted 5-13 weeks ago and
    // still for sale, median price, median price per m2]. More old homes per new home = slower.
    const seg = f => {
      const s = H.filter(f);
      return [s.filter(x => x.age < 28).length, s.filter(x => x.age >= 35 && x.age < 91).length,
        median(s.map(x => x.price)), +(median(s.map(x => x.ppm)) || 0).toFixed(2)];
    };
    const mid = {};
    for (const r of [1, 2]) for (const d of Object.values(DIST)) mid[r + d] = median(H.filter(x => x.rooms === r && x.dist === d).map(x => x.ppm));
    H.forEach(x => { x.rel = x.ppm && mid[x.rooms + x.dist] ? x.ppm / mid[x.rooms + x.dist] : null; });
    const seq = { all: seg(() => true), r1: seg(x => x.rooms === 1), r2: seg(x => x.rooms === 2) };
    for (const r of [1, 2]) for (const d of Object.values(DIST)) seq[r + d] = seg(x => x.rooms === r && x.dist === d);
    // Size and price-level groups only compare homes whose ad title states the size.
    for (const [r, a, b] of [[1, 14, 25], [1, 25, 31], [1, 31, 36], [1, 36, 60], [2, 25, 40], [2, 40, 47], [2, 47, 55], [2, 55, 150]])
      seq[`${r}m${a}-${b}`] = seg(x => x.rooms === r && x.ppm && x.size >= a && x.size < b);
    for (const [k, a, b] of [['low', 0, .8], ['below', .8, .9], ['usual', .9, 1.1], ['above', 1.1, 1.25], ['high', 1.25, 99]])
      seq['rel-' + k] = seg(x => x.rel && x.rel >= a && x.rel < b);
    for (const [a, b] of [[60, 130], [130, 160], [160, 200], [200, 250], [250, 350], [350, 3000]])
      seq[`p${a}-${b}`] = seg(x => x.price >= a && x.price < b);
    const weeks = r => Array.from({ length: 16 }, (_, w) => H.filter(x => x.rooms === r && x.age >= w * 7 && x.age < w * 7 + 7).length);
    S.out = JSON.stringify({
      date, maxId, expected: total[1] + total[2], read: ads.size, homes: H.length, first: tracked[0]?.id, n: tracked.length,
      ages, gone, unknown, prices, weeks: { 1: weeks(1), 2: weeks(2) }, seg: seq, rents
    });
    S.state = 'done';
  } catch (e) { S.state = 'error: ' + e; }
})();
'started';
