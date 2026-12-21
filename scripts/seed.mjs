// Upsert data/listings.json into Supabase.
// Needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (run `vercel env pull` first).
import { readFile } from 'node:fs/promises';

const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}
const file = process.argv[2] || 'data/listings.json';
const { listings } = JSON.parse(await readFile(file, 'utf8'));
const rows = listings.map(l => ({
  id: l.id, source: l.source, date_found: l.dateFound, link: l.link, photo: l.photo,
  district: l.district, area: l.area, price: l.price, size: l.size, condition: l.condition,
  needs_renovation: l.needsRenovation, verdict: l.verdict, note: l.note, map: l.map,
  active: true, updated_at: new Date().toISOString()
}));
const r = await fetch(`${url}/rest/v1/listings?on_conflict=id`, {
  method: 'POST',
  headers: {
    apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json',
    Prefer: 'resolution=merge-duplicates,return=minimal'
  },
  body: JSON.stringify(rows)
});
if (!r.ok) {
  console.error('Upsert failed', r.status, await r.text());
  process.exit(1);
}
console.log(`Upserted ${rows.length} listings`);
