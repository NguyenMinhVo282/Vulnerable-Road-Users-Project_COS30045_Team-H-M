
/* =========================================================
   frames.js — one-screen "Analysis Frame" per chapter, then
   Key takeaways and Recommendations (Harvard-cited), then the
   full interactive charts folded into a "Deep dive" accordion.
   ========================================================= */
(function (VRU) {
  const f1 = d3.format(".1f"), f2 = d3.format(".2f"), fInt = d3.format(",");
  let VB = [300, 122];
  let UID = 0;

  /* ---------------- mini chart primitives ---------------- */
  const mini = el => d3.select(el).append("svg").attr("viewBox", `0 0 ${VB[0]} ${VB[1]}`).attr("class", "mini-svg" + (VB[0] > 400 ? " mini-wide" : "")).attr("role", "img");
  // soft gradient fill (colour → transparent) in the spirit of the reference dashboard
  function grad(svg, color, dir) {
    const id = "gr" + (++UID), g = svg.append("defs").append("linearGradient").attr("id", id)
      .attr("x1", 0).attr("y1", 0).attr("x2", dir === "v" ? 0 : 1).attr("y2", dir === "v" ? 1 : 0);
    if (dir === "v") { g.append("stop").attr("offset", "0%").attr("stop-color", color).attr("stop-opacity", 0.5); g.append("stop").attr("offset", "100%").attr("stop-color", color).attr("stop-opacity", 0); }
    else { g.append("stop").attr("offset", "0%").attr("stop-color", color).attr("stop-opacity", 0.35); g.append("stop").attr("offset", "100%").attr("stop-color", color).attr("stop-opacity", 1); }
    return `url(#${id})`;
  }

  /** Compact line chart used inside the analysis frames. */
  function miniLines(el, series, { y0 = 0, ref = null, label = d => d.short, yfmt = d3.format("d"), xticks = null, xfmt = d3.format("d"), aria }) {
    const svg = mini(el).attr("aria-label", aria);
    const big = VB[0] > 400, m = { t: 10, r: big ? 100 : 62, b: big ? 24 : 18, l: big ? 40 : 30 }, w = VB[0] - m.l - m.r, h = VB[1] - m.t - m.b;
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
    const xs = series[0].values.map(v => v.x);
    const x = d3.scaleLinear(d3.extent(xs), [big ? 22 : 0, w]);
    const y = d3.scaleLinear([Math.min(y0, d3.min(series, s => d3.min(s.values, v => v.y))), d3.max(series, s => d3.max(s.values, v => v.y))], [h, 0]).nice();
    g.append("g").attr("class", "axis").call(d3.axisLeft(y).ticks(3).tickFormat(yfmt).tickSize(-w)).call(a => a.select(".domain").remove()).call(a => a.selectAll("line").attr("stroke-opacity", 0.15));
    g.append("g").attr("class", "axis").attr("transform", `translate(0,${h})`).call(d3.axisBottom(x).tickValues(xticks || d3.extent(xs)).tickFormat(xfmt).tickSize(0)).call(a => a.select(".domain").remove());
    if (ref != null) g.append("line").attr("x1", 0).attr("x2", w).attr("y1", y(ref)).attr("y2", y(ref)).attr("stroke", "#94a3b8").attr("stroke-dasharray", "3 3");
    const line = d3.line().x(d => x(d.x)).y(d => y(d.y)).curve(d3.curveMonotoneX);
    const area = d3.area().x(d => x(d.x)).y0(h).y1(d => y(d.y)).curve(d3.curveMonotoneX);
    series.filter(d => d.hl).forEach(d => g.append("path").attr("d", area(d.values)).attr("fill", grad(svg, d.color, "v")));
    g.selectAll("path.l").data(series).join("path").attr("fill", "none").attr("stroke", d => d.color).attr("stroke-width", d => d.hl ? 3 : 1.6).attr("opacity", d => d.hl ? 1 : 0.6).attr("d", d => line(d.values))
      .style("filter", d => d.hl ? `drop-shadow(0 0 5px ${d.color})` : null);
    const ends = series.map(s => ({ s, y: y(s.values[s.values.length - 1].y) })).sort((a, b) => a.y - b.y);
    for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 11) ends[i].y = ends[i - 1].y + 11;
    g.selectAll("text.e").data(ends).join("text").attr("class", "mini-lbl").attr("x", w + 4).attr("y", d => d.y).attr("dy", "0.35em").attr("fill", d => d.s.color).text(d => label(d.s));
  }

  /** Compact horizontal bar chart used inside the analysis frames. */
  function miniBars(el, rows, { fmt, aria, zero = true }) {
    const svg = mini(el).attr("aria-label", aria);
    const m = { t: 6, r: 68, b: 4, l: 92 }, w = VB[0] - m.l - m.r, h = VB[1] - m.t - m.b;
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
    const lo = Math.min(0, d3.min(rows, r => r.v)), hi = Math.max(0, d3.max(rows, r => r.v));
    const x = d3.scaleLinear([lo, hi], [0, w]).nice(), y = d3.scaleBand(rows.map(r => r.k), [0, h]).padding(0.28);
    g.append("line").attr("x1", x(0)).attr("x2", x(0)).attr("y1", 0).attr("y2", h).attr("stroke", "#94a3b8").attr("stroke-opacity", 0.5);
    g.selectAll("rect").data(rows).join("rect").attr("x", r => x(Math.min(0, r.v))).attr("width", r => Math.abs(x(r.v) - x(0))).attr("y", r => y(r.k)).attr("height", y.bandwidth()).attr("rx", 3).attr("fill", r => grad(svg, r.c, "h")).attr("opacity", r => r.dim ? 0.4 : 1);
    g.selectAll("text.k").data(rows).join("text").attr("class", "mini-lbl k").attr("x", -6).attr("y", r => y(r.k) + y.bandwidth() / 2).attr("dy", "0.35em").attr("text-anchor", "end").text(r => r.k);
    g.selectAll("text.v").data(rows).join("text").attr("class", "mini-lbl v").attr("x", r => Math.max(x(r.v), x(0)) + 4).attr("y", r => y(r.k) + y.bandwidth() / 2).attr("dy", "0.35em").text(r => fmt(r.v));
  }

  /** Compact heatmap used inside the analysis frames. */
  function miniHeat(el, rows, cols, cell, { aria, fmt }) {
    const svg = mini(el).attr("aria-label", aria);
    const m = { t: 14, r: 4, b: 2, l: 76 }, w = VB[0] - m.l - m.r, h = VB[1] - m.t - m.b;
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
    const x = d3.scaleBand(cols, [0, w]).padding(0.06), y = d3.scaleBand(rows.map(r => r.key), [0, h]).padding(0.08);
    const vals = rows.flatMap(r => cols.map(c => cell(r, c)));
    const col = d3.scaleSequential([0, d3.max(vals)], VRU.hotInterp);
    g.selectAll("text.c").data(cols).join("text").attr("class", "mini-lbl").attr("x", c => x(c) + x.bandwidth() / 2).attr("y", -4).attr("text-anchor", "middle").text(c => c);
    rows.forEach(r => {
      g.append("text").attr("class", "mini-lbl k").attr("x", -6).attr("y", y(r.key) + y.bandwidth() / 2).attr("dy", "0.35em").attr("text-anchor", "end").text(r.short);
      cols.forEach(c => {
        const v = cell(r, c);
        g.append("rect").attr("x", x(c)).attr("y", y(r.key)).attr("width", x.bandwidth()).attr("height", y.bandwidth()).attr("rx", 3).attr("fill", col(v));
        g.append("text").attr("class", "mini-cell").attr("x", x(c) + x.bandwidth() / 2).attr("y", y(r.key) + y.bandwidth() / 2).attr("dy", "0.35em").attr("text-anchor", "middle")
          .attr("fill", d3.hsl(col(v)).l < 0.6 ? "#eaf0fa" : "#141a28").text(fmt(v));
      });
    });
  }

  /** Compact 100% stacked bars used inside the analysis frames. */
  function miniStack(el, rows, segs, { aria }) {
    const svg = mini(el).attr("aria-label", aria);
    const m = { t: 18, r: 6, b: 2, l: 76 }, w = VB[0] - m.l - m.r, h = VB[1] - m.t - m.b;
    const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
    const y = d3.scaleBand(rows.map(r => r.key), [0, h]).padding(0.3), x = d3.scaleLinear([0, 100], [0, w]);
    rows.forEach(r => {
      let acc = 0;
      g.append("text").attr("class", "mini-lbl k").attr("x", -6).attr("y", y(r.key) + y.bandwidth() / 2).attr("dy", "0.35em").attr("text-anchor", "end").text(r.short);
      segs.forEach(s => {
        const v = r[s.k];
        g.append("rect").attr("x", x(acc)).attr("width", Math.max(0, x(v) - 1)).attr("y", y(r.key)).attr("height", y.bandwidth()).attr("fill", s.c);
        if (v > 12) g.append("text").attr("class", "mini-cell").attr("x", x(acc + v / 2)).attr("y", y(r.key) + y.bandwidth() / 2).attr("dy", "0.35em").attr("text-anchor", "middle").attr("fill", s.ink || "#0b1426").text(Math.round(v) + "%");
        acc += v;
      });
    });
    const lg = g.append("g").attr("transform", "translate(0,-12)");
    let lx = 0;
    segs.forEach(s => { lg.append("rect").attr("x", lx).attr("y", -6).attr("width", 8).attr("height", 8).attr("rx", 2).attr("fill", s.c); lg.append("text").attr("class", "mini-lbl").attr("x", lx + 11).attr("y", 1).text(s.l); lx += 11 + s.l.length * 5.2 + 10; });
  }

  /** Compact choropleth used in the overview frame. */
  function miniMap(el, { aria }) {
    const svg = mini(el).attr("aria-label", aria);
    const stats = Object.fromEntries(VRU.stateStats.map(s => [s.key, s]));
    const proj = d3.geoConicEqualArea().parallels([-18, -36]).rotate([-134, 0]).fitExtent([[78, 3], [VB[0] - 4, VB[1] - 3]], VRU.geo);
    const path = d3.geoPath(proj);
    const col = d3.scaleSequential(d3.extent(VRU.stateStats, s => s.vruRate), VRU.hotInterp);
    svg.selectAll("path").data(VRU.geo.features).join("path").attr("d", path).attr("fill", f => col(stats[f.properties.key].vruRate)).attr("stroke", "#0b1426").attr("stroke-width", 0.6);
    const top = d3.greatest(VRU.stateStats, s => s.vruRate), low = d3.least(VRU.stateStats, s => s.vruRate);
    svg.append("text").attr("class", "mini-lbl").attr("x", 4).attr("y", 20).text("VRU admissions");
    svg.append("text").attr("class", "mini-lbl").attr("x", 4).attr("y", 32).text("per 100k / year");
    [[top, 60], [low, 92]].forEach(([s, yy], i) => {
      svg.append("text").attr("class", "mini-big").attr("x", 4).attr("y", yy).attr("fill", i ? "#8fc1e3" : "#ff7a6b").text(f1(s.vruRate));
      svg.append("text").attr("class", "mini-lbl").attr("x", 4).attr("y", yy + 12).text(`${i ? "lowest" : "highest"}: ${s.key}`);
    });
  }

  /** Compact flow diagram used in the demographics frame. */
  function miniSankey(el, groups, { aria }) {
    const svg = mini(el).attr("aria-label", aria);
    const links = VRU.mech.filter(d => groups.includes(d.group) && d.cases > 0).map(d => ({ source: d.group, target: d.cp, value: d.cases }));
    const short = { car: "car / van", heavy: "truck / bus", fixed: "fixed object", noncol: "no other vehicle", vru: "bike / person", unspec: "unspecified" };
    const cps = VRU.CP.filter(c => links.some(l => l.target === c.key));
    const sk = d3.sankey().nodeId(d => d.id).nodeWidth(6).nodePadding(4).nodeSort(null).extent([[66, 2], [VB[0] - 82, VB[1] - 2]]);
    const { nodes, links: L } = sk({ nodes: [...groups.map(k => ({ id: k, name: G(k).short, color: G(k).color, side: "L" })), ...cps.map(c => ({ id: c.key, name: short[c.key], color: "#8b97ad", side: "R" }))], links });
    svg.selectAll("path").data(L).join("path").attr("d", d3.sankeyLinkHorizontal()).attr("fill", "none").attr("stroke", d => d.source.color).attr("stroke-opacity", 0.45).attr("stroke-width", d => Math.max(0.6, d.width));
    svg.selectAll("rect").data(nodes).join("rect").attr("x", d => d.x0).attr("y", d => d.y0).attr("width", d => d.x1 - d.x0).attr("height", d => Math.max(1, d.y1 - d.y0)).attr("fill", d => d.color);
    svg.selectAll("text").data(nodes.filter(d => d.y1 - d.y0 > 4)).join("text").attr("class", "mini-lbl k").attr("x", d => d.side === "L" ? d.x0 - 4 : d.x1 + 4).attr("y", d => (d.y0 + d.y1) / 2).attr("dy", "0.35em").attr("text-anchor", d => d.side === "L" ? "end" : "start").text(d => d.name);
  }

  // same four-measure ranking as the full priority scorecard
  function priority() {
    const rows = VRU.burden.filter(b => b.key !== "Other").map(b => { const t = VRU.trends.find(x => x.key === b.key).values; return { ...b, growth: (t[10].cases / t[0].cases - 1) * 100 }; });
    ["growth", "beds", "avg", "fatal"].forEach(k => { const o = rows.slice().sort((a, b) => b[k] - a[k]); rows.forEach(r => r["r" + k] = o.indexOf(r) + 1); });
    rows.forEach(r => r.score = (r.rgrowth + r.rbeds + r.ravg + r.rfatal) / 4);
    return rows.sort((a, b) => a.score - b.score || b.fatal - a.fatal);
  }

  /** Large single-number panel with an icon. */
  function miniStat(el, { big, sub, icon, color, aria }) {
    d3.select(el).append("div").attr("class", "mini-stat").attr("role", "img").attr("aria-label", aria)
      .html(`<span class="ms-ico" style="color:${color}">${VRU.icon(icon)}</span><b style="color:${color}">${big}</b><span>${sub}</span>`);
  }

  /* ---------------- frame content per chapter ---------------- */
  const G = k => VRU.groupByKey[k];
  const VRU3 = ["Pedestrian", "Pedal cyclist", "Motorcyclist"];

  /** Content of each chapter frame: questions, answers and chart drawing functions. */
  function framesConfig() {
    const S = VRU.stats, T = VRU.text, C = VRU.cite;
    return {
      overview: {
        kicker: "Overview · The story at a glance", question: "What do we know, and what should we ask next?",
        answer: `<b>${T.totalCases}</b> road-crash admissions in 11 years; <b>${f1(S.vruShare)}%</b> were vulnerable road users. Follow the questions ①→⑥.`,
        cells: [
          { q: "Who is in the data?", a: `Of ${T.totalCases} admissions, ${T.vruCases} were pedestrians, cyclists or motorcyclists.`, target: "#story-map",
            draw: el => miniBars(el, VRU.burden.slice().sort((a, b) => b.cases - a.cases).map(b => ({ k: b.short, v: b.cases, c: b.color })), { fmt: v => d3.format(".3~s")(v), aria: "Admissions by road user" }) },
          { q: "Which group is growing?", a: `Cyclists ${T.cycGrowthTxt} since 2011; pedestrians ${f1(S.pedGrowth)}%.`, target: "#scrolly-trends",
            draw: el => miniLines(el, VRU.trends.filter(t => t.key !== "Other" && t.key !== "Car passenger").map(t => ({ ...t, hl: t.key === "Pedal cyclist", values: t.values.map(v => ({ x: v.year, y: v.index })) })), { y0: 70, ref: 100, aria: "Index of admissions 2011=100 by road user" }) },
          { q: "Did the 2020 lockdown shift it?", a: `In 2020 cyclists ${T.cyc2020} while car drivers ${T.drv2020}.`, target: "#scrolly-trends", ctx: "lockdown2020",
            draw: el => miniBars(el, ["Pedal cyclist", "Car driver", "Pedestrian", "Motorcyclist"].map(k => ({ k: G(k).short, v: VRU.trends.find(t => t.key === k).values[9].yoy, c: G(k).color })), { fmt: v => (v > 0 ? "+" : "") + f1(v) + "%", aria: "Year-on-year change in 2020" }) },
          { q: "When in the year?", a: `Cyclist admissions peak in ${T.cycPeakMonth}, ${T.cycSeason} above ${T.cycLowMonth}.`, target: "#radial-chart",
            draw: el => miniLines(el, ["Pedal cyclist", "Car driver"].map(k => ({ ...G(k), hl: k === "Pedal cyclist", values: VRU.season.find(s => s.key === k).values.map(v => ({ x: v.i + 1, y: v.index })) })), { y0: 70, ref: 100, xfmt: m => VRU.MONTHS[m - 1].slice(0, 3), aria: "Monthly admissions index by month" }) },
          { q: "Where, per person?", a: `VRU admission rates differ ${f1(S.rateRatio)}× between states once population is counted.`, target: "#state-map",
            draw: el => miniMap(el, { aria: "Choropleth of VRU admissions per 100,000 residents by state" }) },
          { q: "Next: who, and how badly?", a: `Counts are not harm. Pedestrians are ${T.pedCaseShare} of admissions but ${T.pedDeathShare} of in-hospital deaths. Chapters 2 and 3 explain why.`, go: "burden",
            draw: el => miniBars(el, [["Admissions", S.pedCaseShare], ["Bed days", S.pedBedShare], ["Deaths", S.pedDeathShare]].map(([k, v]) => ({ k, v, c: G("Pedestrian").color })), { fmt: v => f1(v) + "%", aria: "Pedestrian share of admissions, bed days and deaths" }) }
        ],
        side: [["+" + f1(S.cycGrowth) + "%", "cyclist admissions, 2011→21", "bike"], [T.popGrowthTxt, "population growth, same period", "users"], [fInt(S.totalCases), "admissions in total", "building-hospital"]],
        verdict: "Cycling injuries are growing fastest and follow how much people ride. The next question is who is hurt, and how badly."
      },
      demographics: {
        poster: true, kicker: "Chapter 2 · Analysis frame", title: "Who gets <em>hurt</em>, and how?",
        sub: `Each mode of travel injures a different person in a different way.`, badge: "BITRE 2011–2021",
        kpis: [[T.ped65Share, "of pedestrian admissions are aged 65+", G("Pedestrian").color, 0], [T.pedCar, "of pedestrians were hit by a car, pick-up or van", G("Pedestrian").color, 1], [fInt(S.totalCases), "road-crash admissions analysed", "#eaf0fa", null]],
        hero: { q: "Which ages carry the burden?", a: `Share of each road user's admissions in each age group, cold (low) to hot (high). Pedestrians aged 65+ are ${T.ped65Share} of pedestrian admissions; cyclists peak at 40–64.`, dd: 0, ctx: "olderPeds",
          draw: el => {
            const tot = k => d3.sum(VRU.demo.filter(d => d.group === k), d => d.cases);
            miniHeat(el, VRU3.concat(["Car driver"]).map(G), VRU.AGES, (r, a) => d3.sum(VRU.demo.filter(d => d.group === r.key && d.age === a), d => d.cases) / tot(r.key) * 100, { aria: "Age share heatmap by road user", fmt: v => Math.round(v) + "%" });
          } },
        panels: [
          { n: "②", q: "Which sex?", big: T.motoMaleShare, color: G("Motorcyclist").color, label: "of motorcyclist admissions are men", dd: 0,
            draw: el => miniBars(el, VRU3.concat(["Car driver"]).map(k => { const t = d3.sum(VRU.demo.filter(d => d.group === k), d => d.cases); return { k: G(k).short, v: d3.sum(VRU.demo.filter(d => d.group === k && d.sex === "Male"), d => d.cases) / t * 100, c: G(k).color }; }), { fmt: v => f1(v) + "%", aria: "Share of admissions that are male" }) },
          { n: "③", q: "Hit by what?", big: T.cycNonCol, color: G("Pedal cyclist").color, label: "of cyclist admissions: no other vehicle", dd: 1, ctx: "singleBike",
            draw: el => {
              const row = k => { const m = VRU.mech.filter(d => d.group === k), t = d3.sum(m, d => d.cases), p = c => d3.sum(m.filter(d => c.includes(d.cp)), d => d.cases) / t * 100; return { key: k, short: G(k).short, car: p(["car"]), fall: p(["noncol"]), oth: p(["heavy", "fixed", "vru", "unspec"]) }; };
              miniStack(el, VRU3.map(row), [{ k: "car", l: "car / van", c: "#e2e8f0" }, { k: "fall", l: "no other vehicle", c: "#94a3b8" }, { k: "oth", l: "other", c: "#475569", ink: "#eaf0fa" }], { aria: "Crash counterparty shares for each vulnerable road user" });
            } },
          { n: "④", q: "How bad is it afterwards?", big: T.ped75Avg, color: G("Pedestrian").color, label: "average stay, pedestrians aged 75+ (Chapter 3)", go: "burden",
            draw: el => miniBars(el, VRU.AGES.map(a => { const d = VRU.ageSev.find(x => x.group === "Pedestrian" && x.age === a); return { k: a, v: d.avg, c: G("Pedestrian").color, dim: a !== "75+" && a !== "65-74" }; }), { fmt: v => f1(v) + " d", aria: "Pedestrian average stay by age group" }) },
          { n: "⑤", q: "Into what do they crash?", big: T.motoNonCol, color: G("Motorcyclist").color, label: "of motorcyclist admissions: no other vehicle", dd: 1,
            draw: el => miniSankey(el, VRU3, { aria: "Flows from vulnerable road users to crash counterparty" }) },
          { n: "⑥", q: "How many of each?", big: f1(S.vruShare) + "%", color: "#eaf0fa", label: "of all admissions are vulnerable road users", dd: 0,
            draw: el => miniBars(el, VRU.burden.slice().sort((a, b) => b.cases - a.cases).map(b => ({ k: b.short, v: b.cases, c: b.color })), { fmt: v => d3.format(".3~s")(v), aria: "Admissions by road user" }) },
          { n: "⑦", q: "Children on bikes?", big: T.cycChildShare, color: G("Pedal cyclist").color, label: "of cyclist admissions are aged 0–16", dd: 0,
            draw: el => miniBars(el, VRU.AGES.map(a => ({ k: a, v: d3.sum(VRU.demo.filter(d => d.group === "Pedal cyclist" && d.age === a), d => d.cases), c: G("Pedal cyclist").color, dim: a !== "0-7" && a !== "8-16" })), { fmt: v => d3.format(",")(v), aria: "Cyclist admissions by age" }) }
        ],
        verdict: "One campaign cannot fit all. Older pedestrians need crossing design, riders need surface maintenance, and young male motorcyclists need licensing and training."
      },
      burden: {
        poster: true, kicker: "Chapter 3 · Analysis frame", title: "How <em>severe</em> is it?",
        sub: `Counted by cases, pedestrians look minor. Weighed by severity, they come first.`, badge: "BITRE 2011–2021",
        kpis: [[T.pedCaseShare, "of admissions are pedestrians", G("Pedestrian").color, 4], [T.pedDeathShare, "of in-hospital deaths are pedestrians", G("Pedestrian").color, 4], [T.bedsPerDay, "hospital beds filled every day", "#eaf0fa", 1]],
        hero: { q: "Does age make it worse?", a: `Average length of stay by age group. Pedestrians aged 75+ stay ${T.ped75Avg} with a ${T.ped75Fatal} fatality rate (${T.ped75FatalCI}).`, dd: 2,
          draw: el => miniLines(el, ["Pedestrian", "Motorcyclist", "Car driver", "Pedal cyclist"].map(k => ({ ...G(k), hl: k === "Pedestrian", values: VRU.ageSev.filter(d => d.group === k && d.cases >= 100).map(d => ({ x: VRU.AGES.indexOf(d.age), y: d.avg })) })), { yfmt: d => d + " d", xticks: d3.range(7), xfmt: i => VRU.AGES[i], aria: "Average stay by age group and road user" }) },
        panels: [
          { n: "②", q: "Do counts mislead?", big: f1(S.pedDeathShare / S.pedCaseShare) + "×", color: G("Pedestrian").color, label: "pedestrians' share of deaths vs their share of admissions", dd: 4,
            draw: el => miniBars(el, [["Admissions", S.pedCaseShare], ["Bed days", S.pedBedShare], ["Deaths", S.pedDeathShare]].map(([k, v]) => ({ k, v, c: G("Pedestrian").color })), { fmt: v => f1(v) + "%", aria: "Pedestrian share of admissions, bed days and deaths" }) },
          { n: "③", q: "How long in hospital?", big: T.pedAvgTxt, color: G("Pedestrian").color, label: `average pedestrian stay, ${T.stayRatio}× a car driver`, dd: 0,
            draw: el => miniBars(el, VRU.burden.filter(b => b.key !== "Other").sort((a, b) => b.avg - a.avg).map(b => ({ k: b.short, v: b.avg, c: b.color })), { fmt: v => f2(v) + " d", aria: "Average length of stay by road user" }) },
          { n: "④", q: "Does distance matter?", big: T.drvRegLonger, color: G("Car driver").color, label: "longer stays for regional car drivers; pedestrians severe everywhere", dd: 6, ctx: "regional",
            draw: el => miniBars(el, ["Car driver", "Pedestrian"].flatMap(k => VRU.REMOTE.map(a => { const r = VRU.remote.find(d => d.group === k && d.area === a); return { k: `${k === "Car driver" ? "Driver" : "Walker"} · ${a === "Major Cities" ? "city" : a.toLowerCase()}`, v: r.avg, c: G(k).color, dim: a !== "Regional" }; })), { fmt: v => f2(v) + " d", aria: "Average stay by remoteness" }) },
          { n: "⑤", q: "Who is most likely to die?", big: T.pedFatalTxt, color: G("Pedestrian").color, label: `pedestrian in-hospital fatality, ${T.fatalRatio}× car drivers`, dd: 5, ctx: "speed30",
            draw: el => miniBars(el, VRU.burden.filter(b => b.key !== "Other").sort((a, b) => b.fatal - a.fatal).map(b => ({ k: b.short, v: b.fatal, c: b.color })), { fmt: v => f2(v) + "%", aria: "In-hospital fatality rate by road user" }) },
          { n: "⑥", q: "Who fills the beds?", big: T.motoBedsTxt, color: G("Motorcyclist").color, label: "bed days used by motorcyclists, the most of any VRU", dd: 0, ctx: "cost",
            draw: el => miniBars(el, VRU.burden.slice().sort((a, b) => b.beds - a.beds).map(b => ({ k: b.short, v: b.beds, c: b.color })), { fmt: v => d3.format(".3~s")(v), aria: "Total bed days by road user" }) },
          { n: "⑦", q: "Who comes first?", big: "#1=", color: G("Pedestrian").color, label: "pedestrians tie first on mean rank (lower is higher priority)", dd: 7,
            draw: el => miniBars(el, priority().map(b => ({ k: b.short, v: b.score, c: b.color })), { fmt: v => "rank " + f1(v), aria: "Mean priority rank by road user" }) }
        ],
        verdict: "Rank priorities by severity, not by counts. Pedestrians first; motorcyclists for bed demand; cyclists on a watch list as numbers grow."
      }
    };
  }

  /** Text, references and recommendations shown under each frame. */
  function takeawaysConfig() {
    const S = VRU.stats, T = VRU.text, C = VRU.cite;
    return {
      overview: {
        take: [
          ["bike", "Cycling is the growing problem", `Cyclist admissions rose ${T.cycGrowthTxt} from 2011 to 2021, against ${T.drvGrowthTxt} for car drivers and ${T.popGrowthTxt} population growth ${C(["bitre2023", "abserp"])}. Population growth alone cannot explain the rise.`, "cyclingGrowth"],
          ["calendar", "2020 behaved like a natural experiment", `Cyclist admissions changed by ${T.cyc2020} and car-driver admissions by ${T.drv2020} in 2020 ${C("bitre2023")}. Traffic fell by up to 30% during the national lockdown while bike sales surged ${C(["ntro2020", "insideretail2020"])}.`, "lockdown2020"],
          ["clock", "Injuries follow exposure", `Cyclist admissions peak in ${T.cycPeakMonth}, ${T.cycSeason} above ${T.cycLowMonth} ${C("bitre2023")}. More riding in mild weather means more injuries, which is consistent with exposure rather than rising risk per trip ${C("jacobsen2003")}.`, null],
          ["map-pin", "Rates differ by state", `Per 100,000 residents, VRU admission rates range from ${f1(S.rateLow.vruRate)} in ${S.rateLow.key} to ${f1(S.rateHigh.vruRate)} in ${S.rateHigh.key} each year ${C(["bitre2023", "abserp"])}. Without per-kilometre exposure data, these are population rates, not risk per trip.`, null]
        ],
        recs: [
          ["Build protected cycling routes ahead of demand", "②③", "Cyclists", C(["nrss2021", "jacobsen2003"])],
          ["Collect kilometres travelled by mode, so that risk can be separated from volume", "②⑤ (limitation)", "Planners, researchers", C("who2023")],
          ["Time cycling-safety campaigns and roadworks around the autumn and spring peaks", "④", "Cyclists", C("bitre2023")]
        ],
        next: ["demographics", "Next: who gets hurt, and how?"]
      },
      demographics: {
        take: [
          ["walk", "Older pedestrians are over-represented", `People aged 65+ account for ${T.ped65Share} of pedestrian admissions, and ${T.ped75} were aged 75+ ${C("bitre2023")}. Many older pedestrians walk more slowly than the speed that signal timing assumes ${C(["cmarc2021", "abc2018"])}.`, "olderPeds"],
          ["motorbike", "Motorcycling injuries are concentrated in men", `Men account for ${T.motoMaleShare} of motorcyclist admissions, peaking ${T.motoPeak} ${C("bitre2023")}. Recent NSW reporting on rising deaths among young riders points the same way ${C("nsw2024")}.`, "motorcycle"],
          ["bike", "Many rider injuries involve no other vehicle", `${T.cycNonCol} of cyclist and ${T.motoNonCol} of motorcyclist admissions were non-collision crashes, while ${T.pedCar} of pedestrian admissions involved a car, pick-up or van ${C("bitre2023")}. In-depth Australian studies link single-bicycle crashes to potholes, surfaces and tram tracks ${C(["beck2019", "boufous2013"])}, and cycling advocates note that bike crashes are significantly under-reported ${C("bicyclenet2023b")}.`, "singleBike"],
          ["users", "Different phases, different fixes", `In Haddon's matrix, pedestrian injuries point to the vehicle and its speed, while rider falls point to the road environment ${C("haddon1980")}.`, null]
        ],
        recs: [
          ["Longer pedestrian crossing phases, refuge islands and countdown timers near shops and aged care", "①", "Older pedestrians", C("cmarc2021")],
          ["Maintain road surfaces on cycle routes and treat tram tracks and drainage grates", "③", "Cyclists, motorcyclists", C(["beck2019", "boufous2013"])],
          ["Targeted licensing and training for young male motorcyclists", "②", "Motorcyclists", C("nrss2021")],
          ["Safe routes to school with separated paths", "①", "Child cyclists", C("nrss2021")]
        ],
        next: ["burden", "Next: how severe is it?"]
      },
      burden: {
        take: [
          ["walk", "Pedestrians have the most severe injuries", `A pedestrian admission lasts ${T.pedAvgTxt} on average, ${T.stayRatio}× a car driver's, with ${T.fatalRatio}× the in-hospital fatality rate ${C("bitre2023")}. Unprotected bodies absorb the crash energy directly, and fatality risk rises steeply with impact speed ${C("rosen2009")}.`, "speed30"],
          ["heartbeat", "Counting cases hides the harm", `Pedestrians are ${T.pedCaseShare} of admissions but ${T.pedDeathShare} of in-hospital deaths ${C("bitre2023")}. A ranking by counts would place them near the bottom.`, null],
          ["user", "Age multiplies severity", `Pedestrians aged 75+ stay ${T.ped75Avg} with a ${T.ped75Fatal} fatality rate (${T.ped75FatalCI}) ${C(["bitre2023", "wilson1927"])}.`, "olderPeds"],
          ["map-pin", "Distance matters for drivers, not pedestrians", `Regional car drivers stay ${T.drvRegLonger} longer than city drivers, and rural trauma outcomes depend on transfer to major trauma centres ${C("dinh2016")}. Pedestrian stays barely change with remoteness, so their severity comes from the crash itself.`, "regional"],
          ["bed", "The system-wide cost", `Road crashes fill about ${T.bedsPerDay} hospital beds every day ${C("bitre2023", "authors' calculation")}, and each hospitalised injury carries a large social cost ${C("bitre2022")}. Recent reporting shows road-crash hospitalisation rates rising over the past decade ${C("flinders2025")}.`, "cost"]
        ],
        recs: [
          ["30–40 km/h limits in streets with high pedestrian activity", "①③", "Pedestrians", C(["rosen2009", "yarra2024", "nrss2021"])],
          ["Fund priorities with severity-weighted measures (bed days, deaths), not counts", "②⑥", "Planners", C(["bitre2022", "who2023"])],
          ["Strengthen rural trauma transfer pathways", "④", "Regional drivers", C("dinh2016")],
          ["Age-friendly street design: crossings, lighting, footpath quality", "③", "Older pedestrians", C("cmarc2021")]
        ],
        next: ["explorer", "Next: what does this mean for you?"]
      }
    };
  }

  /* ---------------- render ---------------- */
  VRU.buildFrame = function (tab) {
    const cfg = framesConfig()[tab], tk = takeawaysConfig()[tab];
    const host = document.getElementById("frame-" + tab);
    if (!host || !cfg) return VRU.buildTakeaways(tab);
    const nums = "①②③④⑤⑥";
    if (cfg.poster) {
      host.innerHTML = `
        <div class="poster frame" id="frame-card-${tab}">
          <aside class="poster-left">
            <p class="poster-kicker">${cfg.kicker}</p>
            <h2 class="poster-title">${cfg.title}</h2>
            <p class="poster-sub">${cfg.sub}</p>
            <span class="poster-badge">${cfg.badge}</span>
            <div class="poster-kpis">${cfg.kpis.map(([b, l, col, dd], i) => `<button type="button" class="pk" data-dd="${dd == null ? "" : dd}" style="--c:${col}"><b>${b}</b><span>${l}</span></button>`).join("")}</div>
            <p class="poster-verdict"><span>Conclusion</span>${cfg.verdict}</p>
            <button class="btn btn-ghost frame-dl" type="button">${VRU.icon("arrow-right")} Download frame (PNG)</button>
          </aside>
          <section class="poster-main">
            <article class="pm-hero fcell" tabindex="0" role="button">
              <header><span class="fnum">①</span><h4>${cfg.hero.q}</h4>${cfg.hero.ctx ? VRU.ctxButton(cfg.hero.ctx) : ""}</header>
              <div class="fchart"></div><p class="fans">${cfg.hero.a}</p>
            </article>
            ${cfg.panels.map(() => `<article class="pm-panel fcell" tabindex="0" role="button"></article>`).join("")}
            <div class="pm-flow"><p>How the argument flows</p><ol>${[cfg.hero.q, ...cfg.panels.map(p => p.q)].map((q, i) => `<li><span>${"①②③④⑤⑥⑦"[i]}</span>${q}</li>`).join("")}</ol></div>
          </section>
          <p class="frame-foot">Source: ${VRU.REFS.bitre2023.cite}; ${VRU.REFS.abserp.cite} (population). Click any panel or number to open its full interactive chart.</p>
        </div>`;
      const go = (x) => () => x.go ? (location.hash = x.go) : VRU.openDeep(tab, x.dd);
      VB = [600, 188];
      const hero = host.querySelector(".pm-hero");
      cfg.hero.draw(hero.querySelector(".fchart"));
      hero.addEventListener("click", e => { if (!e.target.closest("[data-ctx]")) go(cfg.hero)(); });
      hero.addEventListener("keydown", e => { if (e.key === "Enter") go(cfg.hero)(); });
      VB = [300, 78];
      host.querySelectorAll(".pm-panel").forEach((el, i) => {
        const pn = cfg.panels[i];
        VB = i === 0 ? [300, 150] : [300, 78];
        el.setAttribute("aria-label", `${pn.q} ${pn.big} ${pn.label}`);
        el.innerHTML = `<header><span class="fnum">${pn.n}</span><h4>${pn.q}</h4>${pn.ctx ? VRU.ctxButton(pn.ctx) : ""}</header><div class="pm-stat"><p class="pm-big" style="color:${pn.color}">${pn.big}</p><p class="pm-label">${pn.label}</p></div><div class="fchart"></div>`;
        pn.draw(el.querySelector(".fchart"));
        el.addEventListener("click", e => { if (!e.target.closest("[data-ctx]")) go(pn)(); });
        el.addEventListener("keydown", e => { if (e.key === "Enter") go(pn)(); });
      });
      VB = [300, 122];
      host.querySelectorAll(".pk").forEach(k => k.addEventListener("click", () => { if (k.dataset.dd !== "") VRU.openDeep(tab, +k.dataset.dd); }));
      host.querySelector(".frame-dl").addEventListener("click", () => VRU.downloadFrame(host.querySelector(".frame"), `vru-${tab}-analysis-frame.png`));
      VRU.buildTakeaways(tab);
      return;
    }
    host.innerHTML = `
      <div class="frame glass" id="frame-card-${tab}">
        <div class="frame-head">
          <div><p class="chapter-tag">${cfg.kicker}</p><h2 class="frame-q">${cfg.question}</h2><p class="frame-a">${cfg.answer}</p></div>
          <button class="btn btn-ghost frame-dl" type="button">${VRU.icon("arrow-right")} Download frame (PNG)</button>
        </div>
        <div class="frame-body">
          <div class="frame-grid n${cfg.cells.length}"></div>
          <aside class="frame-side">
            ${cfg.side.map(([b, s, i]) => `<div class="fs-item"><span class="fs-ico">${VRU.icon(i)}</span><b>${b}</b><span>${s}</span></div>`).join("")}
            <p class="fs-verdict"><span>Conclusion</span>${cfg.verdict}</p>
          </aside>
        </div>
        <p class="frame-foot">Source: ${VRU.REFS.bitre2023.cite}; ${VRU.REFS.abserp.cite} (population). Numbers ①–${nums[cfg.cells.length - 1]} follow the order of the argument. Click a panel to jump to its full interactive chart.</p>
      </div>`;
    const grid = d3.select(host).select(".frame-grid");
    cfg.cells.forEach((c, i) => {
      const cell = grid.append("article").attr("class", "fcell").attr("tabindex", 0).attr("role", "button").attr("aria-label", `${c.q} ${c.a.replace(/<[^>]+>/g, "")}. Open full chart.`);
      cell.html(`<header><span class="fnum">${nums[i]}</span><h4>${c.q}</h4></header><div class="fchart"></div><p class="fans">${c.a}</p>${c.ctx ? VRU.ctxButton(c.ctx) : ""}${i < cfg.cells.length - 1 ? `<span class="farrow" aria-hidden="true">${VRU.icon("arrow-right")}</span>` : ""}`);
      c.draw(cell.select(".fchart").node());
      const go = () => {
        if (c.go) location.hash = c.go;
        else if (c.target) document.querySelector(c.target).scrollIntoView({ behavior: VRU.reduceMotion ? "auto" : "smooth", block: "center" });
        else VRU.openDeep(tab, c.dd);
      };
      cell.on("click", e => { if (!e.target.closest("[data-ctx]")) go(); }).on("keydown", e => { if (e.key === "Enter") go(); });
    });
    host.querySelector(".frame-dl").addEventListener("click", () => VRU.downloadFrame(host.querySelector(".frame"), `vru-${tab}-analysis-frame.png`));
    VRU.buildTakeaways(tab);
  };

  /** Render the takeaway cards and the recommendation table for a tab. */
  VRU.buildTakeaways = function (tab) {
    const tk = takeawaysConfig()[tab];
    const hasFrame = !!document.getElementById("frame-" + tab);

    // takeaways + recommendations
    const tw = document.getElementById("take-" + tab);
    tw.innerHTML = `
      <p class="chapter-tag">Key takeaways</p>
      <div class="take-grid">${tk.take.map(([ic, h, p, ctx]) => `<article class="take glass"><span class="take-ico">${VRU.icon(ic)}</span><h4>${h}</h4><p>${p}</p>${ctx ? VRU.ctxButton(ctx) : ""}</article>`).join("")}</div>
      <p class="chapter-tag" style="margin-top:40px">Recommendations</p>
      <div class="rec-table-wrap glass"><table class="rec-table"><thead><tr><th>Action</th><th>${hasFrame ? "Evidence in frame" : "Evidence"}</th><th>Who benefits</th><th>Source</th></tr></thead>
      <tbody>${tk.recs.map(([a, ev, who, src]) => `<tr><td>${a}</td><td class="ev">${ev}</td><td>${who}</td><td>${src}</td></tr>`).join("")}</tbody></table></div>
      <button class="next-chapter" data-goto="${tk.next[0]}">${tk.next[1]} →</button>`;
    tw.querySelector("[data-goto]").addEventListener("click", e => { location.hash = e.currentTarget.dataset.goto; });
  };

  /* ---------------- deep dive: fold the full charts into accordions ---------------- */
  VRU.foldDeepDive = function (tab) {
    const panel = document.getElementById(tab), start = panel.querySelector(".dd-start");
    if (!start || start.dataset.done) return;
    start.dataset.done = 1;
    const wrap = document.createElement("section");
    wrap.className = "wrap deepdive"; wrap.setAttribute("aria-label", "Deep dive: full interactive charts");
    wrap.innerHTML = `<p class="chapter-tag">Deep dive</p><h3 class="sub-h">Explore every chart in full</h3><p class="dd-lede">Each panel in the frame above opens here as a full interactive chart with filters, tooltips and data tables.</p>`;
    let cur = null, i = 0;
    const nodes = []; let n = start.nextElementSibling;
    while (n) { nodes.push(n); n = n.nextElementSibling; }
    nodes.forEach(node => {
      const startsGroup = node.matches(".chapter-intro, .subsection, .deep") || (node.matches(".reveal") && node.querySelector(".chart-card") && !node.matches(".scrolly"));
      if (startsGroup || !cur) {
        cur = document.createElement("details"); cur.className = "dd"; cur.id = `dd-${tab}-${i++}`;
        const tag = node.querySelector(".chapter-tag"), h = node.querySelector(".sub-h, h2, .chart-head h3");
        cur.innerHTML = `<summary><span class="dd-tag">${tag ? tag.textContent : "Chart"}</span><span class="dd-title">${h ? h.textContent : ""}</span><span class="dd-chev" aria-hidden="true">${VRU.icon("arrow-right")}</span></summary><div class="dd-body"></div>`;
        wrap.appendChild(cur);
        cur.addEventListener("toggle", () => { if (cur.open) window.dispatchEvent(new Event("resize")); });
      }
      node.classList.add("in");
      cur.querySelector(".dd-body").appendChild(node);
    });
    start.replaceWith(wrap);
  };
  /** Open one collapsible section and scroll to it. */
  VRU.openDeep = function (tab, idx) {
    const d = document.getElementById(`dd-${tab}-${idx}`);
    if (!d) return;
    d.open = true;
    setTimeout(() => d.scrollIntoView({ behavior: VRU.reduceMotion ? "auto" : "smooth", block: "start" }), 60);
  };

  /* ---------------- export a frame as PNG ---------------- */
  VRU.downloadFrame = async function (node, name) {
    const r = node.getBoundingClientRect(), scale = 2;
    const clone = node.cloneNode(true);
    clone.querySelectorAll(".frame-dl, .ctx-btn").forEach(b => b.remove());
    const css = Array.from(document.styleSheets).map(s => { try { return Array.from(s.cssRules).map(x => x.cssText).join("\n"); } catch (e) { return ""; } }).join("\n");
    const html = `<div xmlns="http://www.w3.org/1999/xhtml" style="width:${r.width}px;background:#070d1a;color:#eaf0fa;font-family:Inter,system-ui,sans-serif"><style>${css}</style>${clone.outerHTML}</div>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${r.width}" height="${r.height}"><foreignObject width="100%" height="100%">${html}</foreignObject></svg>`;
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas"); c.width = r.width * scale; c.height = r.height * scale;
      const ctx = c.getContext("2d"); ctx.scale(scale, scale); ctx.fillStyle = "#070d1a"; ctx.fillRect(0, 0, r.width, r.height); ctx.drawImage(img, 0, 0);
      c.toBlob(b => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); });
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  };
})(window.VRU);
