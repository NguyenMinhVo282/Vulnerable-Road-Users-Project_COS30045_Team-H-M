
/* =========================================================
   main.js — boot screen, hash router with directional wipe
   transitions, sliding tab ink, section rail, keyboard
   shortcuts, cursor spotlight, global filter, lazy charts.
   ========================================================= */
(async function (VRU) {
  const TABS = ["overview", "demographics", "burden", "explorer", "about"];
  const charts = {};

  /* ---------- boot screen ---------- */
  const boot = document.getElementById("boot");
  const bootBar = document.getElementById("boot-bar"), bootN = document.getElementById("boot-n");
  let fake = 0;
  const bootTimer = setInterval(() => { fake = Math.min(90, fake + 7); bootBar.style.width = fake + "%"; }, 80);

  try {
    await VRU.load();
    await VRU.loadExtra();
    await VRU.loadDepth();
  } catch (err) {
    clearInterval(bootTimer);
    boot.querySelector(".boot-t").innerHTML = `<b>Data could not be loaded.</b><br>Open the site through a web server (e.g. <code>python -m http.server</code>), not as a local file.<br><small>${err}</small>`;
    throw err;
  }
  clearInterval(bootTimer);
  bootBar.style.width = "100%";
  d3.select(bootN).transition().duration(VRU.dur(700)).tween("t", () => { const i = d3.interpolateRound(0, VRU.stats.totalCases); return t => bootN.textContent = d3.format(",")(i(t)); });
  setTimeout(() => boot.classList.add("done"), VRU.reduceMotion ? 0 : 850);

  VRU.text.bedsPerDay = d3.format(",.0f")(VRU.bedsPerDay());
  VRU.bindText();
  VRU.initContextDrawer();
  dispatchEvent(new Event("vru:ready"));
  VRU.initTilt();
  VRU.initParallax();
  VRU.initReveal();

  /* ---------- lazy chart builders ---------- */
  const builders = {
    overview() {
      VRU.buildFrame("overview");
      VRU.heroBackground();
      VRU.countUp();
      VRU.waffle(document.getElementById("waffle"));
      charts.trends = VRU.trendsChart(document.getElementById("trend-chart"));
      charts.trends.setStep(0);
      VRU.scrolly(document.getElementById("scrolly-trends"), i => charts.trends.setStep(i));
      charts.radial = VRU.radialChart(document.getElementById("radial-chart"));
      charts.map = VRU.stateMap(document.getElementById("state-map"), document.getElementById("state-detail"));
    },
    demographics() {
      VRU.buildFrame("demographics"); VRU.foldDeepDive("demographics");
      charts.demo = VRU.demographicsChart(document.getElementById("heat-chart"), document.getElementById("bar-chart"));
      charts.sankey = VRU.sankeyChart(document.getElementById("sankey-chart"));
    },
    burden() {
      VRU.buildFrame("burden"); VRU.foldDeepDive("burden");
      charts.burden = VRU.burdenChart(document.getElementById("burden-chart"));
      VRU.wardChart(document.getElementById("ward-chart"), document.getElementById("ward-legend"));
      charts.ageSev = VRU.ageSeverityChart(document.getElementById("agesev-chart"));
      charts.sevTrend = VRU.severityTrendChart(document.getElementById("sevtrend-chart"));
      d3.select("#shift-legend").selectAll("span").data(VRU.GROUPS).join("span").html(d => `<i style="background:${d.color}"></i>${d.label}`);
      charts.shift = VRU.shiftChart(document.getElementById("shift-chart"));
      charts.bubble = VRU.bubbleChart(document.getElementById("bubble-chart"));
      charts.remote = VRU.remoteChart(document.getElementById("remote-chart"));
      charts.score = VRU.scorecard(document.getElementById("scorecard"));
    },
    explorer() { charts.explorer = VRU.explorer(); },
    about() {
      VRU.renderReferences(document.getElementById("ref-list"));
      VRU.funnel(document.getElementById("funnel-chart"));
      VRU.columnChips(document.getElementById("col-chips"));
      const rows = VRU.validate();
      const t = d3.select("#validation").append("table").attr("class", "checks");
      t.append("thead").html("<tr><th>Check</th><th>Result</th><th>Status</th></tr>");
      t.append("tbody").selectAll("tr").data(rows).join("tr").html(([c, r, ok]) =>
        `<td>${c}</td><td>${r}</td><td class="${ok ? "pass" : "fail"}">${ok ? "✓ Pass" : "✗ Fail"}</td>`);
    }
  };
  const built = new Set();

  /* ---------- section rail (dot navigation) ---------- */
  const rail = document.getElementById("rail");
  let railIO;
  /** Create the dot navigation for the sections of the current tab. */
  function buildRail(tab) {
    if (railIO) railIO.disconnect();
    const panel = document.getElementById(tab);
    const targets = Array.from(panel.querySelectorAll(".hero, .chapter-hero, .chapter-intro, .subsection, .insights, .explorer-grid, .section-h"))
      .filter(el => !el.closest(".hero") || el.classList.contains("hero"));
    targets.forEach((el, i) => { if (!el.id) el.id = `${tab}-sec-${i}`; });
    const label = el => (el.querySelector(".chapter-tag, h2, h3") || el).textContent.trim().replace(/\s+/g, " ").slice(0, 48) || "Top";
    d3.select(rail).selectAll("a").data(targets, d => d.id).join("a")
      .attr("href", d => "#" + d.id).attr("aria-label", d => label(d))
      .html(d => `<span>${label(d)}</span>`)
      .on("click", (e, d) => { e.preventDefault(); d.scrollIntoView({ behavior: VRU.reduceMotion ? "auto" : "smooth", block: "start" }); });
    railIO = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) d3.select(rail).selectAll("a").classed("on", d => d === e.target);
    }), { rootMargin: "-40% 0px -55% 0px" });
    targets.forEach(t => railIO.observe(t));
    d3.select(rail).select("a").classed("on", true);
  }

  /* ---------- sliding tab ink ---------- */
  const ink = document.getElementById("tab-ink");
  /** Slide the highlight under the active tab button. */
  function moveInk(btn) {
    ink.style.width = btn.offsetWidth + "px";
    ink.style.transform = `translateX(${btn.offsetLeft}px)`;
  }

  /* ---------- router with directional wipe ---------- */
  const tabButtons = Array.from(document.querySelectorAll(".tabs [role=tab]"));
  const wipe = document.getElementById("wipe");
  let current = null;
  /** Show one panel, build its charts on first visit and update navigation. */
  function render(tab) {
    TABS.forEach(t => { document.getElementById(t).hidden = t !== tab; });
    tabButtons.forEach(b => { const on = b.dataset.tab === tab; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; if (on) moveInk(b); });
    if (!built.has(tab)) { built.add(tab); builders[tab](); }
    document.querySelectorAll(`#${tab} .reveal`).forEach(el => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add("in"); });
    window.scrollTo(0, 0);
    buildRail(tab);
    VRU.tooltip.hide();
    document.title = `${document.getElementById("tab-" + tab).textContent} · Vulnerable Road Users in Australia`;
  }
  /** Switch to a tab, with a transition between chapters. */
  function show(tab) {
    if (!TABS.includes(tab)) tab = "overview";
    if (tab === current) return;
    const dir = current == null ? 0 : TABS.indexOf(tab) > TABS.indexOf(current) ? 1 : -1;
    current = tab;
    if (!dir || VRU.reduceMotion) { render(tab); return; }
    wipe.className = "wipe run " + (dir > 0 ? "fwd" : "back");
    setTimeout(() => render(tab), 380);
    setTimeout(() => { wipe.className = "wipe"; }, 900);
  }
  const go = tab => { if (location.hash !== "#" + tab) location.hash = tab; else show(tab); };
  addEventListener("hashchange", () => {
    const h = location.hash.slice(1);
    if (TABS.includes(h)) show(h);
  });
  tabButtons.forEach((b, i) => {
    b.addEventListener("click", () => go(b.dataset.tab));
    b.addEventListener("keydown", e => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.stopPropagation();
      const n = tabButtons[(i + (e.key === "ArrowRight" ? 1 : -1) + tabButtons.length) % tabButtons.length];
      n.focus(); go(n.dataset.tab);
    });
  });
  document.querySelectorAll("[data-goto]").forEach(b => b.addEventListener("click", () => go(b.dataset.goto)));
  document.querySelectorAll("[data-tab-link]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); go(a.dataset.tabLink); }));
  addEventListener("resize", () => { const b = tabButtons.find(b => b.getAttribute("aria-selected") === "true"); if (b) moveInk(b); });

  // global keyboard shortcuts: ← / → between chapters (ignored while typing or on controls)
  addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target instanceof Element && e.target.closest("input, textarea, select, [role=radio], [role=tab], [contenteditable]")) return;
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const i = TABS.indexOf(current) + (e.key === "ArrowRight" ? 1 : -1);
    if (i >= 0 && i < TABS.length) go(TABS[i]);
  });

  /* ---------- cursor spotlight on cards ---------- */
  if (!VRU.reduceMotion && matchMedia("(pointer: fine)").matches) {
    addEventListener("pointermove", e => {
      const card = e.target instanceof Element && e.target.closest(".chart-card, .glass, .insight, .kpi");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - r.left) + "px");
      card.style.setProperty("--my", (e.clientY - r.top) + "px");
    }, { passive: true });
  }

  /* ---------- global filter ---------- */
  const hints = { all: "Showing all road users", vru: "Showing pedestrians, pedal cyclists and motorcyclists", car: "Showing car drivers and car passengers" };
  const filterCtl = VRU.segmented(document.getElementById("group-filter"), v => {
    document.getElementById("filter-hint").textContent = hints[v];
    VRU.setState({ filter: v });
  });
  document.getElementById("reset-all").addEventListener("click", () => {
    filterCtl.set("all");
    document.querySelectorAll(".segmented:not(#group-filter):not(#ex-sex):not(#ex-area)").forEach(s => {
      const firstBtn = s.querySelector("button");
      s.querySelectorAll("button").forEach(b => b.setAttribute("aria-checked", String(b === firstBtn)));
    });
    ["trends", "demo", "burden", "explorer"].forEach(k => charts[k] && charts[k].reset && charts[k].reset());
    VRU.setState({});
  });

  show(location.hash.slice(1) || "overview");
})(window.VRU);
