/* =========================================================
   chart-extra.js — the deeper layers of the story:
   waffle · seasonal radial · state tile map · mechanism sankey ·
   burden shift · severity quadrant · remoteness dumbbell ·
   priority scorecard
   ========================================================= */
(function (VRU) {
  const fInt = d3.format(","), f1 = d3.format(".1f"), f2 = d3.format(".2f");
  const dur = ms => VRU.dur(ms);
  const width = (el, min = 320) => Math.max(min, el.clientWidth || 800);
  const visKeys = () => new Set(VRU.visibleGroups().map(g => g.key));

  /* ======================= 1. WAFFLE (hero) ======================= */
  VRU.waffle = function (el) {
    // largest-remainder allocation so the 100 squares are exact
    const items = VRU.stats.waffle.map(d => ({ ...d, base: Math.floor(d.n), rem: d.n - Math.floor(d.n) }));
    let left = 100 - d3.sum(items, d => d.base);
    items.slice().sort((a, b) => b.rem - a.rem).forEach(d => { if (left > 0) { d.base++; left--; } });
    const cells = items.flatMap(d => d3.range(d.base).map(() => d));
    const svg = d3.select(el).append("svg").attr("viewBox", "0 0 240 240").attr("role", "img")
      .attr("aria-label", "Waffle chart: of every 100 people hospitalised after a road crash, " + items.map(d => `${d.base} are ${d.label.toLowerCase()}`).join(", "));
    const s = 24;
    const rects = svg.selectAll("rect").data(cells).join("rect")
      .attr("x", (d, i) => (i % 10) * s + 2).attr("y", (d, i) => Math.floor(i / 10) * s + 2)
      .attr("width", s - 4).attr("height", s - 4).attr("rx", 4)
      .attr("fill", "rgba(255,255,255,.08)")
      .on("mousemove", (e, d) => VRU.tooltip.show(`<h5>${d.label}</h5>${VRU.ttRow("Per 100 admissions", d.base)}${VRU.ttRow("Exact share", f2(d.n) + "%")}`, e))
      .on("mouseenter", (e, d) => rects.attr("opacity", c => c.key === d.key ? 1 : 0.25))
      .on("mouseleave", () => { rects.attr("opacity", 1); VRU.tooltip.hide(); });
    rects.transition().delay((d, i) => VRU.reduceMotion ? 0 : 600 + i * 18).duration(dur(300)).attr("fill", d => d.color);
    const lg = d3.select(el.parentNode).select(".waffle-legend");
    lg.selectAll("span").data(items).join("span").html(d => `<i style="background:${d.color}"></i><b>${d.base}</b> ${d.label}`);
  };

  /* ======================= 2. SEASONAL RADIAL ======================= */
  VRU.radialChart = function (el) {
    const hidden = new Set(["Car passenger", "Other"]);
    const svg = d3.select(el).append("svg").attr("role", "img").attr("aria-label", "Radial chart of monthly admissions indexed to each group's monthly average");
    const g = svg.append("g");
    function update() {
      const W = Math.min(width(el), 620), H = W, R = W / 2 - 46, r0 = R * 0.18;
      svg.attr("viewBox", `0 0 ${W} ${H}`).attr("height", H).style("max-width", W + "px").style("margin", "0 auto");
      g.attr("transform", `translate(${W / 2},${H / 2})`);
      const vis = visKeys();
      const series = VRU.season.filter(s => vis.has(s.key) && !hidden.has(s.key));
      VRU.legend(document.getElementById("radial-legend"), VRU.season.filter(s => vis.has(s.key)), hidden, k => { hidden.has(k) ? hidden.delete(k) : hidden.add(k); update(); });
      const ext = d3.extent(VRU.season.flatMap(s => s.values.map(v => v.index)));
      const r = d3.scaleLinear([Math.min(70, ext[0]), Math.max(120, ext[1])], [r0, R]).nice();
      const a = d3.scaleLinear([0, 12], [0, 2 * Math.PI]);

      // seasons (southern hemisphere)
      const seasons = [{ n: "Summer", m: [11, 14] }, { n: "Autumn", m: [2, 5] }, { n: "Winter", m: [5, 8] }, { n: "Spring", m: [8, 11] }];
      const arc = d3.arc().innerRadius(r0).outerRadius(R + 4);
      g.selectAll("path.season").data(seasons).join("path").attr("class", "season")
        .attr("d", d => arc({ startAngle: a(d.m[0] - 0.5), endAngle: a(d.m[1] - 0.5) }))
        .attr("fill", d => "rgba(255,255,255,1)").attr("opacity", (d, i) => i % 2 ? 0.025 : 0.05);
      g.selectAll("text.season-l").data(seasons).join("text").attr("class", "season-l")
        .attr("transform", d => { const ang = a((d.m[0] + d.m[1]) / 2 - 0.5); return `translate(${Math.sin(ang) * (R - 30)},${-Math.cos(ang) * (R - 30)})`; })
        .attr("text-anchor", "middle").attr("dy", "0.35em").text(d => d.n);

      // rings
      const ticks = r.ticks(4);
      g.selectAll("circle.ring").data(ticks).join("circle").attr("class", "ring").attr("r", r).attr("fill", "none")
        .attr("stroke", d => d === 100 ? "rgba(234,240,250,.6)" : "rgba(160,184,230,.12)").attr("stroke-dasharray", d => d === 100 ? "4 3" : null);
      g.selectAll("text.ring-l").data(ticks).join("text").attr("class", "ring-l").attr("x", 4).attr("y", d => -r(d) - 3).text(d => d === 100 ? "100 = monthly average" : d);

      // spokes + month labels
      g.selectAll("line.spoke").data(VRU.MONTHS).join("line").attr("class", "spoke")
        .attr("x2", (d, i) => Math.sin(a(i)) * R).attr("y2", (d, i) => -Math.cos(a(i)) * R).attr("x1", (d, i) => Math.sin(a(i)) * r0).attr("y1", (d, i) => -Math.cos(a(i)) * r0);
      g.selectAll("text.month").data(VRU.MONTHS).join("text").attr("class", "month")
        .attr("x", (d, i) => Math.sin(a(i)) * (R + 14)).attr("y", (d, i) => -Math.cos(a(i)) * (R + 14))
        .attr("text-anchor", "middle").attr("dy", "0.35em").text(d => d.slice(0, 3));

      const line = d3.lineRadial().angle(d => a(d.i)).radius(d => r(d.index)).curve(d3.curveCardinalClosed.tension(0.4));
      g.selectAll("path.rad").data(series, d => d.key).join(
        en => en.append("path").attr("class", "rad").attr("fill", "none").attr("d", d => line(d.values.map(v => ({ ...v, index: 100 })))),
        up => up, ex => ex.remove())
        .attr("stroke", d => d.color).attr("stroke-width", d => d.cat === "vru" ? 3 : 2).attr("fill", d => d.cat === "vru" ? d.color : "none").attr("fill-opacity", 0.06)
        .transition().duration(dur(900)).attr("d", d => line(d.values));

      // hover sectors
      const sector = d3.arc().innerRadius(r0).outerRadius(R);
      g.selectAll("path.hit").data(VRU.MONTHS).join("path").attr("class", "hit").attr("fill", "transparent")
        .attr("d", (d, i) => sector({ startAngle: a(i - 0.5), endAngle: a(i + 0.5) }))
        .on("mouseenter", function () { d3.select(this).attr("fill", "rgba(255,255,255,.05)"); })
        .on("mousemove", (e, m) => {
          const rows = series.map(s => ({ s, v: s.values.find(v => v.month === m) })).sort((x, y) => y.v.index - x.v.index);
          VRU.tooltip.show(`<h5>${m}</h5>` + rows.map(d => VRU.ttRow(d.s.short, `${d.v.index > 100 ? "+" : ""}${f1(d.v.index - 100)}% · ${fInt(d.v.cases)}`, d.s.color)).join("") +
            `<div class="muted" style="margin-top:6px">vs the group's own monthly average, 2011–2021 combined</div>`, e);
        })
        .on("mouseleave", function () { d3.select(this).attr("fill", "transparent"); VRU.tooltip.hide(); });
    }
    VRU.onResize(el, update); VRU.onState(update);
    return { update };
  };

  /* ======================= 3. STATE TILE MAP ======================= */
  VRU.stateMap = function (mapEl, detailEl) {
    const st = { metric: "vruShare", state: "NSW" };
    const M = {
      vruShare: { label: "VRU share of admissions", fmt: v => f1(v) + "%" },
      vruGrowth: { label: "VRU admissions growth, 2011→2021", fmt: v => (v > 0 ? "+" : "") + f1(v) + "%" },
      avg: { label: "Average stay (bed days per case)", fmt: v => f2(v) + " d" }
    };
    const msvg = d3.select(mapEl).append("svg").attr("role", "img").attr("aria-label", "Schematic tile map of Australian states and territories");
    const dsvg = d3.select(detailEl).append("svg").attr("role", "img");
    const SER = [
      { key: "Car occupants", color: "#7b8eac" }, { key: "Motorcyclist", color: "#c38bf2" },
      { key: "Pedal cyclist", color: "#f6c343" }, { key: "Pedestrian", color: "#ff6f61" }];

    function drawMap() {
      const W = Math.min(width(mapEl, 280), 460), s = W / 4.3, H = s * 4.2;
      msvg.attr("viewBox", `0 0 ${W} ${H}`).attr("height", H);
      const vals = VRU.stateStats.map(d => d[st.metric]);
      const amax = d3.max(vals, Math.abs);
      // growth: diverging, red = more VRU admissions (worse), blue = fewer
      const colorOf = st.metric === "vruGrowth"
        ? d3.scaleDiverging([-amax, 0, amax], VRU.divInterp)
        : d3.scaleSequential(d3.extent(vals), VRU.seqInterp);
      const tiles = msvg.selectAll("g.tile").data(VRU.stateStats, d => d.key).join(en => {
        const t = en.append("g").attr("class", "tile").attr("tabindex", 0);
        t.append("rect").attr("rx", 10);
        t.append("text").attr("class", "tile-code").attr("text-anchor", "middle");
        t.append("text").attr("class", "tile-val").attr("text-anchor", "middle");
        return t;
      });
      tiles.attr("transform", d => `translate(${d.col * s + 6},${d.row * s + 6})`)
        .attr("aria-label", d => `${d.name}: ${M[st.metric].label} ${M[st.metric].fmt(d[st.metric])}`)
        .on("click", (e, d) => { st.state = d.key; drawMap(); drawDetail(); })
        .on("keydown", (e, d) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); st.state = d.key; drawMap(); drawDetail(); } })
        .on("mousemove", (e, d) => VRU.tooltip.show(`<h5>${d.name}</h5>` + VRU.ttRow("Admissions", fInt(d.total)) + VRU.ttRow("VRU share", f1(d.vruShare) + "%") +
          VRU.ttRow("VRU growth 2011→21", M.vruGrowth.fmt(d.vruGrowth)) + VRU.ttRow("Average stay", f2(d.avg) + " d") + `<div class="muted" style="margin-top:6px">Click to see its trend</div>`, e))
        .on("mouseleave", () => VRU.tooltip.hide());
      tiles.select("rect").attr("width", s - 8).attr("height", s - 8)
        .attr("stroke", d => d.key === st.state ? "#7dd3fc" : "#0b1426").attr("stroke-width", d => d.key === st.state ? 3 : 1.5)
        .transition().duration(dur(500)).attr("fill", d => colorOf(d[st.metric]));
      const light = d => d3.hsl(colorOf(d[st.metric])).l > 0.62;
      tiles.select(".tile-code").attr("x", (s - 8) / 2).attr("y", (s - 8) / 2 - 2).text(d => d.key).attr("fill", d => light(d) ? "#141a28" : "#eaf0fa");
      tiles.select(".tile-val").attr("x", (s - 8) / 2).attr("y", (s - 8) / 2 + 16).text(d => M[st.metric].fmt(d[st.metric])).attr("fill", d => light(d) ? "#141a28" : "#eaf0fa");
      d3.select("#map-caption").text(M[st.metric].label + " · schematic tile map, not to scale");
    }
    function drawDetail() {
      const S = VRU.STATES.find(d => d.key === st.state);
      d3.select("#state-title").text(`${S.name}: admissions by road user`);
      const W = width(detailEl, 300), H = 300, m = { top: 16, right: 96, bottom: 30, left: 50 }, w = W - m.left - m.right, h = H - m.top - m.bottom;
      dsvg.attr("viewBox", `0 0 ${W} ${H}`).attr("height", H).attr("aria-label", `Line chart of ${S.name} admissions by road user 2011 to 2021`);
      const data = SER.map(se => ({ ...se, values: VRU.YEARS.map(y => ({ year: y, cases: d3.sum(VRU.stateRows.filter(r => r.state === st.state && r.year === y && r.group === se.key), r => r.cases) })) }));
      const x = d3.scaleLinear([2011, 2021], [0, w]);
      const y = d3.scaleLinear([0, d3.max(data, d => d3.max(d.values, v => v.cases))], [h, 0]).nice();
      const g = dsvg.selectAll("g.root").data([0]).join(en => { const r = en.append("g").attr("class", "root"); r.append("g").attr("class", "grid"); r.append("g").attr("class", "axis ax"); r.append("g").attr("class", "axis ay"); r.append("g").attr("class", "brk"); r.append("g").attr("class", "lines"); return r; })
        .attr("transform", `translate(${m.left},${m.top})`);
      const t = dsvg.transition().duration(dur(600));
      g.select(".ax").attr("transform", `translate(0,${h})`).call(d3.axisBottom(x).ticks(6).tickFormat(d3.format("d")).tickSizeOuter(0));
      g.select(".ay").transition(t).call(d3.axisLeft(y).ticks(5).tickFormat(d3.format("~s")));
      g.select(".grid").transition(t).call(d3.axisLeft(y).ticks(5).tickSize(-w).tickFormat(""));
      const brk = VRU.BREAKS.filter(b => (b.year === 2012 && st.state === "Vic") || (b.year === 2017 && st.state === "NSW"));
      g.select(".brk").selectAll("g").data(brk).join(en => { const b = en.append("g"); b.append("line").attr("class", "break-line"); b.append("text").attr("class", "break-label"); return b; })
        .call(b => b.select("line").attr("x1", d => x(d.year)).attr("x2", d => x(d.year)).attr("y1", 0).attr("y2", h))
        .call(b => b.select("text").attr("x", d => x(d.year) + 4).attr("y", 10).text(d => d.label));
      const line = d3.line().x(d => x(d.year)).y(d => y(d.cases)).curve(d3.curveMonotoneX);
      const ls = g.select(".lines").selectAll("g.l").data(data, d => d.key).join(en => { const l = en.append("g").attr("class", "l"); l.append("path").attr("fill", "none").attr("stroke-width", 2.4); l.append("text").attr("class", "end-label").attr("dy", "0.35em"); return l; });
      ls.select("path").attr("stroke", d => d.color).transition(t).attr("d", d => line(d.values));
      const ends = data.map(d => ({ key: d.key, y: y(d.values[10].cases) })).sort((a, b) => a.y - b.y);
      for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 14) ends[i].y = ends[i - 1].y + 14;
      ls.select("text").attr("x", w + 6).attr("fill", d => d3.color(d.color).brighter(0.5)).style("font-size", "12px").style("font-weight", 600)
        .text(d => d.key === "Pedal cyclist" ? "Cyclists" : d.key === "Motorcyclist" ? "Motorcyclists" : d.key === "Pedestrian" ? "Pedestrians" : "Car occupants")
        .transition(t).attr("y", d => ends.find(e => e.key === d.key).y);
    }
    VRU.segmented(document.getElementById("map-metric"), v => { st.metric = v; drawMap(); });
    VRU.onResize(mapEl, drawMap); VRU.onResize(detailEl, drawDetail);
    return { update() { drawMap(); drawDetail(); } };
  };

  /* ======================= 4. MECHANISM SANKEY ======================= */
  VRU.sankeyChart = function (el) {
    const svg = d3.select(el).append("svg").attr("role", "img").attr("aria-labelledby", "sankey-title");
    let focus = null;
    function update() {
      const W = width(el, 360), H = 460;
      const narrow = W < 640;
      svg.attr("viewBox", `0 0 ${W} ${H}`).attr("height", H);
      const vis = visKeys();
      const groups = VRU.GROUPS.filter(g => vis.has(g.key));
      const links0 = VRU.mech.filter(d => vis.has(d.group));
      const cps = VRU.CP.filter(c => links0.some(l => l.cp === c.key && l.cases > 0));
      const nodes = [...groups.map(g => ({ id: g.key, name: g.label, color: g.color, side: "L" })), ...cps.map(c => ({ id: c.key, name: c.label, color: "#8b97ad", side: "R" }))];
      const links = links0.filter(l => l.cases > 0).map(l => ({ source: l.group, target: l.cp, value: l.cases, died: l.died, beds: l.beds }));
      const lw = narrow ? 100 : 150, rw = narrow ? 120 : 250;
      const sk = d3.sankey().nodeId(d => d.id).nodeWidth(14).nodePadding(14).nodeSort(null)
        .extent([[lw, 10], [W - rw, H - 10]]);
      const { nodes: N, links: L } = sk({ nodes: nodes.map(d => ({ ...d })), links: links.map(d => ({ ...d })) });
      const groupTot = k => d3.sum(L.filter(l => l.source.id === k), l => l.value);

      const lk = svg.selectAll("path.link").data(L, d => d.source.id + d.target.id).join("path").attr("class", "link")
        .attr("fill", "none").attr("stroke", d => d.source.color)
        .on("mousemove", (e, d) => VRU.tooltip.show(`<h5>${d.source.name} → ${d.target.name}</h5>` + VRU.ttRow("Admissions", fInt(d.value)) +
          VRU.ttRow(`Share of ${d.source.name.toLowerCase()}`, f1(d.value / groupTot(d.source.id) * 100) + "%") +
          VRU.ttRow("Average stay", f2(d.beds / d.value) + " d") + VRU.ttRow("Fatality rate", f2(d.died / d.value * 100) + "%"), e))
        .on("mouseleave", () => VRU.tooltip.hide());
      lk.transition().duration(dur(700)).attr("d", d3.sankeyLinkHorizontal()).attr("stroke-width", d => Math.max(1, d.width));
      const style = () => lk.attr("stroke-opacity", d => !focus ? 0.32 : (d.source.id === focus || d.target.id === focus) ? 0.75 : 0.04);
      style();

      const nd = svg.selectAll("g.node").data(N, d => d.id).join(en => { const g = en.append("g").attr("class", "node").attr("tabindex", 0); g.append("rect").attr("rx", 3); g.append("text").attr("class", "node-l"); g.append("text").attr("class", "node-v"); return g; });
      nd.on("mouseenter focus", (e, d) => { focus = d.id; style(); }).on("mouseleave blur", () => { focus = null; style(); })
        .on("click", (e, d) => { focus = focus === d.id ? null : d.id; style(); });
      nd.select("rect").transition().duration(dur(700)).attr("x", d => d.x0).attr("y", d => d.y0).attr("width", d => d.x1 - d.x0).attr("height", d => Math.max(1, d.y1 - d.y0)).attr("fill", d => d.color);
      const total = d3.sum(L, l => l.value);
      nd.select(".node-l").attr("x", d => d.side === "L" ? d.x0 - 8 : d.x1 + 8).attr("y", d => (d.y0 + d.y1) / 2 - 6).attr("dy", "0.35em")
        .attr("text-anchor", d => d.side === "L" ? "end" : "start").text(d => d.name);
      nd.select(".node-v").attr("x", d => d.side === "L" ? d.x0 - 8 : d.x1 + 8).attr("y", d => (d.y0 + d.y1) / 2 + 9).attr("dy", "0.35em")
        .attr("text-anchor", d => d.side === "L" ? "end" : "start").text(d => `${fInt(d.value)} · ${f1(d.value / total * 100)}%`);
    }
    VRU.onResize(el, update); VRU.onState(update);
    return { update };
  };

  /* ======================= 5. BURDEN SHIFT (100% stacked) ======================= */
  VRU.shiftChart = function (el) {
    const svg = d3.select(el).append("svg").attr("role", "img").attr("aria-labelledby", "shift-title");
    const ROWS = [{ k: "cases", l: "Share of admissions" }, { k: "beds", l: "Share of bed days" }, { k: "died", l: "Share of in-hospital deaths" }];
    function update() {
      const W = width(el, 360), m = { top: 10, right: 10, bottom: 26, left: 170 }, rowH = 58, H = m.top + m.bottom + ROWS.length * rowH;
      svg.attr("viewBox", `0 0 ${W} ${H}`).attr("height", H);
      const w = W - m.left - m.right, vis = visKeys();
      const order = VRU.burden; // VRU first, as defined in GROUPS
      const x = d3.scaleLinear([0, 100], [0, w]);
      const y = d3.scaleBand(ROWS.map(r => r.k), [0, ROWS.length * rowH]).padding(0.25);
      const segs = ROWS.flatMap(r => { const tot = d3.sum(order, d => d[r.k]); let acc = 0; return order.map(d => { const v = d[r.k] / tot * 100; const s = { row: r.k, d, x0: acc, v }; acc += v; return s; }); });
      const g = svg.selectAll("g.root").data([0]).join(en => { const r = en.append("g").attr("class", "root"); r.append("g").attr("class", "axis ax"); r.append("g").attr("class", "segs"); r.append("g").attr("class", "rl"); return r; }).attr("transform", `translate(${m.left},${m.top})`);
      g.select(".ax").attr("transform", `translate(0,${ROWS.length * rowH})`).call(d3.axisBottom(x).ticks(5).tickFormat(d => d + "%").tickSizeOuter(0));
      g.select(".rl").selectAll("text").data(ROWS).join("text").attr("class", "row-label").attr("x", -12).attr("y", d => y(d.k) + y.bandwidth() / 2).attr("dy", "0.35em").attr("text-anchor", "end").text(d => d.l);
      const sg = g.select(".segs").selectAll("g.seg").data(segs, s => s.row + s.d.key).join(en => { const q = en.append("g").attr("class", "seg"); q.append("rect"); q.append("text").attr("class", "seg-l").attr("dy", "0.35em").attr("text-anchor", "middle"); return q; });
      sg.select("rect").attr("y", s => y(s.row)).attr("height", y.bandwidth()).attr("fill", s => s.d.color).attr("stroke", "#0b1426").attr("stroke-width", 1.5)
        .attr("opacity", s => vis.has(s.d.key) ? 1 : 0.18)
        .on("mouseenter", (e, s) => sg.select("rect").attr("opacity", q => q.d.key === s.d.key ? 1 : 0.2))
        .on("mousemove", (e, s) => VRU.tooltip.show(`<h5>${s.d.label}</h5>` + ROWS.map(r => { const tot = d3.sum(order, d => d[r.k]); return VRU.ttRow(r.l, f1(s.d[r.k] / tot * 100) + "%"); }).join(""), e))
        .on("mouseleave", () => { sg.select("rect").attr("opacity", q => vis.has(q.d.key) ? 1 : 0.18); VRU.tooltip.hide(); })
        .transition().duration(dur(800)).delay((s, i) => VRU.reduceMotion ? 0 : (i % 6) * 60).attr("x", s => x(s.x0)).attr("width", s => x(s.v));
      sg.select("text").attr("x", s => x(s.x0 + s.v / 2)).attr("y", s => y(s.row) + y.bandwidth() / 2)
        .text(s => x(s.v) > 38 ? f1(s.v) + "%" : "").attr("fill", "#fff").style("opacity", s => vis.has(s.d.key) ? 1 : 0.3);
    }
    VRU.onResize(el, update); VRU.onState(update);
    return { update };
  };

  /* ======================= 6. SEVERITY QUADRANT (bubble) ======================= */
  VRU.bubbleChart = function (el) {
    const svg = d3.select(el).append("svg").attr("role", "img").attr("aria-labelledby", "bubble-title");
    const colorOf = ru => VRU.groupByKey[ru] ? VRU.groupByKey[ru].color : "#5f6b80";
    const catOf = ru => VRU.groupByKey[ru] ? VRU.groupByKey[ru].cat : "other";
    function update() {
      const W = width(el, 340), H = Math.min(520, Math.max(380, W * 0.55)), m = { top: 24, right: 30, bottom: 48, left: 58 }, w = W - m.left - m.right, h = H - m.top - m.bottom;
      svg.attr("viewBox", `0 0 ${W} ${H}`).attr("height", H);
      const vis = VRU.state.filter;
      const data = VRU.raw.q3.map(d => ({ ...d, avg: d.beds / d.cases, fatal: d.died / d.cases * 100, cat: catOf(d.ru) }))
        .filter(d => vis === "all" || d.cat === vis);
      const drv = VRU.burden.find(b => b.key === "Car driver");
      const x = d3.scaleLinear([0, 10], [0, w]);
      const y = d3.scaleLinear([0, 2.2], [h, 0]);
      const r = d3.scaleSqrt([0, d3.max(VRU.raw.q3, d => d.cases)], [3, 46]);
      const g = svg.selectAll("g.root").data([0]).join(en => { const q = en.append("g").attr("class", "root"); ["grid gx", "grid gy", "quad", "axis ax", "axis ay", "ref", "ci", "bub", "lab"].forEach(c => q.append("g").attr("class", c)); q.append("text").attr("class", "axis-title xt"); q.append("text").attr("class", "axis-title yt"); return q; })
        .attr("transform", `translate(${m.left},${m.top})`);
      g.select(".ax").attr("transform", `translate(0,${h})`).call(d3.axisBottom(x).ticks(10).tickFormat(d => d + " d").tickSizeOuter(0));
      g.select(".ay").call(d3.axisLeft(y).ticks(6).tickFormat(d => d + "%"));
      g.select(".gx").attr("transform", `translate(0,${h})`).call(d3.axisBottom(x).ticks(10).tickSize(-h).tickFormat(""));
      g.select(".gy").call(d3.axisLeft(y).ticks(6).tickSize(-w).tickFormat(""));
      g.select(".xt").attr("x", w).attr("y", h + 40).attr("text-anchor", "end").text("Average length of stay (days) →");
      g.select(".yt").attr("x", -m.left + 4).attr("y", -10).text("↑ In-hospital fatality rate");
      // quadrant shading relative to the car-driver benchmark
      g.select(".quad").selectAll("rect").data([0]).join("rect").attr("x", x(drv.avg)).attr("y", 0).attr("width", w - x(drv.avg)).attr("height", y(drv.fatal)).attr("fill", "#ffffff").attr("opacity", 0.035);
      g.select(".quad").selectAll("text").data([["Longer stays AND deadlier than car drivers", w - 6, 14, "end"], ["Shorter & less fatal", 6, h - 8, "start"]]).join("text")
        .attr("class", "quad-l").attr("x", d => d[1]).attr("y", d => d[2]).attr("text-anchor", d => d[3]).text(d => d[0]);
      g.select(".ref").selectAll("line").data([["v", drv.avg], ["h", drv.fatal]]).join("line").attr("class", "ref-line")
        .attr("x1", d => d[0] === "v" ? x(d[1]) : 0).attr("x2", d => d[0] === "v" ? x(d[1]) : w).attr("y1", d => d[0] === "v" ? 0 : y(d[1])).attr("y2", d => d[0] === "v" ? h : y(d[1]));
      const bub = g.select(".bub").selectAll("circle").data(data.sort((a, b) => b.cases - a.cases), d => d.ru).join(en => en.append("circle").attr("r", 0).attr("cx", d => x(d.avg)).attr("cy", d => y(d.fatal)), up => up, ex => ex.transition().duration(dur(300)).attr("r", 0).remove())
        .attr("fill", d => colorOf(d.ru)).attr("fill-opacity", 0.75).attr("stroke", "#0b1426").attr("stroke-width", 1.5).attr("tabindex", 0)
        .attr("aria-label", d => `${d.ru}: ${f2(d.avg)} days, ${f2(d.fatal)}% fatality, ${fInt(d.cases)} cases`)
        .on("mousemove", (e, d) => VRU.tooltip.show(`<h5>${d.ru}</h5>` + VRU.ttRow("Admissions", fInt(d.cases)) + VRU.ttRow("Average stay", f2(d.avg) + " d") + VRU.ttRow("Fatality rate", f2(d.fatal) + "%") + VRU.ttRow("Deaths", fInt(d.died)) + `<div class="muted" style="margin-top:6px">${VRU.ciText(d.died, d.cases)}</div>`, e))
        .on("mouseleave", () => VRU.tooltip.hide());
      bub.transition().duration(dur(800)).attr("cx", d => x(d.avg)).attr("cy", d => y(d.fatal)).attr("r", d => r(d.cases));
      g.select(".ci").selectAll("line").data(data, d => d.ru).join("line").attr("stroke", d => colorOf(d.ru)).attr("stroke-opacity", 0.8).attr("stroke-width", 1.6)
        .transition().duration(dur(800)).attr("x1", d => x(d.avg)).attr("x2", d => x(d.avg)).attr("y1", d => y(Math.min(2.2, VRU.wilson(d.died, d.cases)[1]))).attr("y2", d => y(VRU.wilson(d.died, d.cases)[0]));
      g.select(".lab").selectAll("text").data(data.filter(d => d.cases > 20000), d => d.ru).join("text").attr("class", "bub-l")
        .attr("text-anchor", "middle").text(d => d.ru)
        .transition().duration(dur(800)).attr("x", d => x(d.avg)).attr("y", d => y(d.fatal) - r(d.cases) - 6);
    }
    VRU.onResize(el, update); VRU.onState(update);
    return { update };
  };

  /* ======================= 7. REMOTENESS DUMBBELL ======================= */
  VRU.remoteChart = function (el) {
    const st = { metric: "avg" };
    const AREA = [{ k: "Major Cities", c: "#eaf0fa", sym: d3.symbolCircle }, { k: "Regional", c: "#94a3b8", sym: d3.symbolSquare }, { k: "Remote", c: "#566178", sym: d3.symbolDiamond }];
    const svg = d3.select(el).append("svg").attr("role", "img").attr("aria-labelledby", "remote-title");
    d3.select("#remote-legend").selectAll("span").data(AREA).join("span").html(d => `<svg class="sym" viewBox="-8 -8 16 16"><path d="${d3.symbol(d.sym, 90)()}" fill="${d.c}"/></svg>${d.k}`);
    function update() {
      const vis = visKeys(), groups = VRU.GROUPS.filter(g => vis.has(g.key));
      const W = width(el, 340), m = { top: 10, right: 30, bottom: 34, left: 140 }, rowH = 46, H = m.top + m.bottom + groups.length * rowH, w = W - m.left - m.right;
      svg.attr("viewBox", `0 0 ${W} ${H}`).attr("height", H);
      const val = d => d[st.metric];
      const rows = groups.map(g => ({ g, pts: AREA.map(a => ({ a, d: VRU.remote.find(r => r.group === g.key && r.area === a.k) })) }));
      const x = d3.scaleLinear([0, d3.max(rows, r => d3.max(r.pts, p => val(p.d))) * 1.08], [0, w]).nice();
      const y = d3.scaleBand(groups.map(g => g.key), [0, groups.length * rowH]).padding(0.3);
      const fmt = st.metric === "avg" ? v => f2(v) + " d" : v => f2(v) + "%";
      const g = svg.selectAll("g.root").data([0]).join(en => { const q = en.append("g").attr("class", "root"); q.append("g").attr("class", "grid"); q.append("g").attr("class", "axis ax"); q.append("g").attr("class", "rows"); return q; }).attr("transform", `translate(${m.left},${m.top})`);
      const t = svg.transition().duration(dur(700));
      g.select(".ax").attr("transform", `translate(0,${groups.length * rowH})`).transition(t).call(d3.axisBottom(x).ticks(6).tickFormat(st.metric === "avg" ? d => d + " d" : d => d + "%").tickSizeOuter(0));
      g.select(".grid").attr("transform", `translate(0,${groups.length * rowH})`).transition(t).call(d3.axisBottom(x).ticks(6).tickSize(-groups.length * rowH).tickFormat(""));
      const rg = g.select(".rows").selectAll("g.rrow").data(rows, r => r.g.key).join(en => { const q = en.append("g").attr("class", "rrow"); q.append("text").attr("class", "row-label").attr("x", -12).attr("dy", "0.35em").attr("text-anchor", "end"); q.append("line").attr("class", "span"); return q; });
      rg.select("text").attr("y", r => y(r.g.key) + y.bandwidth() / 2).text(r => r.g.label).attr("fill", r => d3.color(r.g.color).brighter(0.5));
      rg.select("line.span").attr("stroke", r => r.g.color).attr("stroke-opacity", 0.45).attr("stroke-width", 4).attr("stroke-linecap", "round").attr("y1", r => y(r.g.key) + y.bandwidth() / 2).attr("y2", r => y(r.g.key) + y.bandwidth() / 2)
        .transition(t).attr("x1", r => x(d3.min(r.pts, p => val(p.d)))).attr("x2", r => x(d3.max(r.pts, p => val(p.d))));
      rg.each(function (r) {
        const cy = y(r.g.key) + y.bandwidth() / 2;
        d3.select(this).selectAll("path.pt").data(r.pts, p => p.a.k).join(en => en.append("path").attr("class", "pt").attr("transform", `translate(0,${cy})`))
          .attr("d", p => d3.symbol(p.a.sym, 150)()).attr("fill", p => p.a.c).attr("stroke", "#0b1426").attr("stroke-width", 2)
          .on("mousemove", (e, p) => VRU.tooltip.show(`<h5>${r.g.label} · ${p.a.k}</h5>` + VRU.ttRow("Admissions", fInt(p.d.cases)) + VRU.ttRow("Average stay", f2(p.d.avg) + " d") + VRU.ttRow("Fatality rate", f2(p.d.fatal) + "%") + `<div class="muted" style="margin-top:6px">${VRU.ciText(p.d.died, p.d.cases)} · ${fInt(p.d.died)} deaths</div>`, e))
          .on("mouseleave", () => VRU.tooltip.hide())
          .transition(t).attr("transform", p => `translate(${x(val(p.d))},${cy})`);
      });
    }
    VRU.segmented(document.getElementById("remote-metric"), v => { st.metric = v; update(); });
    VRU.onResize(el, update); VRU.onState(update);
    return { update };
  };

  /* ======================= 8. PRIORITY SCORECARD ======================= */
  VRU.scorecard = function (el) {
    const COLS = [
      { k: "growth", l: "Growth 2011→21", fmt: v => (v > 0 ? "+" : "") + f1(v) + "%", why: "Is the problem getting worse?" },
      { k: "beds", l: "Total bed days", fmt: v => d3.format(".3~s")(v), why: "How much hospital capacity does it use?" },
      { k: "avg", l: "Avg stay", fmt: v => f2(v) + " d", why: "How severe is a typical injury?" },
      { k: "fatal", l: "Fatality rate", fmt: v => f2(v) + "%", why: "How likely is an admission to end in death?" }
    ];
    function update() {
      const vis = visKeys();
      const rows = VRU.burden.filter(b => b.key !== "Other" && vis.has(b.key)).map(b => {
        const t = VRU.trends.find(s => s.key === b.key).values;
        return { ...b, growth: (t[10].cases / t[0].cases - 1) * 100 };
      });
      COLS.forEach(c => { const sorted = rows.slice().sort((a, b) => b[c.k] - a[c.k]); rows.forEach(r => r["rank_" + c.k] = sorted.indexOf(r) + 1); });
      rows.forEach(r => r.score = d3.mean(COLS, c => r["rank_" + c.k]));
      rows.sort((a, b) => a.score - b.score || b.fatal - a.fatal);
      rows.forEach(r => { r.place = 1 + rows.filter(o => o.score < r.score).length; r.tie = rows.filter(o => o.score === r.score).length > 1; });
      const ext = Object.fromEntries(COLS.map(c => [c.k, d3.extent(rows, r => r[c.k])]));
      const table = d3.select(el).html("").append("table").attr("class", "score");
      table.append("thead").append("tr").selectAll("th").data([{ l: "Priority" }, { l: "Road user" }, ...COLS, { l: "Mean rank" }]).join("th").attr("title", d => d.why || null).text(d => d.l);
      const tr = table.append("tbody").selectAll("tr").data(rows).join("tr").attr("class", d => d.place === 1 ? "top" : null);
      tr.append("td").attr("class", "rank").text(d => (d.tie ? "=" : "#") + d.place);
      tr.append("td").html(d => `<span class="sw" style="background:${d.color}"></span>${d.label}`);
      COLS.forEach(c => {
        tr.append("td").attr("class", "barcell").html(d => {
          const [lo, hi] = ext[c.k], p = hi === lo ? 1 : (d[c.k] - Math.min(0, lo)) / (hi - Math.min(0, lo));
          return `<div class="mini"><span style="width:${Math.max(4, p * 100)}%;background:${d.color}"></span></div><b>${c.fmt(d[c.k])}</b><small>rank ${d["rank_" + c.k]}</small>`;
        });
      });
      tr.append("td").attr("class", "score-cell").text(d => f1(d.score));
      tr.style("opacity", 0).transition().delay((d, i) => VRU.reduceMotion ? 0 : i * 120).duration(dur(400)).style("opacity", 1);
    }
    VRU.onState(update);
    update();
    return { update };
  };
})(window.VRU);
