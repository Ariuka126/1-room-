# Ulaanbaatar 1-room homes

A small static website that shows one-room homes for sale in Ulaanbaatar as photo cards, for a family that buys, renovates and rents them out.

- **Dark mode** by default, with a light/dark switch.
- **English / Монгол** language switch.
- **Filters:** verdict (Check first / Maybe / Skip), district, minimum size, max price, and sort by payback, price or price per m².
- **Profit calculator:** set monthly rent and renovation cost; every card's monthly profit and payback years update.

## Files

- `index.html`, `style.css`, `app.js`: the site. No build step.
- `data/listings.json`: the listings. A nightly search updates this file.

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
