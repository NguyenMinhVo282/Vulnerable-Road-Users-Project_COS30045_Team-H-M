
/* =========================================================
   chart-depth.js — analytical depth:
   · Wilson 95% confidence intervals for fatality rates
   · severity by age (links Chapter 2 → Chapter 3)
   · severity over time (is each injury getting worse?)
   ========================================================= */
(function (VRU) {
  const f1 = d3.format(".1f"), f2 = d3.format(".2f"), fInt = d3.format(",");
  const groupOf = ru => (VRU.groupByKey[ru] ? ru : "Other");

  /* Wilson score interval for a proportion k/n, returned in percent. */
  VRU.wilson = function (k, n, z = 1.96) {
    if (!n) return [0, 0];
    const p = k / n, z2 = z * z, den = 1 + z2 / n;
    const centre = (p + z2 / (2 * n)) / den;
    const half = (z * Math.sqrt(p * (1 - p) / n + z2 / (4 * n * n))) / den;
    return [Math.max(0, centre - half) * 100, Math.min(1, centre + half) * 100];
  };
  /** Format a Wilson interval for display. */
  VRU.ciText = (k, n) => { const [lo, hi] = VRU.wilson(k, n); return `95% CI ${f2(lo)}–${f2(hi)}%`; };

  /** Load age-by-severity data (Q8) and derive the related statistics. */
  VRU.loadDepth = async function () {
    const q8 = await d3.csv("data/q8_age_severity.csv", d3.autoType);
    VRU.raw.q8 = q8;
    VRU.ageSev = Array.from(d3.rollup(q8, v => ({ cases: d3.sum(v, d => d.cases), beds: d3.sum(v, d => d.bed_days), died: d3.sum(v, d => d.died) }),
      d => groupOf(d["Road user"]), d => d["Age group"]), ([group, m]) => VRU.AGES.map(age => {
        const v = m.get(age) || { cases: 0, beds: 0, died: 0 };
        return { group, age, ...v, avg: v.cases ? v.beds / v.cases : null, fatal: v.cases ? v.died / v.cases * 100 : null };
      })).flat();
    const P = a => VRU.ageSev.find(d => d.group === "Pedestrian" && d.age === a);
    const S = VRU.stats;
    S.ped75Avg = P("75+").avg; S.ped75Fatal = P("75+").fatal; S.ped2639Avg = P("26-39").avg;
    S.pedOldYoungRatio = P("75+").avg / P("26-39").avg;
    // severity trend: avg stay 2011 vs 2021 for pedestrians
    const pt = VRU.trends.find(t => t.key === "Pedestrian").values;
    S.pedAvg2011 = pt[0].beds / pt[0].cases; S.pedAvg2021 = pt[10].beds / pt[10].cases;
    Object.assign(VRU.text, {
      ped75Avg: f1(S.ped75Avg) + " days", ped75Fatal: f2(S.ped75Fatal) + "%", ped2639Avg: f1(S.ped2639Avg) + " days",
      pedOldYoungRatio: f1(S.pedOldYoungRatio) + "×", ped75FatalCI: VRU.ciText(P("75+").died, P("75+").cases),
      pedAvg2011: f2(S.pedAvg2011) + " days", pedAvg2021: f2(S.pedAvg2021) + " days"
    });
  };

  /* ---------- severity by age ---------- */
  VRU.ageSeverityChart = function (el) {
    const st = { metric: "avg", hidden: new Set(["Car passenger", "Other"]) };
    const svg = d3.select(el).append("svg").attr("role", "img").attr("aria-labelledby", "agesev-title");
    /** Redraw this chart for the current size and filter state. */
    function update() {
      const vis = VRU.GROUPS.filter(g => VRU.visibleGroups().includes(g));
      VRU.legend(document.getElementById("agesev-legend"), vis, st.hidden, k => { st.hidden.has(k) ? st.hidden.delete(k) : st.hidden.add(k); update(); });
      const series = vis.filter(g => !st.hidden.has(g.key)).map(g => ({ ...g, values: VRU.ageSev.filter(d => d.group === g.key && d.cases >= 100) }));
      const W = Math.max(320, el.clientWidth || 800), H = 380, m = { top: 20, right: 110, bottom: 40, left: 56 }, w = W - m.left - m.right, h = H - m.top - m.bottom;
      svg.attr("viewBox", `0 0 ${W} ${H}`).attr("height", H);
      const isF = st.metric === "fatal";
      const val = d => isF ? d.fatal : d.avg;
      const ci = d => VRU.wilson(d.died, d.cases);
      const x = d3.scalePoint(VRU.AGES, [0, w]).padding(0.3);
      const ymax = d3.max(series, s => d3.max(s.values, d => isF ? ci(d)[1] : d.avg)) || 1;
      const y = d3.scaleLinear([0, ymax * 1.08], [h, 0]).nice();
      const g = svg.selectAll("g.root").data([0]).join(en => { const r = en.append("g").attr("class", "root"); ["grid", "axis ax", "axis ay", "lines"].forEach(c => r.append("g").attr("class", c)); r.append("text").attr("class", "axis-title yt"); r.append("text").attr("class", "axis-title xt"); return r; })
        .attr("transform", `translate(${m.left},${m.top})`);
      const t = svg.transition().duration(VRU.dur(700));
      g.select(".ax").attr("transform", `translate(0,${h})`).call(d3.axisBottom(x).tickSizeOuter(0));
      g.select(".ay").transition(t).call(d3.axisLeft(y).ticks(6).tickFormat(isF ? d => d + "%" : d => d + " d"));
      g.select(".grid").transition(t).call(d3.axisLeft(y).ticks(6).tickSize(-w).tickFormat(""));
      g.select(".yt").attr("x", -m.left + 4).attr("y", -6).text(isF ? "In-hospital fatality (with 95% CI)" : "Average length of stay");
      g.select(".xt").attr("x", w).attr("y", h + 34).attr("text-anchor", "end").text("Age group →");
      const line = d3.line().x(d => x(d.age)).y(d => y(val(d))).curve(d3.curveMonotoneX);
      const sg = g.select(".lines").selectAll("g.s").data(series, d => d.key).join(en => { const q = en.append("g").attr("class", "s"); q.append("path").attr("fill", "none").attr("stroke-width", 2.6); q.append("g").attr("class", "pts"); q.append("text").attr("class", "end-label").attr("dy", "0.35em"); return q; });
      sg.select("path").attr("stroke", d => d.color).transition(t).attr("d", d => line(d.values));
      sg.each(function (s) {
        const pg = d3.select(this).select(".pts").selectAll("g.p").data(s.values, d => d.age).join(en => { const q = en.append("g").attr("class", "p"); q.append("line").attr("class", "ci"); q.append("circle").attr("r", 4.5); return q; });
        pg.select("line").attr("stroke", s.color).attr("stroke-opacity", 0.55).attr("stroke-width", 2).style("display", isF ? null : "none")
          .transition(t).attr("x1", d => x(d.age)).attr("x2", d => x(d.age)).attr("y1", d => y(ci(d)[0])).attr("y2", d => y(ci(d)[1]));
        pg.select("circle").attr("fill", s.color).attr("stroke", "#0b1426").attr("stroke-width", 1.5)
          .on("mousemove", (e, d) => VRU.tooltip.show(`<h5>${s.label} · ${d.age}</h5>` + VRU.ttRow("Admissions", fInt(d.cases)) + VRU.ttRow("Average stay", f2(d.avg) + " d") +
            VRU.ttRow("Fatality", f2(d.fatal) + "%") + `<div class="muted" style="margin-top:6px">${VRU.ciText(d.died, d.cases)} · ${fInt(d.died)} deaths</div>`, e))
          .on("mouseleave", () => VRU.tooltip.hide())
          .transition(t).attr("cx", d => x(d.age)).attr("cy", d => y(val(d)));
      });
      const ends = series.map(s => ({ key: s.key, y: y(val(s.values[s.values.length - 1])) })).sort((a, b) => a.y - b.y);
      for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 14) ends[i].y = ends[i - 1].y + 14;
      sg.select("text").attr("x", w + 10).attr("fill", d => d.color).style("font-weight", 600).style("font-size", "12px").text(d => d.short)
        .transition(t).attr("y", d => (ends.find(e => e.key === d.key) || { y: 0 }).y);
      svg.attr("aria-label", `Line chart of ${isF ? "fatality rate" : "average stay"} by age group for ${series.map(s => s.label).join(", ")}`);
    }
    VRU.segmented(document.getElementById("agesev-metric"), v => { st.metric = v; update(); });
    VRU.onResize(el, update); VRU.onState(update);
    return { update };
  };

  /* ---------- severity over time ---------- */
  VRU.severityTrendChart = function (el) {
    const hidden = new Set(["Car passenger", "Other"]);
    const svg = d3.select(el).append("svg").attr("role", "img").attr("aria-labelledby", "sevtrend-title");
    /** Redraw this chart for the current size and filter state. */
    function update() {
      const vis = VRU.trends.filter(s => VRU.visibleGroups().some(g => g.key === s.key));
      VRU.legend(document.getElementById("sevtrend-legend"), vis, hidden, k => { hidden.has(k) ? hidden.delete(k) : hidden.add(k); update(); });
      const series = vis.filter(s => !hidden.has(s.key)).map(s => ({ ...s, pts: s.values.map(v => ({ year: v.year, avg: v.beds / v.cases })) }));
      const W = Math.max(320, el.clientWidth || 800), H = 340, m = { top: 26, right: 110, bottom: 34, left: 56 }, w = W - m.left - m.right, h = H - m.top - m.bottom;
      svg.attr("viewBox", `0 0 ${W} ${H}`).attr("height", H);
      const x = d3.scaleLinear([2011, 2021], [0, w]);
      const y = d3.scaleLinear([0, (d3.max(series, s => d3.max(s.pts, p => p.avg)) || 1) * 1.1], [h, 0]).nice();
      const g = svg.selectAll("g.root").data([0]).join(en => { const r = en.append("g").attr("class", "root"); ["grid", "brk", "axis ax", "axis ay", "lines"].forEach(c => r.append("g").attr("class", c)); r.append("text").attr("class", "axis-title yt"); return r; })
        .attr("transform", `translate(${m.left},${m.top})`);
      const t = svg.transition().duration(VRU.dur(700));
      g.select(".ax").attr("transform", `translate(0,${h})`).call(d3.axisBottom(x).ticks(11).tickFormat(d3.format("d")).tickSizeOuter(0));
      g.select(".ay").transition(t).call(d3.axisLeft(y).ticks(5).tickFormat(d => d + " d"));
      g.select(".grid").transition(t).call(d3.axisLeft(y).ticks(5).tickSize(-w).tickFormat(""));
      g.select(".yt").attr("x", -m.left + 4).attr("y", -12).text("Average length of stay (bed days per admission) · zero baseline");
      g.select(".brk").selectAll("g").data(VRU.BREAKS).join(en => { const b = en.append("g"); b.append("line").attr("class", "break-line"); b.append("text").attr("class", "break-label"); return b; })
        .call(b => b.select("line").attr("x1", d => x(d.year)).attr("x2", d => x(d.year)).attr("y1", 0).attr("y2", h))
        .call(b => b.select("text").attr("x", d => x(d.year) + 4).attr("y", 10).text(d => d.label));
      const line = d3.line().x(d => x(d.year)).y(d => y(d.avg)).curve(d3.curveMonotoneX);
      const sg = g.select(".lines").selectAll("g.s").data(series, d => d.key).join(en => { const q = en.append("g").attr("class", "s"); q.append("path").attr("fill", "none").attr("stroke-width", 2.6); q.append("text").attr("class", "end-label").attr("dy", "0.35em"); return q; });
      sg.select("path").attr("stroke", d => d.color).attr("stroke-dasharray", d => d.cat === "other" ? "5 4" : null).transition(t).attr("d", d => line(d.pts));
      const ends = series.map(s => ({ key: s.key, y: y(s.pts[10].avg) })).sort((a, b) => a.y - b.y);
      for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 14) ends[i].y = ends[i - 1].y + 14;
      sg.select("text").attr("x", w + 10).attr("fill", d => d.color).style("font-weight", 600).style("font-size", "12px").text(d => `${d.short} ${f1(d.pts[10].avg)}`)
        .transition(t).attr("y", d => ends.find(e => e.key === d.key).y);
      // hover
      g.selectAll("rect.ov").data([0]).join("rect").attr("class", "ov").attr("width", w).attr("height", h).attr("fill", "transparent")
        .on("mousemove", e => {
          const yr = Math.round(x.invert(d3.pointer(e)[0]));
          VRU.tooltip.show(`<h5>${yr}</h5>` + series.map(s => { const p = s.pts.find(p => p.year === yr); return VRU.ttRow(s.short, f2(p.avg) + " d", s.color); }).join(""), e);
        }).on("mouseleave", () => VRU.tooltip.hide());
    }
    VRU.onResize(el, update); VRU.onState(update);
    return { update };
  };
})(window.VRU);
