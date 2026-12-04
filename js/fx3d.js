
/* =========================================================
   fx3d.js — depth effects that never distort data:
   · isometric "hospital ward" unit chart (1 cube = 1 bed)
   · pointer-driven 3D tilt on small cards
   · hero parallax on the road scene
   ========================================================= */
(function (VRU) {
  const DAYS = (Date.UTC(2022, 0, 1) - Date.UTC(2011, 0, 1)) / 864e5; // 4,018 days in 2011–2021

  /** Average number of beds occupied per day over 2011-2021. */
  VRU.bedsPerDay = () => VRU.stats.totalBeds / DAYS;

  /* ---------- isometric ward ---------- */
  VRU.wardChart = function (el, legendEl) {
    // allocate whole beds by largest remainder so cubes sum exactly to the rounded total
    const total = Math.round(VRU.bedsPerDay());
    const raw = VRU.burden.map(b => ({ ...b, exact: b.beds / DAYS }));
    raw.forEach(d => { d.n = Math.floor(d.exact); d.rem = d.exact - d.n; });
    let left = total - d3.sum(raw, d => d.n);
    raw.slice().sort((a, b) => b.rem - a.rem).forEach(d => { if (left > 0) { d.n++; left--; } });
    const cubes = raw.flatMap(d => d3.range(d.n).map(() => d));

    const cols = 28, rows = Math.ceil(cubes.length / cols);
    const s = 13, hw = s, hh = s / 2, ch = s * 0.95; // half-width, half-height, cube height
    const W = (cols + rows) * hw + 40, H = (cols + rows) * hh + ch + 40;
    const svg = d3.select(el).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img")
      .attr("aria-label", `Isometric unit chart: ${total} beds occupied on an average day. ` + raw.map(d => `${d.label} ${d.n}`).join(", "));
    const ox = rows * hw + 20, oy = 20 + ch;
    // floor shadow
    const P = (c, r) => [ox + (c - r) * hw, oy + (c + r) * hh];
    const corner = [P(0, 0), P(cols, 0), P(cols, rows), P(0, rows)];
    svg.append("polygon").attr("class", "ward-floor").attr("points", corner.map(p => p.join(",")).join(" "));

    // painter's order: back (small c+r) to front
    const items = cubes.map((d, i) => ({ d, c: i % cols, r: Math.floor(i / cols) }))
      .sort((a, b) => (a.c + a.r) - (b.c + b.r) || a.c - b.c);
    const g = svg.selectAll("g.cube").data(items).join("g").attr("class", "cube");
    const face = (pts) => pts.map(p => p.join(",")).join(" ");
    g.each(function ({ d, c, r }) {
      const [x, y] = P(c + 0.08, r + 0.08), w = hw * 0.84, h = hh * 0.84, k = ch * 0.84;
      const top = [[x, y - k], [x + w, y + h - k], [x, y + 2 * h - k], [x - w, y + h - k]];
      const leftF = [[x - w, y + h - k], [x, y + 2 * h - k], [x, y + 2 * h], [x - w, y + h]];
      const rightF = [[x + w, y + h - k], [x, y + 2 * h - k], [x, y + 2 * h], [x + w, y + h]];
      const col = d3.color(d.color);
      const q = d3.select(this);
      q.append("polygon").attr("points", face(leftF)).attr("fill", col.darker(0.9));
      q.append("polygon").attr("points", face(rightF)).attr("fill", col.darker(0.4));
      q.append("polygon").attr("points", face(top)).attr("fill", col.brighter(0.25));
    });
    // drop-in animation, row by row from the back
    g.style("opacity", 0).attr("transform", "translate(0,-40)")
      .transition().delay(({ c, r }) => VRU.reduceMotion ? 0 : (c + r) * 28).duration(VRU.dur(500)).ease(d3.easeBackOut.overshoot(1.6))
      .style("opacity", 1).attr("transform", "translate(0,0)");
    g.on("mousemove", (e, { d }) => VRU.tooltip.show(`<h5>${d.label}</h5>${VRU.ttRow("Beds on an average day", d.n)}${VRU.ttRow("Exact average", d3.format(".1f")(d.exact))}${VRU.ttRow("Share of all crash beds", d3.format(".1f")(d.exact / VRU.bedsPerDay() * 100) + "%")}`, e))
      .on("mouseenter", (e, { d }) => focus(d.key)).on("mouseleave", () => { focus(null); VRU.tooltip.hide(); });

    /** Highlight one road user's cubes and legend row. */
    function focus(k) { g.style("opacity", it => !k || it.d.key === k ? 1 : 0.12); lg.classed("on", d => d.key === k); }
    const lg = d3.select(legendEl).selectAll("button").data(raw).join("button").attr("type", "button")
      .html(d => `<i class="lg-ico" style="color:${d.color}">${VRU.groupIcon(d.key)}</i><b>${d.n}</b><span>${d.label}</span>`)
      .on("mouseenter focus", (e, d) => focus(d.key)).on("mouseleave blur", () => focus(null));
    d3.select(legendEl).append("p").attr("class", "ward-total").html(`<b>${total}</b> beds, every day, for 11 years`);
  };

  /* ---------- 3D tilt for small cards ---------- */
  VRU.initTilt = function () {
    if (VRU.reduceMotion || !matchMedia("(pointer: fine)").matches) return;
    const SEL = ".insight, .kpis .kpi, .stat-strip > div, .ex-tiles article, .deep-card, .waffle-block, .clock-block, .chip";
    addEventListener("pointermove", e => {
      const el = e.target instanceof Element && e.target.closest(SEL);
      document.querySelectorAll(".tilting").forEach(t => { if (t !== el) { t.classList.remove("tilting"); t.style.transform = ""; } });
      if (!el) return;
      const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      el.classList.add("tilting");
      el.style.transform = `perspective(900px) rotateX(${(-py * 7).toFixed(2)}deg) rotateY(${(px * 9).toFixed(2)}deg) translateZ(6px)`;
    }, { passive: true });
  };

  /* ---------- hero parallax ---------- */
  VRU.initParallax = function () {
    if (VRU.reduceMotion || !matchMedia("(pointer: fine)").matches) return;
    const scene = document.querySelector(".road-scene"), hero = document.querySelector(".hero");
    if (!scene) return;
    hero.addEventListener("pointermove", e => {
      const r = hero.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      scene.style.transform = `perspective(1200px) rotateY(${px * 10}deg) rotateX(${-py * 6}deg)`;
      scene.querySelectorAll(".chip").forEach((c, i) => { c.style.translate = `${px * (14 + i * 10)}px ${py * (10 + i * 8)}px`; });
    });
    hero.addEventListener("pointerleave", () => { scene.style.transform = ""; scene.querySelectorAll(".chip").forEach(c => c.style.translate = ""); });
  };
})(window.VRU);
