
/* =========================================================
   Chapter 2 — linked heatmap (road user × age) and grouped
   bar chart (age × sex) with a snapping brush.
   ========================================================= */
(function (VRU) {
  // sex is a secondary split: lighter / full tint of the selected group colour (no new hues)
  const SEX = [{ key: "Female", tint: 0.45 }, { key: "Male", tint: 0 }];
  const sexColor = (s, g) => d3.interpolateRgb(VRU.groupByKey[g].color, "#ffffff")(s.tint);

  /** Linked age heatmap and age-by-sex bars with a brush over age bands. */
  VRU.demographicsChart = function (heatEl, barEl) {
    const st = { metric: "share", sex: "all", group: "Pedestrian", ages: ["65-74", "75+"] };
    const fmtInt = d3.format(","), fmtPct = d3.format(".1f");

    const sumCases = (pred) => d3.sum(VRU.demo.filter(pred), d => d.cases);
    const sexOk = d => st.sex === "all" || d.sex === st.sex;

    /* ---------------- heatmap ---------------- */
    const hsvg = d3.select(heatEl).append("svg").attr("role", "img").attr("aria-labelledby", "heat-title");
    const hg = hsvg.append("g");

    /** Draw the road-user by age heatmap (cold = low, hot = high). */
    function drawHeat() {
      const groups = VRU.visibleGroups();
      if (!groups.some(g => g.key === st.group)) st.group = groups[0].key;
      const W = Math.max(320, heatEl.clientWidth || 600);
      const m = { top: 30, right: 8, bottom: 8, left: 118 };
      const cellH = 46;
      const H = m.top + m.bottom + groups.length * cellH;
      const w = W - m.left - m.right;
      hsvg.attr("viewBox", `0 0 ${W} ${H}`).attr("height", H);
      hg.attr("transform", `translate(${m.left},${m.top})`);

      const x = d3.scaleBand(VRU.AGES, [0, w]).padding(0.06);
      const y = d3.scaleBand(groups.map(g => g.key), [0, groups.length * cellH]).padding(0.06);
      const cells = groups.flatMap(g => {
        const tot = sumCases(d => d.group === g.key && sexOk(d));
        return VRU.AGES.map(age => {
          const c = sumCases(d => d.group === g.key && d.age === age && sexOk(d));
          return { group: g, age, cases: c, share: tot ? c / tot * 100 : 0, tot };
        });
      });
      const val = d => st.metric === "share" ? d.share : d.cases;
      const color = d3.scaleSequential([0, d3.max(cells, val)], VRU.hotInterp);

      // key
      const key = d3.select("#heat-key").html("");
      key.append("span").text(st.metric === "share" ? "0%" : "0");
      key.append("span").attr("class", "ramp").style("background", `linear-gradient(90deg, ${d3.range(0, 1.01, 0.25).map(t => color(t * color.domain()[1])).join(",")})`);
      key.append("span").text(st.metric === "share" ? fmtPct(color.domain()[1]) + "% of the road user's cases" : fmtInt(color.domain()[1]) + " cases");
      d3.select("#heat-sub").text(st.metric === "share"
        ? "Share of each road user's admissions in each age group · rows sum to 100%"
        : "Admitted cases by age group, 2011–2021");

      hg.selectAll("text.col").data(VRU.AGES).join("text").attr("class", "axis-title col")
        .attr("x", d => x(d) + x.bandwidth() / 2).attr("y", -10).attr("text-anchor", "middle").text(d => d)
        .attr("font-weight", d => st.ages.includes(d) ? 700 : 400).attr("fill", d => st.ages.includes(d) ? "#7dd3fc" : null);

      hg.selectAll("text.row-label").data(groups, d => d.key).join("text").attr("class", "row-label")
        .classed("selected", d => d.key === st.group)
        .attr("x", -10).attr("y", d => y(d.key) + y.bandwidth() / 2).attr("dy", "0.35em").attr("text-anchor", "end")
        .text(d => d.label).on("click", (e, d) => select(d.key));

      const cg = hg.selectAll("g.cellg").data(cells, d => d.group.key + d.age).join(en => {
        const a = en.append("g").attr("class", "cellg");
        a.append("rect").attr("class", "cell").attr("rx", 5);
        a.append("text").attr("class", "cell-label").attr("text-anchor", "middle").attr("dy", "0.35em");
        return a;
      });
      cg.select("rect")
        .attr("x", d => x(d.age)).attr("y", d => y(d.group.key)).attr("width", x.bandwidth()).attr("height", y.bandwidth())
        .attr("tabindex", 0).attr("aria-label", d => `${d.group.label}, age ${d.age}: ${fmtInt(d.cases)} cases, ${fmtPct(d.share)}% of the group`)
        .style("opacity", d => st.ages.length && !st.ages.includes(d.age) ? 0.45 : 1)
        .on("click", (e, d) => select(d.group.key))
        .on("keydown", (e, d) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(d.group.key); } })
        .on("mousemove", (e, d) => VRU.tooltip.show(`<h5>${d.group.label} · ${d.age}</h5>` +
          VRU.ttRow("Cases", fmtInt(d.cases)) + VRU.ttRow(`Share of ${d.group.short.toLowerCase()} cases`, fmtPct(d.share) + "%") +
          `<div class="muted" style="margin-top:6px">${st.sex === "all" ? "All sexes" : st.sex} · click to profile</div>`, e))
        .on("mouseleave", () => VRU.tooltip.hide())
        .transition().duration(VRU.dur(500)).attr("fill", d => color(val(d)));
      cg.select("text").attr("x", d => x(d.age) + x.bandwidth() / 2).attr("y", d => y(d.group.key) + y.bandwidth() / 2)
        .text(d => x.bandwidth() < 44 ? "" : st.metric === "share" ? fmtPct(d.share) + "%" : d3.format("~s")(d.cases))
        .attr("fill", d => d3.hsl(color(val(d))).l < 0.6 ? "#eaf0fa" : "#141a28");

      hg.selectAll("rect.sel-ring").data([st.group]).join("rect").attr("class", "sel-ring").attr("rx", 6)
        .attr("x", -4).attr("width", w + 8).attr("height", y.bandwidth() + 6)
        .transition().duration(VRU.dur(350)).attr("y", y(st.group) - 3);

      hsvg.attr("aria-label", `Heatmap of ${st.metric === "share" ? "age share" : "case counts"} for ${groups.length} road-user groups across 7 age groups.`);
    }

    /* ---------------- grouped bar + brush ---------------- */
    const bsvg = d3.select(barEl).append("svg").attr("role", "img").attr("aria-labelledby", "bar-title");
    const bg = bsvg.append("g");
    const gx = bg.append("g").attr("class", "axis"), gy = bg.append("g").attr("class", "axis"), ggrid = bg.append("g").attr("class", "grid");
    const gbars = bg.append("g"), gbrush = bg.append("g").attr("class", "brush");
    let x0, brush, brushing = false;

    const drawSexLegend = () => VRU.legend(document.getElementById("bar-legend"), SEX.map(s => ({ key: s.key, label: s.key, color: sexColor(s, st.group) })), new Set(), () => {});
    drawSexLegend();
    d3.select("#bar-legend").selectAll("button").style("cursor", "default").attr("aria-pressed", null).attr("title", null);

    /** Draw grouped bars by age and sex for the selected road user. */
    function drawBars() {
      const g = VRU.groupByKey[st.group];
      d3.select("#bar-title").text(`${g.label} by age and sex`);
      drawSexLegend();
      d3.select("#bar-legend").selectAll("button").style("cursor", "default").attr("aria-pressed", null);
      const W = Math.max(280, barEl.clientWidth || 500), H = 300;
      const m = { top: 14, right: 8, bottom: 34, left: 48 };
      const w = W - m.left - m.right, h = H - m.top - m.bottom;
      bsvg.attr("viewBox", `0 0 ${W} ${H}`).attr("height", H);
      bg.attr("transform", `translate(${m.left},${m.top})`);

      const sexes = st.sex === "all" ? SEX : SEX.filter(s => s.key === st.sex);
      const data = VRU.AGES.map(age => ({ age, vals: sexes.map(s => ({ sex: s.key, color: sexColor(s, st.group), age, cases: sumCases(d => d.group === st.group && d.age === age && d.sex === s.key) })) }));
      x0 = d3.scaleBand(VRU.AGES, [0, w]).padding(0.18);
      const x1 = d3.scaleBand(sexes.map(s => s.key), [0, x0.bandwidth()]).padding(0.08);
      const y = d3.scaleLinear([0, d3.max(data, d => d3.max(d.vals, v => v.cases)) || 1], [h, 0]).nice();
      const t = bsvg.transition().duration(VRU.dur(600)).ease(d3.easeCubicOut);

      gx.attr("transform", `translate(0,${h})`).call(d3.axisBottom(x0).tickSizeOuter(0));
      gy.transition(t).call(d3.axisLeft(y).ticks(5).tickFormat(d3.format("~s")));
      ggrid.transition(t).call(d3.axisLeft(y).ticks(5).tickSize(-w).tickFormat(""));

      const grp = gbars.selectAll("g.age").data(data, d => d.age).join("g").attr("class", "age").attr("transform", d => `translate(${x0(d.age)},0)`);
      grp.selectAll("rect").data(d => d.vals, v => v.sex).join(
        en => en.append("rect").attr("y", h).attr("height", 0).attr("rx", 3),
        up => up, ex => ex.transition(t).attr("y", h).attr("height", 0).remove())
        .attr("fill", v => v.color)
        .style("opacity", v => st.ages.length && !st.ages.includes(v.age) ? 0.35 : 1)
        .on("mousemove", (e, v) => {
          const tot = d3.sum(data.find(d => d.age === v.age).vals, q => q.cases);
          VRU.tooltip.show(`<h5>${g.label} · ${v.age}</h5>` + VRU.ttRow(v.sex, fmtInt(v.cases), v.color) +
            (st.sex === "all" ? VRU.ttRow("Share of age group", fmtPct(v.cases / tot * 100) + "%") : ""), e);
        })
        .on("mouseleave", () => VRU.tooltip.hide())
        .transition(t).attr("x", v => x1(v.sex)).attr("width", x1.bandwidth()).attr("y", v => y(v.cases)).attr("height", v => h - y(v.cases));

      // brush snaps to whole age bands
      brush = d3.brushX().extent([[0, 0], [w, h]])
        .on("brush", ({ selection, sourceEvent }) => { if (sourceEvent) { st.ages = agesIn(selection); readout(); drawHeat(); styleBars(); } })
        .on("end", ({ selection, sourceEvent }) => {
          if (!sourceEvent) return;
          st.ages = selection ? agesIn(selection) : [];
          brushing = true; snap(); brushing = false;
          readout(); drawHeat(); styleBars();
        });
      gbrush.call(brush);
      gbrush.selectAll(".overlay").on("mousemove.tt", null);
      snap();
      readout();
      bsvg.attr("aria-label", `Grouped bar chart of ${g.label} admissions by age group and sex.`);
    }
    const agesIn = sel => VRU.AGES.filter(a => { const c = x0(a) + x0.bandwidth() / 2; return c >= sel[0] && c <= sel[1]; });
    /** Align the brush to whole age bands. */
    function snap() {
      if (!st.ages.length) { gbrush.call(brush.move, null); return; }
      const a = st.ages[0], b = st.ages[st.ages.length - 1];
      const step = x0.step() * x0.paddingInner() / 2;
      gbrush.transition().duration(VRU.dur(250)).call(brush.move, [x0(a) - step, x0(b) + x0.bandwidth() + step]);
    }
    /** Dim bars outside the brushed age range. */
    function styleBars() { gbars.selectAll("rect").style("opacity", v => st.ages.length && !st.ages.includes(v.age) ? 0.35 : 1); }
    /** Describe the brushed selection in words. */
    function readout() {
      const g = VRU.groupByKey[st.group];
      const tot = sumCases(d => d.group === st.group && sexOk(d));
      const el = d3.select("#brush-readout");
      if (!st.ages.length) { el.html(`Drag across the chart to select an age range. <b>${g.label}</b> total: <b>${fmtInt(tot)}</b> cases${st.sex === "all" ? "" : " (" + st.sex.toLowerCase() + ")"}.`); return; }
      const sel = sumCases(d => d.group === st.group && st.ages.includes(d.age) && sexOk(d));
      const label = st.ages.length === 1 ? `aged ${st.ages[0]}` : `aged ${st.ages[0].split("-")[0]}–${st.ages[st.ages.length - 1]}`;
      el.html(`<b>${g.label} ${label}</b>: <b>${fmtInt(sel)}</b> cases, <b>${fmtPct(sel / tot * 100)}%</b> of all ${g.label.toLowerCase()}${st.sex === "all" ? "" : " (" + st.sex.toLowerCase() + ")"}.`);
    }

    /** Select a road user and redraw both linked charts. */
    function select(key) { st.group = key; drawHeat(); drawBars(); }
    /** Redraw this chart for the current size and filter state. */
    function update() { drawHeat(); drawBars(); }

    VRU.segmented(document.getElementById("heat-metric"), v => { st.metric = v; drawHeat(); });
    const sexCtl = VRU.segmented(document.getElementById("sex-filter"), v => { st.sex = v; update(); });
    VRU.onResize(heatEl, drawHeat);
    VRU.onResize(barEl, drawBars);
    VRU.onState(update);

    // accessible table
    const rows = VRU.GROUPS.flatMap(g => ["Female", "Male"].map(sex => Object.assign({ who: `${g.label} · ${sex}` },
      ...VRU.AGES.map(age => ({ [age]: sumCases(d => d.group === g.key && d.sex === sex && d.age === age) })))));
    VRU.table(document.getElementById("demo-table"), [{ key: "who", label: "Road user · sex" }, ...VRU.AGES.map(a => ({ key: a, label: a, fmt: fmtInt }))], rows);

    return { update, reset() { Object.assign(st, { metric: "share", sex: "all", group: "Pedestrian", ages: ["65-74", "75+"] }); sexCtl.set("all", true); update(); } };
  };
})(window.VRU);
