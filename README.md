# Ulaanbaatar 1-room homes

A small static website that shows one-room homes for sale in Ulaanbaatar as photo cards, for a family that buys, renovates and rents them out.

- **Dark mode** by default, with a light/dark switch.
- **English / Монгол** language switch.
- **Filters:** verdict (Check first / Maybe / Skip), district, minimum size, max price, and sort by payback, price or price per m².
- **Profit calculator:** set monthly rent and renovation cost; every card's monthly profit and payback years update.

## Files

- `index.html`, `style.css`, `app.js`: the site. No build step.
- `api/listings.js`: Vercel Function that reads active listings from Supabase.
- `supabase/schema.sql`: the `listings` table and its read-only public policy.
- `scripts/seed.mjs`: upserts a listings JSON file into Supabase (service role key).
- `data/listings.json`: the first 26 listings; the site falls back to it if the API is unavailable.

## Hosting

Deployed on Vercel (project `ub-1room-homes`), with Supabase connected through the Vercel Marketplace, which sets `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY`.

1. Run `supabase/schema.sql` once in the Supabase SQL editor.
2. `vercel env pull .env.local`, then `node --env-file=.env.local scripts/seed.mjs` to load the listings.

## Data format

```json
{
  "updated": "YYYY-MM-DD",
  "listings": [
    {
      "id": "unegui listing id",
      "source": "unegui.mn",
      "dateFound": "YYYY-MM-DD",
      "link": "full listing URL (/adv/ID_slug/)",
      "photo": "photo URL",
      "district": "bz | ku | sh | ch | bg | sb",
      "area": "neighbourhood or building name",
      "price": 99000000,
      "size": 32,
      "condition": "short note",
      "needsRenovation": true,
      "verdict": "check | maybe | skip",
      "note": "analysis",
      "map": "Google Maps search URL"
    }
  ]
}
```

## Assumptions

Profit per month = rent × 0.9 − 100,000 ₮ (vacancy and fees). Payback = (price + renovation) ÷ (profit × 12). Rent and renovation are estimates, not quotes.

## Run locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.
