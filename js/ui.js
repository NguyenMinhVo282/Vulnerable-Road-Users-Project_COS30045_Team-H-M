
/* =========================================================
   ui.js — shared UI components: tooltip, segmented controls,
   legend chips, count-up, reveal, tables, text binding.
   ========================================================= */
(function (VRU) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  VRU.reduceMotion = reduceMotion;
  /** Transition duration; zero when the user prefers reduced motion. */
  VRU.dur = ms => (reduceMotion ? 0 : ms);

  /* ---------- tooltip ---------- */
  const tip = document.getElementById("tooltip");
  VRU.tooltip = {
    show(html, event) {
      tip.innerHTML = html;
      tip.classList.add("show");
      tip.setAttribute("aria-hidden", "false");
      this.move(event);
    },
    move(event) {
      const pad = 14, r = tip.getBoundingClientRect();
      let x = event.clientX + pad, y = event.clientY + pad;
      if (x + r.width > window.innerWidth - 8) x = event.clientX - r.width - pad;
      if (y + r.height > window.innerHeight - 8) y = event.clientY - r.height - pad;
      tip.style.left = x + "px"; tip.style.top = y + "px";
    },
    hide() { tip.classList.remove("show"); tip.setAttribute("aria-hidden", "true"); }
  };
  /** Build one label/value row for the tooltip. */
  VRU.ttRow = (label, value, color) =>
    `<div class="tt-row"><span>${color ? `<i style="background:${color}"></i>` : ""}${label}</span><b>${value}</b></div>`;

  /* ---------- segmented radio control ---------- */
  VRU.segmented = function (el, onChange) {
    const buttons = Array.from(el.querySelectorAll("button"));
    const set = (value, silent) => {
      buttons.forEach(b => b.setAttribute("aria-checked", String(b.dataset.value === value)));
      if (!silent) onChange(value);
    };
    buttons.forEach((b, i) => {
      b.addEventListener("click", () => set(b.dataset.value));
      b.addEventListener("keydown", e => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const n = buttons[(i + (e.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length];
        n.focus(); set(n.dataset.value);
      });
    });
    return { set };
  };

  /* ---------- legend chips (toggle) ---------- */
  VRU.legend = function (el, items, hidden, onToggle) {
    const sel = d3.select(el).selectAll("button").data(items, d => d.key);
    sel.exit().remove();
    const enter = sel.enter().append("button").attr("type", "button");
    enter.append("i");
    enter.append("span");
    enter.merge(sel)
      .attr("aria-pressed", d => String(!hidden.has(d.key)))
      .attr("title", "Click to show / hide")
      .on("click", (e, d) => onToggle(d.key))
      .call(b => b.select("i").attr("class", d => VRU.GROUP_ICON && VRU.GROUP_ICON[d.key] ? "lg-ico" : null)
        .style("background", d => VRU.GROUP_ICON && VRU.GROUP_ICON[d.key] ? null : d.color).style("color", d => d.color)
        .html(d => VRU.GROUP_ICON && VRU.GROUP_ICON[d.key] ? VRU.groupIcon(d.key) : ""))
      .call(b => b.select("span").text(d => d.label));
  };

  /* ---------- data table ---------- */
  VRU.table = function (el, columns, rows) {
    const t = d3.select(el).html("").append("table");
    t.append("thead").append("tr").selectAll("th").data(columns).join("th").text(c => c.label);
    t.append("tbody").selectAll("tr").data(rows).join("tr")
      .selectAll("td").data(r => columns.map(c => c.fmt ? c.fmt(r[c.key]) : r[c.key])).join("td").text(d => d);
  };

  /* ---------- text binding & count-up ---------- */
  VRU.bindText = function () {
    document.querySelectorAll("[data-v]").forEach(el => {
      const v = VRU.text[el.dataset.v];
      if (v != null) el.textContent = v;
    });
  };
  /** Animate KPI numbers from zero to their computed value. */
  VRU.countUp = function () {
    document.querySelectorAll("[data-count]").forEach(el => {
      const target = VRU.stats[el.dataset.count], dec = +(el.dataset.decimals || 0);
      const f = d3.format(dec ? `,.${dec}f` : ",");
      const pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
      if (reduceMotion) { el.textContent = pre + f(target) + suf; return; }
      d3.select(el).transition().duration(1600).ease(d3.easeCubicOut)
        .tween("text", () => { const i = d3.interpolateNumber(0, target); return t => { el.textContent = pre + f(i(t)) + suf; }; });
    });
  };

  /* ---------- reveal-on-scroll + reading progress ---------- */
  VRU.initReveal = function () {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(el => io.observe(el));
    const bar = document.getElementById("progress-bar");
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      bar.style.width = (h > 0 ? scrollY / h * 100 : 0) + "%";
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  };

  /* ---------- scrollytelling ---------- */
  VRU.scrolly = function (container, onStep) {
    const steps = container.querySelectorAll(".step");
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        steps.forEach(s => s.classList.toggle("is-active", s === e.target));
        onStep(+e.target.dataset.step);
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    steps.forEach(s => io.observe(s));
    steps[0].classList.add("is-active");
  };

  /* ---------- hero background: real trend lines, drawn slowly ---------- */
  VRU.heroBackground = function () {
    const svg = d3.select("#hero-bg");
    const { width, height } = svg.node().getBoundingClientRect();
    svg.attr("viewBox", `0 0 ${width} ${height}`).selectAll("*").remove();
    const x = d3.scaleLinear([2011, 2021], [width * 0.35, width + 20]);
    const y = d3.scaleLinear([0, d3.max(VRU.trends, t => d3.max(t.values, v => v.index)) * 1.05], [height, height * 0.15]);
    const line = d3.line().x(d => x(d.year)).y(d => y(d.index)).curve(d3.curveCatmullRom);
    svg.selectAll("path").data(VRU.trends).join("path")
      .attr("d", d => line(d.values)).attr("fill", "none")
      .attr("stroke", d => d.color).attr("stroke-width", d => d.cat === "vru" ? 2.5 : 1.2)
      .attr("opacity", d => d.cat === "vru" ? 0.5 : 0.18)
      .each(function () {
        if (reduceMotion) return;
        const L = this.getTotalLength();
        d3.select(this).attr("stroke-dasharray", `${L} ${L}`).attr("stroke-dashoffset", L)
          .transition().delay((d, i) => i * 150).duration(2600).ease(d3.easeCubicInOut).attr("stroke-dashoffset", 0);
      });
  };

  /* resize helper: re-render when a container's width changes */
  VRU.onResize = function (el, fn) {
    let w = 0;
    new ResizeObserver(([e]) => {
      const nw = Math.round(e.contentRect.width);
      if (nw && nw !== w) { w = nw; requestAnimationFrame(fn); }
    }).observe(el);
  };
})(window.VRU);
