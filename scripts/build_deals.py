"""Build data/deals.json from the Apify Actor lergassy/google-flights-scraper (explore-anywhere mode).

  Live run (needs APIFY_TOKEN env var, costs about $0.05):  python scripts/build_deals.py --run
  From saved rows (no token, no cost):                      python scripts/build_deals.py --input rows.json

Run it from the lowfare folder. It also keeps data/history.json (price per destination per day),
so avg90 and the sparkline become real after a few daily runs. Until then avg90 is null.
"""
import argparse, json, os, sys, urllib.request
from datetime import datetime, timezone
from pathlib import Path

ORIGIN = {"code": "TLV", "city": "Tel Aviv", "lat": 32.01, "lng": 34.89}
ACTOR = "lergassy~google-flights-scraper"

ap = argparse.ArgumentParser()
ap.add_argument("--run", action="store_true", help="call Apify (needs APIFY_TOKEN)")
ap.add_argument("--input", help="JSON file with Actor output rows")
ap.add_argument("--max-price", type=int, default=300)
args = ap.parse_args()


def fetch_rows():
    if args.input:
        return json.loads(Path(args.input).read_text(encoding="utf-8"))
    token = os.environ.get("APIFY_TOKEN")
    if not (args.run and token):
        sys.exit("Use --input rows.json, or --run with the APIFY_TOKEN environment variable set.")
    body = json.dumps({"origin": ORIGIN["code"], "exploreAnywhere": True, "currency": "USD",
                       "maxDestinations": 40, "includeSearchSummary": False, "includeRunSummary": False}).encode()
    req = urllib.request.Request(
        f"https://api.apify.com/v2/acts/{ACTOR}/run-sync-get-dataset-items", data=body, method="POST",
        headers={"content-type": "application/json", "authorization": f"Bearer {token}"})
    with urllib.request.urlopen(req, timeout=300) as r:
        return json.load(r)


def hm(m):
    return f"{m // 60}h {m % 60:02d}m" if m else ""


today = datetime.now(timezone.utc).date().isoformat()
now = datetime.now(timezone.utc).isoformat()
rows = [r for r in fetch_rows()
        if r.get("type") == "destination" and r.get("price") and r["price"] <= args.max_price
        and r.get("latitude") is not None]

hist_path = Path("data/history.json")
history = json.loads(hist_path.read_text()) if hist_path.exists() else {}

deals = []
for r in rows:
    id_ = f"{ORIGIN['code']}-{r['destination']}"
    h = [p for p in history.get(id_, []) if p["date"] != today] + [{"date": today, "price": r["price"]}]
    history[id_] = h[-90:]
    prices = [p["price"] for p in history[id_]]
    deals.append({
        "id": id_, "dest": r["destination"], "city": r.get("city"), "country": r.get("country"),
        "lat": r["latitude"], "lng": r["longitude"], "price": r["price"],
        "avg90": round(sum(prices) / len(prices)) if len(prices) >= 5 else None,
        "bagFee": None,  # Explore rows carry no bag info
        "stops": r.get("stops") or 0, "duration": hm(r.get("durationMinutes") or 0),
        "depart": r.get("departureDate"), "return": r.get("returnDate"),
        "source": "Google Flights",
        "url": r.get("googleFlightsUrl") or r.get("bookingUrl") or "https://www.google.com/travel/flights",
        "foundAt": r.get("scrapedAt") or now, "history": prices,
    })
deals.sort(key=lambda d: d["price"])

hist_path.write_text(json.dumps(history))
Path("data/deals.json").write_text(
    json.dumps({"generatedAt": now, "origin": ORIGIN, "deals": deals}, indent=2), encoding="utf-8")
print(f"Wrote {len(deals)} deals to data/deals.json")
