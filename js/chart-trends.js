
/* =========================================================
   Chapter 1 — multi-series line chart with three measures
   (cases / index / YoY %), reporting breaks, COVID band,
   legend toggling, crosshair tooltip, direct end labels and
   scroll-driven annotations.
   ========================================================= */
(function (VRU) {
  const MODES = {
    cases: { acc: d => d.cases, sub: "Admitted cases per year · y-axis starts at zero", axis: "Hospitalised cases", fmt: d3.format(","), tick: d3.format("~s") },
    index: { acc: d => d.index, sub: "Index, 2011 = 100 · shows relative growth regardless of group size", axis: "Index (2011 = 100)", fmt: d3.format(".1f"), tick: d3.format("d") },
    yoy:   { acc: d => d.yoy,   sub: "Year-on-year % change in admitted cases", axis: "YoY change (%)", fmt: v => (v > 0 ? "+" : "") + d3.format(".1f")(v) + "%", tick: v => (v > 0 ? "+" : "") + v + "%" }
  };

  /** Chapter 1 line chart: count, index and year-on-year modes with reporting-break annotations. */
  VRU.trendsChart = function (el) {
    const st = { mode: "cases", hidden: new Set(), hl: [], notes: [], breaks: false };
    const root = d3.select(el);
    const svg = root.append("svg").attr("role", "img").attr("aria-labelledby", "trend-title");
    const g = svg.append("g");
    const gGrid = g.append("g").attr("class", "grid");
    const gCovid = g.append("g");
    const gBreaks = g.append("g");
    const gX = g.append("g").attr("class", "axis");
    const gY = g.append("g").attr("class", "axis");
    const yTitle = g.append("text").attr("class", "axis-title");
    const gRef = g.append("g");
    const gSeries = g.append("g");
    const gNotes = g.append("g").attr("class", "annot");
    const gHover = g.append("g").style("pointer-events", "none").style("display", "none");
    const overlay = g.append("rect").attr("fill", "transparent");
    let first = true;

    const legendEl = document.getElementById("trend-legend");
    /** Refresh the legend for the groups allowed by the global filter. */
    function drawLegend() {
      VRU.legend(legendEl, VRU.visibleGroups(), st.hidden, key => { st.hidden.has(key) ? st.hidden.delete(key) : st.hidden.add(key); update(); });
    }

    /** Redraw this chart for the current size and filter state. */
    function update() {
      drawLegend();
      const M = MODES[st.mode];
      document.getElementById("trend-sub").textContent = M.sub;
      const W = Math.max(320, el.clientWidth || 800);
      const H = Math.max(340, Math.min(480, W * 0.56));
      const m = { top: 28, right: W < 560 ? 92 : 118, bottom: 36, left: 56 };
      const w = W - m.left - m.right, h = H - m.top - m.bottom;
      svg.attr("viewBox", `0 0 ${W} ${H}`).attr("height", H);
      g.attr("transform", `translate(${m.left},${m.top})`);

      const series = VRU.trends.filter(s => VRU.visibleGroups().includes(VRU.groupByKey[s.key]) && !st.hidden.has(s.key));
      const pts = series.flatMap(s => s.values.filter(v => M.acc(v) != null).map(M.acc));
      const x = d3.scaleLinear([2011, 2021], [0, w]);
      let y;
      if (st.mode === "cases") y = d3.scaleLinear([0, d3.max(pts) || 1], [h, 0]).nice();
      else if (st.mode === "index") y = d3.scaleLinear([Math.min(80, d3.min(pts)), Math.max(120, d3.max(pts))], [h, 0]).nice();
      else { const a = d3.max(pts, Math.abs) || 10; y = d3.scaleLinear([-a, a], [h, 0]).nice(); }
      const t = svg.transition().duration(first ? 0 : VRU.dur(750)).ease(d3.easeCubicInOut);

      // axes & grid
      gX.attr("transform", `translate(0,${h})`).transition(t).call(d3.axisBottom(x).ticks(W < 560 ? 6 : 11).tickFormat(d3.format("d")).tickSizeOuter(0));
      gY.transition(t).call(d3.axisLeft(y).ticks(6).tickFormat(M.tick));
      gGrid.transition(t).call(d3.axisLeft(y).ticks(6).tickSize(-w).tickFormat(""));
      yTitle.attr("x", -m.left + 4).attr("y", -14).text(M.axis);

      // reference line: zero (YoY) or 100 (index)
      const ref = st.mode === "yoy" ? 0 : st.mode === "index" ? 100 : null;
      gRef.selectAll("line").data(ref == null ? [] : [ref]).join("line")
        .attr("x1", 0).attr("x2", w).attr("stroke", "rgba(234,240,250,.35)").attr("stroke-width", 1)
        .transition(t).attr("y1", y).attr("y2", y);

      // COVID band
      gCovid.selectAll("rect").data([2020]).join("rect").attr("class", "covid-band")
        .attr("x", x(2019.5)).attr("width", x(2020.5) - x(2019.5)).attr("y", 0).attr("height", h);
      gCovid.selectAll("text").data([2020]).join("text").attr("class", "covid-label")
        .attr("x", x(2020)).attr("y", h - 8).attr("text-anchor", "middle").text("COVID-19");

      // reporting breaks
      const bk = gBreaks.selectAll("g").data(VRU.BREAKS).join(en => { const gg = en.append("g"); gg.append("line").attr("class", "break-line"); gg.append("text").attr("class", "break-label"); return gg; });
      bk.select("line").attr("x1", d => x(d.year)).attr("x2", d => x(d.year)).attr("y1", -6).attr("y2", h).attr("stroke-width", st.breaks ? 2.2 : 1.2);
      bk.select("text").attr("x", d => x(d.year) + 5).attr("y", -10).text(d => d.label).style("font-size", st.breaks ? "12.5px" : null);

      // series
      const line = d3.line().defined(d => M.acc(d) != null).x(d => x(d.year)).y(d => y(M.acc(d))).curve(d3.curveMonotoneX);
      const isDim = k => st.hl.length && !st.hl.includes(k);
      const ss = gSeries.selectAll("g.series").data(series, d => d.key).join(
        en => { const s = en.append("g").attr("class", "series"); s.append("path"); s.append("text").attr("class", "end-label").attr("dy", "0.35em"); return s; },
        up => up, ex => ex.transition().duration(VRU.dur(300)).style("opacity", 0).remove());
      ss.select("path").attr("stroke", d => d.color)
        .attr("stroke-width", d => st.hl.includes(d.key) ? 3.6 : d.cat === "vru" ? 2.6 : 2)
        .attr("stroke-dasharray", d => d.cat === "other" ? "5 4" : null)
        .classed("dim", d => isDim(d.key))
        .transition(t).attr("d", d => line(d.values));
      if (first && !VRU.reduceMotion) {
        ss.select("path").each(function () {
          const L = this.getTotalLength();
          d3.select(this).attr("stroke-dasharray", `${L} ${L}`).attr("stroke-dashoffset", L)
            .transition().duration(1800).ease(d3.easeCubicInOut).attr("stroke-dashoffset", 0)
            .on("end", function (d) { d3.select(this).attr("stroke-dasharray", d.cat === "other" ? "5 4" : null); });
        });
      }

      // direct end labels with simple collision avoidance
      const ends = series.map(s => ({ key: s.key, label: s.short, color: s.color, y: y(M.acc(s.values[10])) })).sort((a, b) => a.y - b.y);
      for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 14) ends[i].y = ends[i - 1].y + 14;
      const endY = Object.fromEntries(ends.map(e => [e.key, e.y]));
      ss.select("text.end-label").text(d => d.short).attr("fill", d => d3.color(d.color).brighter(0.5))
        .classed("dim", d => isDim(d.key)).attr("x", w + 8)
        .transition(t).attr("y", d => endY[d.key]);

      // annotations
      const notes = st.notes.filter(n => series.some(s => s.key === n.key));
      const nn = gNotes.selectAll("g.note").data(notes, d => d.key + d.year + st.mode).join(en => {
        const a = en.append("g").attr("class", "note").style("opacity", 0);
        a.append("circle").attr("r", 5).attr("fill", "#0b1426").attr("stroke-width", 2.5);
        a.append("rect").attr("class", "annot-bg").attr("rx", 4);
        a.append("text");
        return a;
      }, up => up, ex => ex.remove());
      nn.each(function (d) {
        const s = series.find(s => s.key === d.key), v = s.values.find(v => v.year === d.year);
        const px = x(d.year), py = y(M.acc(v));
        const a = d3.select(this);
        a.select("circle").attr("cx", px).attr("cy", py).attr("stroke", s.color);
        const txt = a.select("text").text(d.text).attr("x", px + (d.dx || -10)).attr("y", py + (d.dy || -16)).attr("text-anchor", d.anchor || "end");
        const bb = txt.node().getBBox();
        a.select("rect").attr("x", bb.x - 5).attr("y", bb.y - 2).attr("width", bb.width + 10).attr("height", bb.height + 4);
      });
      nn.transition().delay(VRU.dur(500)).duration(VRU.dur(400)).style("opacity", 1);

      // crosshair hover
      overlay.attr("width", w).attr("height", h)
        .on("mouseenter", () => gHover.style("display", null))
        .on("mouseleave", () => { gHover.style("display", "none"); VRU.tooltip.hide(); })
        .on("mousemove", event => {
          const [mx] = d3.pointer(event);
          const yr = Math.round(x.invert(mx));
          const rows = series.map(s => ({ s, v: s.values.find(v => v.year === yr) })).filter(r => M.acc(r.v) != null)
            .sort((a, b) => M.acc(b.v) - M.acc(a.v));
          gHover.selectAll("line").data([yr]).join("line").attr("class", "hover-rule").attr("x1", x(yr)).attr("x2", x(yr)).attr("y1", 0).attr("y2", h);
          gHover.selectAll("circle").data(rows, r => r.s.key).join("circle").attr("r", 4.5).attr("fill", r => r.s.color).attr("stroke", "#0b1426").attr("stroke-width", 2)
            .attr("cx", x(yr)).attr("cy", r => y(M.acc(r.v)));
          const brk = VRU.BREAKS.find(b => b.year === yr);
          VRU.tooltip.show(`<h5>${yr}${yr === 2020 ? " · COVID-19" : ""}</h5>` +
            rows.map(r => VRU.ttRow(r.s.short, M.fmt(M.acc(r.v)), r.s.color)).join("") +
            (st.mode !== "yoy" && rows.length ? `<div class="muted" style="margin-top:6px">YoY: ${rows.map(r => r.v.yoy == null ? "–" : (r.v.yoy > 0 ? "+" : "") + r.v.yoy.toFixed(1) + "%").slice(0, 3).join(" · ")} (top 3)</div>` : "") +
            (brk ? `<div class="muted" style="margin-top:6px;color:#ffb4b4">⚠ ${brk.label}</div>` : ""), event);
        });

      svg.attr("aria-label", `Line chart of ${M.axis.toLowerCase()} for ${series.map(s => s.label).join(", ")}, 2011 to 2021.`);
      first = false;
    }

    // scroll steps → chart states (numbers in notes are computed, not typed)
    function setStep(i) {
      const S = VRU.stats, f = VRU.fmt;
      const steps = [
        { mode: "cases", hl: [], notes: [], breaks: false },
        { mode: "index", hl: ["Pedal cyclist"], notes: [{ key: "Pedal cyclist", year: 2021, text: `Cyclists ${f.signed(S.cycGrowth)} since 2011` }], breaks: false },
        { mode: "yoy", hl: ["Pedal cyclist", "Car driver"], notes: [
          { key: "Pedal cyclist", year: 2020, text: `Cyclists ${f.signed(S.cyc2020)}` },
          { key: "Car driver", year: 2020, text: `Car drivers ${f.signed(S.drv2020)}`, dy: 22 }], breaks: false },
        { mode: "cases", hl: ["Pedestrian"], notes: [{ key: "Pedestrian", year: 2021, text: `Pedestrians ${f.signed(S.pedGrowth)} since 2011`, dy: -14 }], breaks: false },
        { mode: "cases", hl: [], notes: [], breaks: true }
      ];
      const s = steps[i];
      Object.assign(st, { hl: s.hl, notes: s.notes, breaks: s.breaks });
      if (st.mode !== s.mode) { st.mode = s.mode; modeCtl.set(s.mode, true); }
      update();
    }

    const modeCtl = VRU.segmented(document.getElementById("trend-mode"), v => { st.mode = v; st.notes = []; update(); });
    VRU.onResize(el, update);
    VRU.onState(() => update());

    VRU.table(document.getElementById("trend-table"),
      [{ key: "year", label: "Year" }, ...VRU.GROUPS.map(g => ({ key: g.key, label: g.short, fmt: d3.format(",") }))],
      VRU.YEARS.map((yr, i) => Object.assign({ year: yr }, ...VRU.trends.map(s => ({ [s.key]: s.values[i].cases })))));

    return { update, setStep, reset() { st.hidden.clear(); st.mode = "cases"; modeCtl.set("cases", true); setStep(0); } };
  };
})(window.VRU);
