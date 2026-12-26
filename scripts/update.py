#!/usr/bin/env python3
"""Apply a market scan (scripts/market_scan.js output) to the website data.

    python3 scripts/update.py scan.json

- listings.json: homes whose ad is gone are removed; price changes and renewal dates are saved.
- sold.json:     removed homes, with dates and prices, so sale speed can be measured.
- market.json:   one snapshot of the whole 1- and 2-room market per day.
- rents.json:    middle asking rents by district, size and area, from that night's rent ads.
- calibration.json: one more (date, highest ad id) point.

Why an ad is gone:
  sold      taken down by the seller within 4 weeks of its last renewal: most likely sold
            (unegui does not say why, so some are only withdrawn)
  expired   not renewed for 4 weeks or more: unegui drops ads after about a month
  reposted  the same home is still for sale under another ad
"""
import datetime as dt
import json
import pathlib
import sys

DATA = pathlib.Path(__file__).resolve().parent.parent / "data"
AGE = {**{str(i): i for i in range(7)}, "a": 7, "b": 14, "c": 21, "d": 28, "e": 30}
KEEP = ("id", "link", "rooms", "district", "area", "price", "size", "needsRenovation", "verdict", "dateFound", "renewed", "firstPrice")
day = dt.date.fromisoformat


def load(name, default=None):
    p = DATA / name
    return json.loads(p.read_text("utf-8")) if p.exists() else default


def save(name, obj):
    (DATA / name).write_text(json.dumps(obj, ensure_ascii=False, indent=1) + "\n", "utf-8")


def posted(ad_id, points):
    """Estimated date an ad was first posted, from its id."""
    pts = sorted(((i, day(d)) for d, i in points), reverse=True)
    for (hi, d_hi), (lo, d_lo) in zip(pts, pts[1:]):
        if ad_id >= lo:
            if ad_id >= hi:
                return d_hi
            return d_lo + dt.timedelta(days=int((d_hi - d_lo).days * (ad_id - lo) / (hi - lo)))
    lo, d_lo = pts[-1]
    return d_lo - dt.timedelta(days=round((lo - ad_id) / 2350))


def reason(home, twin, today):
    if twin:
        return "reposted"
    if home.get("renewed") and (day(today) - day(home["renewed"])).days >= 28:
        return "expired"
    return "sold"


def check(scan, listings):
    """Refuse a scan that looks incomplete, so a bad night can never empty the website."""
    if scan["n"] != len(listings) or (listings and scan["first"] != listings[0]["id"]) or len(scan["ages"]) != scan["n"]:
        sys.exit("listings.json changed since the scan: run the scan again before adding new homes")
    if scan["read"] < 0.9 * scan["expected"] or scan["expected"] < 2000:
        sys.exit(f"scan incomplete: read {scan['read']} of {scan['expected']} ads")
    if len(scan["gone"]) > max(20, 0.25 * len(listings)):
        sys.exit(f"{len(scan['gone'])} homes gone in one night looks wrong: check by hand")


def apply(scan, listings, sold, points):
    today = scan["date"]
    points = [p for p in points if p[0] != today] + [[today, scan["maxId"]]]
    gone = {g[0]: (g[1] if len(g) > 1 else None) for g in scan["gone"]}
    keep = []
    for home, code in zip(listings, scan["ages"]):
        if code in AGE:
            seen = (day(today) - dt.timedelta(days=AGE[code])).isoformat()
            # From a week on, the site only says "1 week ago", so an earlier exact date is better.
            if AGE[code] < 7 or "renewed" not in home or home["renewed"] > seen:
                home["renewed"] = seen
        new = scan["prices"].get(home["id"])
        if new and new != home["price"]:
            home.setdefault("firstPrice", home["price"])
            home["price"] = new
        if home["id"] not in gone:
            keep.append(home)
            continue
        rec = {k: home[k] for k in KEEP if k in home}
        start = min(posted(int(home["id"]), points), day(home["dateFound"]))
        rec.update(posted=start.isoformat(), gone=today, days=(day(today) - start).days,
                   reason=reason(home, gone[home["id"]], today))
        if gone[home["id"]]:
            rec["nowAd"] = gone[home["id"]]
        sold.append(rec)
    return keep, sold, points


def good_rents(r):
    """Only trust a complete reading of the rent ads; otherwise the website keeps the last good one."""
    return bool(r) and r["expected"] >= 1000 and r["read"] >= 0.9 * r["expected"] and len(r["base"]) >= 10


def main(path):
    scan = json.loads(pathlib.Path(path).read_text("utf-8"))
    doc, cal = load("listings.json"), load("calibration.json")
    check(scan, doc["listings"])
    before = len(doc["listings"])
    keep, sold, points = apply(scan, doc["listings"], load("sold.json", {"homes": []})["homes"], cal["points"])
    doc.update(updated=scan["date"], listings=keep)
    cal["points"] = points
    market = load("market.json", {"days": []})
    snap = {k: scan[k] for k in ("date", "read", "homes", "weeks", "seg")}
    # 60 days of snapshots is plenty for the website.
    market["days"] = ([d for d in market["days"] if d["date"] != scan["date"]] + [snap])[-60:]
    save("listings.json", doc)
    save("sold.json", {"homes": sold})
    save("market.json", market)
    save("calibration.json", cal)
    if good_rents(scan.get("rents")):
        save("rents.json", {"date": scan["date"], **scan["rents"]})
    else:
        print("rent ads not read completely: keeping the last rents")
    new = sold[len(sold) - (before - len(keep)):]
    print(f"{before} homes checked, {len(new)} taken off, {len(scan['prices'])} price changes, {len(scan['unknown'])} unclear")
    for r in new:
        print(f"  {r['reason']:9}{r['price'] / 1e6:g}M {r['rooms']}-room {r['district']} {r['area']}: about {r['days']} days  {r['link']}"
              + (f"  now ad {r['nowAd']}" if r.get("nowAd") else ""))


if __name__ == "__main__":
    main(sys.argv[1])
