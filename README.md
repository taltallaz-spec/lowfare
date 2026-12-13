# Lowfare prototype

Plain HTML/CSS/JS. Search-first cards (option A) plus a Cards / Map toggle (option B).

## Run locally
```
python -m http.server 8080 --directory lowfare
```
Open http://localhost:8080. Opening index.html directly will not work, because the page fetches `data/deals.json`.

## Files
- `index.html`, `style.css`, `app.js`: the site. Filters, sort, saved deals (localStorage), Leaflet map.
- `config.js`: `dealsUrl`, the only thing to change when switching from sample data to Apify.
- `data/deals.json`: sample data in the schema the site expects.

## Fetching real prices with Apify (script included)
`scripts/build_deals.py` runs `lergassy/google-flights-scraper` in "explore anywhere" mode from TLV and
overwrites `data/deals.json`. Roughly 40 rows, about $0.05 per run on the pay-per-event price shown in the Store.

PowerShell, from the `lowfare` folder:
```
$env:APIFY_TOKEN = "<your token>"   # never commit it or paste it into the site
python scripts/build_deals.py --run
```
Test without a token or cost: `python scripts/build_deals.py --input rows.json` (rows = saved Actor output).
Run it daily: `avg90`, the sparkline and "% below average" appear once a destination has 5 days of history
(`data/history.json`). Bag fees are not in Explore rows, so cards say "bag fee varies".

## Switching to a hosted Apify feed
1. Pick an Actor. Candidates found in the Apify Store (check each one's input and terms before relying on it):
   - `lergassy/google-flights-scraper` (has an `exploreAnywhere` option and price calendar)
   - `memo23/google-flights-scraper` ("explore cheapest trips anywhere")
   - `lergassy/kayak-flights-scraper`, `lergassy/skyscanner-flights-scraper`
2. Schedule a run every few hours for 10-20 routes from TLV.
3. Add a small step (Apify Actor or webhook) that maps the dataset to the schema in `data/deals.json`
   and saves it to a public key-value store record named `deals`. Keep the API token off the website.
4. Set `dealsUrl` in `config.js` to
   `https://api.apify.com/v2/key-value-stores/<STORE_ID>/records/deals?disableRedirect=true`.

Fields the site needs per deal: `id, dest, city, country, lat, lng, price, avg90, bagFee, stops, duration,
depart, return, source, url, foundAt, history[]`. `avg90` and `history` come from your own stored price
history (the Actors return current prices only).

## Before launch
- Check the terms of each source you scrape, and add affiliate parameters to `url`.
- The disclosure line and "found X ago" timestamps are already in the page.
