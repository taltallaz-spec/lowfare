(() => {
  const $ = (s) => document.querySelector(s);
  const state = { deals: [], origin: null, selected: null, view: "cards", filters: new Set(),
    saved: new Set(JSON.parse(localStorage.getItem("lowfare.saved") || "[]")) };
  const tiles = ["#cfe8e4", "#f3e2c9", "#dfe3f5", "#f0d9d9", "#dff0d2", "#e6dff0"];
  let map, layer;

  const money = (n) => "$" + n;
  const pct = (d) => d.avg90 ? Math.round((1 - d.price / d.avg90) * 100) : 0;
  const bagText = (d) => d.bagFee == null ? "bag fee varies" : d.bagFee ? "bag +" + money(d.bagFee) : "bag included";
  const mins = (s) => { const m = s.match(/(\d+)h\s*(\d+)?/); return m ? (+m[1]) * 60 + (+(m[2] || 0)) : 0; };
  const ago = (iso) => { const m = Math.max(1, Math.round((Date.now() - new Date(iso)) / 60000)); return m < 60 ? m + " min ago" : m < 1440 ? Math.round(m / 60) + " hr ago" : Math.round(m / 1440) + " days ago"; };
  const fmt = (iso) => new Date(iso + "T00:00:00").toLocaleDateString("en", { month: "short", day: "numeric" });
  const nights = (d) => Math.round((new Date(d.return) - new Date(d.depart)) / 864e5);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const safeUrl = (u) => /^https?:\/\//.test(u) ? u : "#";

  function filtered() {
    const budget = +$("#budget").value, q = $("#to").value.trim().toLowerCase(), month = $("#month").value;
    let list = state.deals.filter((d) =>
      d.price <= budget &&
      (!q || (d.city + " " + d.country + " " + d.dest).toLowerCase().includes(q)) &&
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
    const pts = h.map((v, i) => `${(i / (h.length - 1)) * 100},${4 + ((v - min) / r) * 22}`).join(" ");
    return `<svg width="100" height="30" viewBox="0 0 100 30" role="img" aria-label="Price trend"><polyline points="${pts}" fill="none" stroke="#b4390f" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  function cardHtml(d, i, full) {
    const heart = `<button class="save" data-save="${esc(d.id)}" aria-pressed="${state.saved.has(d.id)}" aria-label="Save ${esc(d.city)} deal"><svg viewBox="0 0 24 24"><path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z"/></svg></button>`;
    const body = `<div class="body">
      <div class="priceRow"><div><div class="price">${money(d.price)}</div><div class="sub">round trip · ${bagText(d)}</div></div>${d.history && d.history.length > 1 ? spark(d.history) : ""}</div>
      <div class="tags">${d.avg90 && pct(d) > 0 ? `<span class="delta">${pct(d)}% below average</span>` : ""}<span>${d.stops ? d.stops + " stop" : "Direct"} · ${esc(d.duration)}</span></div>
      <div>${fmt(d.depart)} – ${fmt(d.return)} · ${nights(d)} nights</div>
      <div class="row"><a class="cta" href="${safeUrl(d.url)}" target="_blank" rel="noopener sponsored">View deal on ${esc(d.source)}</a>${heart}</div>
      <div class="sub">Found ${ago(d.foundAt)} · prices change often</div></div>`;
    if (!full) return body;
    return `<article class="card${state.selected === d.id ? " sel" : ""}" data-id="${esc(d.id)}">
      <div class="tile" style="background:${tiles[i % tiles.length]}"><div><div class="city">${esc(d.city)}</div><div class="country">${esc(d.country)}</div></div><div class="code">${esc(d.dest)}</div></div>${body}</article>`;
  }

  function render() {
    const list = filtered();
    $("#count").textContent = `${list.length} destination${list.length === 1 ? "" : "s"} under ${money($("#budget").value)}`;
    $("#empty").hidden = list.length > 0;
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
      const hot = d.id === state.selected;
      L.polyline([[o.lat, o.lng], [d.lat, d.lng]], { color: "#b4390f", weight: hot ? 3 : 1.5, opacity: hot ? 0.8 : 0.35, dashArray: "6 6" }).addTo(layer);
      L.marker([d.lat, d.lng], { icon: L.divIcon({ className: "", html: `<div class="pin${hot ? " hot" : ""}">${money(d.price)} ${esc(d.city)}</div>`, iconSize: null }), keyboard: true, title: d.city + " " + money(d.price) })
        .on("click", () => { state.selected = d.id; render(); }).addTo(layer);
    });
    setTimeout(() => { map.invalidateSize(); if (pts.length > 1) map.fitBounds(pts, { padding: [50, 50], maxZoom: 6 }); }, 0);
    const sel = list.find((d) => d.id === state.selected);
    $("#panel").innerHTML = sel ? `<div><div style="font-size:13px;font-weight:600;color:var(--mute)">Selected</div><div style="font-size:24px;font-weight:800">${esc(sel.city)}, ${esc(sel.country)}</div></div>${cardHtml(sel, 0, false)}` : "<p>Select a pin.</p>";
  }

  function setView(v) {
    state.view = v;
    $("#viewCards").classList.toggle("on", v === "cards"); $("#viewCards").setAttribute("aria-pressed", v === "cards");
    $("#viewMap").classList.toggle("on", v === "map"); $("#viewMap").setAttribute("aria-pressed", v === "map");
    render();
  }

  function bind() {
    $("#budget").addEventListener("input", () => { $("#budgetVal").textContent = money($("#budget").value); render(); });
    $("#to").addEventListener("input", render);
    $("#month").addEventListener("change", render);
    $("#sort").addEventListener("change", render);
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
    bind();
    try {
      const res = await fetch(window.LOWFARE_CONFIG.dealsUrl, { cache: "no-store" });
      if (!res.ok) throw new Error(res.status);
      const data = await res.json();
      state.deals = data.deals; state.origin = data.origin;
      $("#fresh").textContent = "Prices updated " + ago(data.generatedAt) + ". Sample data.";
      render();
    } catch (err) {
      $("#count").textContent = "Couldn't load deals";
      $("#empty").hidden = false; $("#empty").textContent = "Deals failed to load (" + err.message + "). If you opened the file directly, run a local server instead.";
    }
  }
  init();
})();
