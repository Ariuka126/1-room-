# Ulaanbaatar 1-room homes

A small static website that shows one-room homes for sale in Ulaanbaatar as photo cards, for a family that buys, renovates and rents them out.

- **Dark mode** by default, with a light/dark switch.
- **English / Монгол** language switch.
- **Filters:** verdict (Check first / Maybe / Skip), district, minimum size, max price, and sort by payback, price or price per m².
- **Profit calculator:** see what lower or higher rents and another renovation cost do to every home's monthly profit and payback.

## Files

- `index.html`, `style.css`, `app.js`: the site. No build step.
- `insights.js`: the "What sells fast" page.
- `data/listings.json`: the listings. A nightly search updates this file.
- `data/sold.json`: homes taken off the site, with how long they were for sale.
- `data/market.json`: a nightly summary of every 1- and 2-room ad in the city.
- `data/rents.json`: middle asking rents by rooms, district, size and area, from all rent ads on unegui.mn. Updated nightly.
- `data/calibration.json`: ad id and date pairs, used to estimate when an ad was first posted.
- `scripts/market_scan.js`: runs in an open unegui.mn tab and reads the market.
- `scripts/update.py`: applies a scan: removes gone homes, saves price changes. Test with `python3 scripts/test_update.py`.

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

Profit per month = rent × 0.9 − 100,000 ₮ (vacancy and fees). Payback = (price + renovation) ÷ (profit × 12). Rent comes from `data/rents.json`: the middle rent for the same rooms, district and size, times how the area compares with its district. `rentArea` on a listing gives its unegui area name when `area` is a building name. Renovation (15M ₮, or 20M ₮ for 2 rooms) is an estimate.

The website works out the verdict itself: Check first at 9 years payback or less (a 1-room also needs 3.9M ₮ per m² or less), Maybe up to 10.5 years, else Skip. Homes that are not finished, half-basement or in a district without rent ads are Maybe at best. The `verdict` saved in `listings.json` is not shown.

## Sale speed

unegui.mn does not publish sales. A home leaves the site when its ad is gone, and `sold.json` records the likely reason: `sold` (taken down by the seller; some may only be withdrawn), `expired` (not renewed for 4 weeks) or `reposted` (same home under another ad). Days for sale are estimated from the ad id, which goes up by about 2,300 a day; this is accurate to a day or so for the last month and rougher for older ads.

## Run locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.
