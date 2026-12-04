
/* =========================================================
   Chapter 3 — three aligned panels sharing one row order:
   total bed days (bar) · average stay (dot) · fatality (lollipop).
   Linked highlighting, re-sorting and car-driver benchmark.
   ========================================================= */
(function (VRU) {
  const PANELS = [
    { key: "beds",  title: "Total bed days",       sub: "Volume of hospital care", fmt: d3.format(","),            tick: d3.format("~s"),  mark: "bar" },
    { key: "avg",   title: "Average length of stay", sub: "Days per admission",    fmt: v => d3.format(".2f")(v) + " d", tick: d3.format(".0f"), mark: "dot" },
    { key: "fatal", title: "In-hospital fatality", sub: "Deaths per 100 admissions", fmt: v => d3.format(".2f")(v) + "%", tick: v => v + "%", mark: "lollipop" }
  ];

  /** Three aligned panels: total bed days, average stay and fatality, with a car-driver benchmark. */
  VRU.burdenChart = function (el) {
    const st = { sort: "avg", hl: null };
    const svg = d3.select(el).append("svg").attr("role", "img").attr("aria-labelledby", "burden-title");
    const root = svg.append("g");
    let first = true;

    /** Redraw this chart for the current size and filter state. */
    function update() {
      const data = VRU.burden.filter(b => VRU.visibleGroups().includes(VRU.groupByKey[b.key]))
        .sort((a, b) => b[st.sort] - a[st.sort]);
      const drv = VRU.burden.find(b => b.key === "Car driver");
      const W = Math.max(320, el.clientWidth || 900);
      const narrow = W < 760;
      const labelW = 128, gap = 26, rowH = 44;
      const m = { top: 56, right: 16, bottom: 30, left: labelW };
      const h = data.length * rowH;
      const H = narrow ? (h + 90) * 3 : m.top + h + m.bottom;
      const pw = narrow ? W - m.left - m.right : (W - m.left - m.right - gap * 2) / 3;
      svg.attr("viewBox", `0 0 ${W} ${H}`).attr("height", H);
      const y = d3.scaleBand(data.map(d => d.key), [0, h]).padding(0.28);
      const t = svg.transition().duration(first ? 0 : VRU.dur(700)).ease(d3.easeCubicInOut);
      const origin = i => narrow ? [m.left, m.top + i * (h + 90)] : [m.left + i * (pw + gap), m.top];

      // row labels (shown once, or once per panel on narrow screens)
      const labelSets = narrow ? [0, 1, 2] : [0];
      root.selectAll("g.labels").data(labelSets).join("g").attr("class", "labels")
        .attr("transform", i => `translate(${m.left - 12},${origin(i)[1]})`)
        .each(function () {
          d3.select(this).selectAll("text").data(data, d => d.key).join("text").attr("class", "row-label")
            .attr("text-anchor", "end").attr("dy", "0.35em").attr("fill", d => d3.color(d.color).brighter(0.5))
            .style("font-weight", d => d.cat === "vru" ? 700 : 500)
            .text(d => d.label)
            .transition(t).attr("y", d => y(d.key) + y.bandwidth() / 2);
        });

      const panels = root.selectAll("g.bpanel").data(PANELS, p => p.key).join(en => {
        const p = en.append("g").attr("class", "bpanel");
        p.append("text").attr("class", "panel-title").attr("y", -34);
        p.append("text").attr("class", "panel-sub").attr("y", -18);
        p.append("g").attr("class", "axis x");
        p.append("g").attr("class", "grid");
        p.append("g").attr("class", "rows");
        p.append("line").attr("class", "ref-line");
        p.append("text").attr("class", "ref-label");
        return p;
      });
      panels.attr("transform", (p, i) => `translate(${origin(i)})`);
      panels.each(function (p) {
        const P = d3.select(this);
        const x = d3.scaleLinear([0, d3.max(data, d => d[p.key]) * 1.12 || 1], [0, pw]).nice();
        P.select(".panel-title").text(p.title + (st.sort === p.key ? "  ▼" : ""));
        P.select(".panel-sub").text(p.sub);
        P.select(".axis.x").attr("transform", `translate(0,${h})`).transition(t).call(d3.axisBottom(x).ticks(Math.max(3, Math.floor(pw / 80))).tickFormat(p.tick).tickSizeOuter(0));
        P.select(".grid").attr("transform", `translate(0,${h})`).transition(t).call(d3.axisBottom(x).ticks(Math.max(3, Math.floor(pw / 80))).tickSize(-h).tickFormat(""));

        const rows = P.select(".rows").selectAll("g.burden-row").data(data, d => d.key).join(en => {
          const r = en.append("g").attr("class", "burden-row");
          r.append("rect").attr("class", "row-bg");
          r.append("line").attr("class", "stem");
          r.append("rect").attr("class", "bar").attr("rx", 4);
          r.append("circle").attr("class", "dotm");
          r.append("text").attr("class", "val-label").attr("dy", "0.35em");
          return r;
        });
        rows.classed("hl", d => st.hl === d.key)
          .attr("tabindex", 0)
          .attr("aria-label", d => `${d.label}: ${p.title} ${p.fmt(d[p.key])}`)
          .on("mouseenter focus", (e, d) => { st.hl = d.key; highlight(); })
          .on("mousemove", (e, d) => VRU.tooltip.show(`<h5>${d.label}</h5>` +
            VRU.ttRow("Admissions", d3.format(",")(d.cases)) + VRU.ttRow("Total bed days", d3.format(",")(d.beds)) +
            VRU.ttRow("Average stay", d3.format(".2f")(d.avg) + " days") + VRU.ttRow("In-hospital deaths", d3.format(",")(d.died)) +
            VRU.ttRow("Fatality rate", d3.format(".2f")(d.fatal) + "%") +
            (d.key !== "Car driver" ? `<div class="muted" style="margin-top:6px">${d3.format(".1f")(d.avg / drv.avg)}× car-driver stay · ${d3.format(".1f")(d.fatal / drv.fatal)}× car-driver fatality</div>` : "") +
            (d.key === "Other" ? `<div class="muted">Pools: ${d.members.join(", ")}</div>` : ""), e))
          .on("mouseleave blur", () => { st.hl = null; highlight(); VRU.tooltip.hide(); });
        rows.select(".row-bg").attr("x", -8).attr("width", pw + 16).attr("height", y.step()).transition(t).attr("y", d => y(d.key) - y.step() * y.paddingInner() / 2);

        const cy = d => y(d.key) + y.bandwidth() / 2;
        const showBar = p.mark === "bar";
        rows.select(".bar").style("display", showBar ? null : "none").attr("fill", d => d.color)
          .transition(t).attr("y", d => y(d.key)).attr("height", y.bandwidth()).attr("x", 0).attr("width", d => x(d[p.key]));
        rows.select(".stem").style("display", p.mark === "lollipop" ? null : "none").attr("stroke", d => d.color).attr("stroke-width", 2.5)
          .transition(t).attr("x1", 0).attr("x2", d => x(d[p.key])).attr("y1", cy).attr("y2", cy);
        rows.select(".dotm").style("display", showBar ? "none" : null).attr("fill", d => d.color).attr("stroke", "#0b1426").attr("stroke-width", 2)
          .attr("r", p.mark === "dot" ? 9 : 7).transition(t).attr("cx", d => x(d[p.key])).attr("cy", cy);
        if (p.mark === "dot") {
          P.select(".rows").selectAll("line.track").data(data, d => d.key).join("line").attr("class", "track").lower()
            .attr("stroke", "rgba(160,184,230,.1)").attr("stroke-width", 1.5).transition(t).attr("x1", 0).attr("x2", pw).attr("y1", cy).attr("y2", cy);
        }
        rows.select(".val-label").text(d => p.fmt(d[p.key]))
          .transition(t).attr("x", d => x(d[p.key]) + (showBar ? 6 : 14)).attr("y", cy);

        // car-driver benchmark
        const rx = x(drv[p.key]), show = data.some(d => d.key === "Car driver");
        P.select(".ref-line").style("display", show ? null : "none").transition(t).attr("x1", rx).attr("x2", rx).attr("y1", -6).attr("y2", h);
        P.select(".ref-label").style("display", show ? null : "none").attr("y", -6).attr("text-anchor", "middle")
          .text("car driver").transition(t).attr("x", rx);
      });

      /** Emphasise the hovered road user in all panels. */
      function highlight() {
        root.selectAll("g.burden-row").classed("hl", d => st.hl === d.key)
          .style("opacity", d => st.hl && st.hl !== d.key ? 0.35 : 1);
      }
      svg.attr("aria-label", `Three aligned panels comparing total bed days, average stay and in-hospital fatality for ${data.map(d => d.label).join(", ")}.`);
      first = false;
    }

    const sortCtl = VRU.segmented(document.getElementById("burden-sort"), v => { st.sort = v; update(); });
    VRU.onResize(el, update);
    VRU.onState(update);

    VRU.table(document.getElementById("burden-table"), [
      { key: "label", label: "Road user" }, { key: "cases", label: "Admissions", fmt: d3.format(",") },
      { key: "beds", label: "Bed days", fmt: d3.format(",") }, { key: "avg", label: "Avg stay (days)", fmt: d3.format(".2f") },
      { key: "died", label: "Deaths", fmt: d3.format(",") }, { key: "fatal", label: "Fatality %", fmt: d3.format(".2f") }
    ], VRU.burden);

    return { update, reset() { st.sort = "avg"; sortCtl.set("avg", true); update(); } };
  };
})(window.VRU);
