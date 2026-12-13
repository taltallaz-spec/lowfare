(() => {
  const $ = (s) => document.querySelector(s);

  // ---------- translations ----------
  const STR = {
    en: {
      "nav.deals": "Deals", "nav.alerts": "Alerts", "nav.saved": "Saved",
      "hero.h1": "Find the cheapest way to go anywhere.",
      "hero.p": "Pick your budget. We show the lowest prices from your airport, with bag fees counted.",
      from: "From", to: "To", month: "Month", budget: "Budget", anywhere: "Anywhere",
      cheapestMonth: "Cheapest month", m1: "January", m2: "February", m3: "March",
      search: "Search deals",
      "chip.direct": "Direct only", "chip.bag": "Bag included", "chip.short": "Under 4 hrs", "chip.saved": "Saved only",
      sort: "Sort", "sort.price": "Cheapest", "sort.value": "Best value", "sort.duration": "Shortest",
      "view.cards": "Cards", "view.map": "Map",
      disclosure: "We may earn a commission when you book through partner links, at no extra cost to you. Prices change often; always confirm on the booking site.",
      origin: "Tel Aviv (TLV)",
      count: (n, b) => `${n} destination${n === 1 ? "" : "s"} under $${b}`,
      fresh: (a, sample) => `Prices updated ${a}.${sample ? " Sample data." : ""}`,
      ago: { min: (n) => `${n} min ago`, hr: (n) => `${n} hr ago`, day: (n) => `${n} days ago` },
      found: (a) => `Found ${a} · prices change often`,
      roundTrip: "round trip", bagPlus: (n) => `bag +$${n}`, bagIncl: "bag included", bagVar: "bag fee varies",
      below: (p) => `${p}% below average`,
      direct: "Direct", stops: (n) => `${n} stop${n === 1 ? "" : "s"}`, nights: (n) => `${n} nights`,
      view: (s) => `View deal on ${s}`, saveAria: (c) => `Save ${c} deal`,
      selected: "Selected", pick: "Select a pin.",
      empty: "No deals match. Try raising your budget or removing a filter.",
      loadFail: "Couldn't load deals", loadFailMsg: (e) => `Deals failed to load (${e}). If you opened the file directly, run a local server instead.`,
      dur: (s) => s
    },
    he: {
      "nav.deals": "מבצעים", "nav.alerts": "התראות", "nav.saved": "שמורים",
      "hero.h1": "מצאו את הדרך הזולה ביותר להגיע לכל מקום.",
      "hero.p": "בחרו תקציב. אנחנו מציגים את המחירים הנמוכים ביותר משדה התעופה שלכם, כולל עלות מזוודה.",
      from: "יציאה מ", to: "יעד", month: "חודש", budget: "תקציב", anywhere: "לכל מקום",
      cheapestMonth: "החודש הזול ביותר", m1: "ינואר", m2: "פברואר", m3: "מרץ",
      search: "חפשו מבצעים",
      "chip.direct": "טיסה ישירה בלבד", "chip.bag": "כולל מזוודה", "chip.short": "עד 4 שעות", "chip.saved": "שמורים בלבד",
      sort: "מיון", "sort.price": "הזול ביותר", "sort.value": "התמורה הטובה ביותר", "sort.duration": "הקצר ביותר",
      "view.cards": "כרטיסים", "view.map": "מפה",
      disclosure: "ייתכן שנקבל עמלה כשמזמינים דרך הקישורים של השותפים שלנו, ללא עלות נוספת עבורכם. המחירים משתנים לעיתים קרובות, ולכן יש לאשר אותם באתר ההזמנה.",
      origin: "תל אביב (TLV)",
      count: (n, b) => n === 1 ? `יעד אחד עד $${b}` : `${n} יעדים עד $${b}`,
      fresh: (a, sample) => `המחירים עודכנו ${a}.${sample ? " נתוני דוגמה." : ""}`,
      ago: { min: (n) => `לפני ${n} דק׳`, hr: (n) => `לפני ${n} שע׳`, day: (n) => `לפני ${n} ימים` },
      found: (a) => `נמצא ${a} · המחירים משתנים לעיתים קרובות`,
      roundTrip: "הלוך ושוב", bagPlus: (n) => `מזוודה +$${n}`, bagIncl: "מזוודה כלולה", bagVar: "מחיר מזוודה משתנה",
      below: (p) => `${p}% מתחת לממוצע`,
      direct: "ישירה", stops: (n) => n === 1 ? "עצירה אחת" : `${n} עצירות`, nights: (n) => `${n} לילות`,
      view: (s) => `לצפייה במבצע ב-${s}`, saveAria: (c) => `שמירת מבצע ${c}`,
      selected: "נבחר", pick: "בחרו סימון במפה.",
      empty: "לא נמצאו מבצעים. נסו להעלות את התקציב או להסיר סינון.",
      loadFail: "לא ניתן לטעון מבצעים", loadFailMsg: (e) => `טעינת המבצעים נכשלה (${e}). אם פתחתם את הקובץ ישירות, הפעילו שרת מקומי.`,
      dur: (s) => s.replace(/(\d+)h/, "$1 ש׳").replace(/(\d+)m/, "$1 ד׳")
    }
  };
  const HE_CITY = { LCA: "לרנקה", ATH: "אתונה", BUD: "בודפשט", PRG: "פראג", TBS: "טביליסי", FCO: "רומא", SOF: "סופיה", IST: "איסטנבול", BCN: "ברצלונה", LIS: "ליסבון",
    LON: "לונדון", LHR: "לונדון", PAR: "פריז", CDG: "פריז", AMS: "אמסטרדם", BER: "ברלין", VIE: "וינה", MAD: "מדריד", MXP: "מילאנו", ZRH: "ציריך", DXB: "דובאי",
    OTP: "בוקרשט", WAW: "ורשה", KRK: "קרקוב", ATH2: "אתונה", SKG: "סלוניקי", RHO: "רודוס", HER: "הראקליון", PFO: "פאפוס", DBV: "דוברובניק", SPU: "ספליט",
    BGY: "מילאנו", NAP: "נאפולי", VCE: "ונציה", JFK: "ניו יורק", EWR: "ניו יורק", BKK: "בנגקוק", CPH: "קופנהגן", BRU: "בריסל", DUB: "דבלין" };
  const HE_COUNTRY = { Cyprus: "קפריסין", Greece: "יוון", Hungary: "הונגריה", Czechia: "צ׳כיה", "Czech Republic": "צ׳כיה", Georgia: "גאורגיה", Italy: "איטליה",
    Bulgaria: "בולגריה", Turkey: "טורקיה", Türkiye: "טורקיה", Spain: "ספרד", Portugal: "פורטוגל", France: "צרפת", Netherlands: "הולנד", Germany: "גרמניה",
    Austria: "אוסטריה", "United Kingdom": "בריטניה", Romania: "רומניה", Poland: "פולין", Croatia: "קרואטיה", Switzerland: "שווייץ", "United Arab Emirates": "איחוד האמירויות",
    "United States": "ארצות הברית", USA: "ארצות הברית", Thailand: "תאילנד", Denmark: "דנמרק", Belgium: "בלגיה", Ireland: "אירלנד" };

  const state = { deals: [], origin: null, generatedAt: null, selected: null, view: "cards", filters: new Set(), loaded: false, error: null,
    lang: localStorage.getItem("lowfare.lang") || ((navigator.language || "").toLowerCase().startsWith("he") ? "he" : "en"),
    saved: new Set(JSON.parse(localStorage.getItem("lowfare.saved") || "[]")) };
  const tiles = ["#cfe8e4", "#f3e2c9", "#dfe3f5", "#f0d9d9", "#dff0d2", "#e6dff0"];
  let map, layer;

  const L10N = () => STR[state.lang];
  const t = (k, ...a) => { const v = L10N()[k] ?? STR.en[k]; return typeof v === "function" ? v(...a) : v; };
  const cityName = (d) => state.lang === "he" && HE_CITY[d.dest] || d.city;
  const countryName = (d) => state.lang === "he" && HE_COUNTRY[d.country] || d.country;

  const money = (n) => "$" + n;
  const pct = (d) => d.avg90 ? Math.round((1 - d.price / d.avg90) * 100) : 0;
  const bagText = (d) => d.bagFee == null ? t("bagVar") : d.bagFee ? t("bagPlus", d.bagFee) : t("bagIncl");
  const mins = (s) => { const m = s.match(/(\d+)h\s*(\d+)?/); return m ? (+m[1]) * 60 + (+(m[2] || 0)) : 0; };
  const ago = (iso) => {
    const m = Math.max(1, Math.round((Date.now() - new Date(iso)) / 60000)), a = L10N().ago;
    return m < 60 ? a.min(m) : m < 1440 ? a.hr(Math.round(m / 60)) : a.day(Math.round(m / 1440));
  };
  const fmt = (iso) => new Date(iso + "T00:00:00").toLocaleDateString(state.lang === "he" ? "he-IL" : "en", { month: "short", day: "numeric" });
  const nights = (d) => Math.round((new Date(d.return) - new Date(d.depart)) / 864e5);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const safeUrl = (u) => /^https?:\/\//.test(u) ? u : "#";

  function applyStatic() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "he" ? "rtl" : "ltr";
    document.title = state.lang === "he" ? "Lowfare — הדרך הזולה ביותר להגיע לכל מקום" : "Lowfare — the cheapest way to go anywhere";
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    $("#from").value = t("origin");
    // month list: all 12 months, named by the browser in the current language
    const sel = $("#month"), keep = sel.value, loc = state.lang === "he" ? "he-IL" : "en";
    while (sel.options.length > 1) sel.remove(1);
    for (let m = 1; m <= 12; m++) {
      const o = document.createElement("option");
      o.value = String(m).padStart(2, "0");
      o.textContent = new Date(2027, m - 1, 1).toLocaleDateString(loc, { month: "long" });
      sel.add(o);
    }
    sel.value = keep;
    $("#langEN").setAttribute("aria-pressed", state.lang === "en");
    $("#langHE").setAttribute("aria-pressed", state.lang === "he");
  }

  function filtered() {
    const budget = +$("#budget").value, q = $("#to").value.trim().toLowerCase(), month = $("#month").value;
    const list = state.deals.filter((d) =>
      d.price <= budget &&
      (!q || (d.city + " " + d.country + " " + d.dest + " " + (HE_CITY[d.dest] || "") + " " + (HE_COUNTRY[d.country] || "")).toLowerCase().includes(q)) &&
      (!month || d.depart.slice(5, 7) === month) &&
      (!state.filters.has("direct") || d.stops === 0) &&
      (!state.filters.has("bag") || d.bagFee === 0) &&
      (!state.filters.has("short") || mins(d.duration) < 240) &&
      (!state.filters.has("saved") || state.saved.has(d.id)));
    const sort = $("#sort").value;
    list.sort((a, b) => sort === "value" ? pct(b) - pct(a) : sort === "duration" ? mins(a.duration) - mins(b.duration) : a.price - b.price);
    return list;
  }

  function spark(h) {
    const min = Math.min(...h), max = Math.max(...h), r = max - min || 1;
    const pts = h.map((v, i) => `${(i / (h.length - 1)) * 100},${26 - ((v - min) / r) * 22}`).join(" ");
    return `<svg width="100" height="30" viewBox="0 0 100 30" role="img" aria-label="Price trend"><polyline points="${pts}" fill="none" stroke="#b4390f" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  function cardHtml(d, i, full) {
    const city = cityName(d);
    const heart = `<button class="save" data-save="${esc(d.id)}" aria-pressed="${state.saved.has(d.id)}" aria-label="${esc(t("saveAria", city))}"><svg viewBox="0 0 24 24"><path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z"/></svg></button>`;
    const body = `<div class="body">
      <div class="priceRow"><div><div class="price">${money(d.price)}</div><div class="sub">${t("roundTrip")} · ${bagText(d)}</div></div>${d.history && d.history.length > 1 ? spark(d.history) : ""}</div>
      <div class="tags">${d.avg90 && pct(d) > 0 ? `<span class="delta">${t("below", pct(d))}</span>` : ""}<span>${d.stops ? t("stops", d.stops) : t("direct")} · ${esc(L10N().dur(d.duration))}</span></div>
      <div>${fmt(d.depart)} – ${fmt(d.return)} · ${t("nights", nights(d))}</div>
      <div class="row"><a class="cta" href="${safeUrl(d.url)}" target="_blank" rel="noopener sponsored">${esc(t("view", d.source))}</a>${heart}</div>
      <div class="sub">${t("found", ago(d.foundAt))}</div></div>`;
    if (!full) return body;
    return `<article class="card${state.selected === d.id ? " sel" : ""}" data-id="${esc(d.id)}">
      <div class="tile" style="background:${tiles[i % tiles.length]}"><div><div class="city">${esc(city)}</div><div class="country">${esc(countryName(d))}</div></div><div class="code">${esc(d.dest)}</div></div>${body}</article>`;
  }

  function render() {
    if (state.error) {
      $("#count").textContent = t("loadFail");
      $("#empty").hidden = false; $("#empty").textContent = t("loadFailMsg", state.error);
      return;
    }
    if (!state.loaded) return;
    const list = filtered();
    $("#count").textContent = t("count", list.length, $("#budget").value);
    $("#fresh").textContent = t("fresh", ago(state.generatedAt), state.sample);
    $("#empty").hidden = list.length > 0; $("#empty").textContent = t("empty");
    $("#savedCount").textContent = state.saved.size;
    if (!list.find((d) => d.id === state.selected)) state.selected = list[0] ? list[0].id : null;
    $("#cards").innerHTML = list.map((d, i) => cardHtml(d, i, true)).join("");
    $("#cards").hidden = state.view !== "cards";
    $("#mapWrap").hidden = state.view !== "map";
    if (state.view === "map") renderMap(list);
  }

  function renderMap(list) {
    if (!map) {
      map = L.map("map", { worldCopyJump: true }).setView([42, 22], 4);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap contributors", maxZoom: 18 }).addTo(map);
      layer = L.layerGroup().addTo(map);
    }
    layer.clearLayers();
    const o = state.origin;
    L.marker([o.lat, o.lng], { icon: L.divIcon({ className: "", html: `<div class="pin home">${esc(o.code)}</div>`, iconSize: null }) }).addTo(layer);
    const pts = [[o.lat, o.lng]];
    list.forEach((d) => {
      pts.push([d.lat, d.lng]);
      const hot = d.id === state.selected, city = cityName(d);
      L.polyline([[o.lat, o.lng], [d.lat, d.lng]], { color: "#b4390f", weight: hot ? 3 : 1.5, opacity: hot ? 0.8 : 0.35, dashArray: "6 6" }).addTo(layer);
      L.marker([d.lat, d.lng], { icon: L.divIcon({ className: "", html: `<div class="pin${hot ? " hot" : ""}">${money(d.price)} ${esc(city)}</div>`, iconSize: null }), keyboard: true, title: city + " " + money(d.price) })
        .on("click", () => { state.selected = d.id; render(); }).addTo(layer);
    });
    setTimeout(() => { map.invalidateSize(); if (pts.length > 1) map.fitBounds(pts, { paddingTopLeft: [60, 60], paddingBottomRight: [170, 70], maxZoom: 6 }); }, 0);
    const sel = list.find((d) => d.id === state.selected);
    $("#panel").innerHTML = sel ? `<div><div style="font-size:13px;font-weight:600;color:var(--mute)">${t("selected")}</div><div style="font-size:24px;font-weight:800">${esc(cityName(sel))}, ${esc(countryName(sel))}</div></div>${cardHtml(sel, 0, false)}` : `<p>${t("pick")}</p>`;
  }

  function setView(v) {
    state.view = v;
    $("#viewCards").classList.toggle("on", v === "cards"); $("#viewCards").setAttribute("aria-pressed", v === "cards");
    $("#viewMap").classList.toggle("on", v === "map"); $("#viewMap").setAttribute("aria-pressed", v === "map");
    render();
  }

  function setLang(l) {
    state.lang = l; localStorage.setItem("lowfare.lang", l);
    applyStatic(); render();
  }

  function bind() {
    $("#budget").addEventListener("input", () => { $("#budgetVal").textContent = money($("#budget").value); render(); });
    $("#to").addEventListener("input", render);
    $("#month").addEventListener("change", render);
    $("#sort").addEventListener("change", render);
    $("#langEN").addEventListener("click", () => setLang("en"));
    $("#langHE").addEventListener("click", () => setLang("he"));
    $("#search").addEventListener("submit", (e) => { e.preventDefault(); render(); $("#results").scrollIntoView({ behavior: "smooth" }); });
    $("#chips").addEventListener("click", (e) => {
      const b = e.target.closest(".chip"); if (!b) return;
      const f = b.dataset.f, on = !state.filters.has(f);
      on ? state.filters.add(f) : state.filters.delete(f);
      b.setAttribute("aria-pressed", on); render();
    });
    $("#viewCards").addEventListener("click", () => setView("cards"));
    $("#viewMap").addEventListener("click", () => setView("map"));
    document.addEventListener("click", (e) => {
      const s = e.target.closest("[data-save]");
      if (s) { e.stopPropagation(); const id = s.dataset.save; state.saved.has(id) ? state.saved.delete(id) : state.saved.add(id); localStorage.setItem("lowfare.saved", JSON.stringify([...state.saved])); render(); return; }
      const c = e.target.closest(".card");
      if (c && !e.target.closest("a")) { state.selected = c.dataset.id; render(); }
    });
  }

  async function init() {
    applyStatic(); bind();
    try {
      const res = await fetch(window.LOWFARE_CONFIG.dealsUrl, { cache: "no-store" });
      if (!res.ok) throw new Error(res.status);
      const data = await res.json();
      state.deals = data.deals; state.origin = data.origin; state.generatedAt = data.generatedAt; state.sample = data.sample === true; state.loaded = true;
    } catch (err) { state.error = err.message; }
    render();
  }
  init();
})();
