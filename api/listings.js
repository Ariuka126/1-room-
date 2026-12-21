// GET /api/listings: active listings from Supabase, shaped like data/listings.json.
const toListing = r => ({
  id: r.id, source: r.source, dateFound: r.date_found, link: r.link, photo: r.photo,
  district: r.district, area: r.area, price: Number(r.price), size: r.size === null ? null : Number(r.size),
  condition: r.condition, needsRenovation: r.needs_renovation, verdict: r.verdict, note: r.note, map: r.map
});

export default async function handler(req, res) {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    res.status(503).json({ error: 'Supabase is not connected' });
    return;
  }
  try {
    const r = await fetch(`${url}/rest/v1/listings?select=*&active=eq.true&order=price.asc`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` }
    });
    if (!r.ok) throw new Error(`Supabase responded ${r.status}`);
    const rows = await r.json();
    const updated = rows.reduce((m, x) => (x.updated_at > m ? x.updated_at : m), '').slice(0, 10);
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=3600');
    res.status(200).json({ updated, listings: rows.map(toListing) });
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: 'Could not read listings' });
  }
}
