
/* =========================================================
   explorer.js — "Put yourself in the data" profile tool,
   plus the Method tab's data funnel and column chips.
   ========================================================= */
(function (VRU) {
  const fInt = d3.format(","), f1 = d3.format(".1f"), f2 = d3.format(".2f");
  VRU.CLEAN_ROWS = 82954; // rows left after the KNIME Rule-based Row Filter (verified in Python)

  const ICONS = {
    "Pedestrian": '<path d="M13 4a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z"/><path d="M9 22l2-7 3 3v6M7 12l3-4 4 1 3 4M11 15l-1-5"/>',
    "Pedal cyclist": '<circle cx="6" cy="17" r="3.5"/><circle cx="18" cy="17" r="3.5"/><path d="M6 17l4-8h5l3 8M10 9l3 8M14 5h2"/>',
    "Motorcyclist": '<circle cx="5.5" cy="17" r="3.5"/><circle cx="18.5" cy="17" r="3.5"/><path d="M5.5 17l5-6h5l3 6M14 7h3l2 4"/>',
    "Car driver": '<path d="M4 16v-4l2-5h12l2 5v4z"/><circle cx="8" cy="17" r="1.8"/><circle cx="16" cy="17" r="1.8"/><path d="M8 11h3"/>',
    "Car passenger": '<path d="M4 16v-4l2-5h12l2 5v4z"/><circle cx="8" cy="17" r="1.8"/><circle cx="16" cy="17" r="1.8"/><path d="M13 11h3"/>'
  };

  /** Profile tool: summarise admissions for a chosen road user, age, sex and area. */
  VRU.explorer = function () {
    const st = { user: "Pedestrian", age: "75+", sex: "Male", area: "Major Cities" };
    const groups = VRU.GROUPS.filter(g => g.key !== "Other");

    // controls
    d3.select("#ex-user").selectAll("button").data(groups).join("button").attr("type", "button").attr("class", "ex-user")
      .attr("role", "radio").style("--c", d => d.color)
      .html(d => `${VRU.groupIcon(d.key)}<span>${d.short}</span>`)
      .on("click", (e, d) => { st.user = d.key; update(); });
    d3.select("#ex-age").selectAll("button").data(VRU.AGES).join("button").attr("type", "button").attr("class", "ex-chip").attr("role", "radio")
      .text(d => d).on("click", (e, d) => { st.age = d; update(); });
    const sexCtl = VRU.segmented(document.getElementById("ex-sex"), v => { st.sex = v; update(); });
    const areaCtl = VRU.segmented(document.getElementById("ex-area"), v => { st.area = v; update(); });

    // ring gauge
    const ringSvg = d3.select("#ex-ring").append("svg").attr("viewBox", "0 0 200 200").attr("role", "img");
    const ringG = ringSvg.append("g").attr("transform", "translate(100,100)");
    const arc = d3.arc().innerRadius(72).outerRadius(86).cornerRadius(8).startAngle(-Math.PI * 0.75);
    ringG.append("path").attr("class", "ring-bg").attr("d", arc({ endAngle: Math.PI * 0.75 }));
    const ringFg = ringG.append("path").attr("class", "ring-fg");
    const ringRef = ringG.append("line").attr("class", "ring-ref");
    const ringTxt = ringG.append("text").attr("class", "ring-n").attr("text-anchor", "middle").attr("dy", "0.1em");
    ringG.append("text").attr("class", "ring-u").attr("text-anchor", "middle").attr("y", 26).text("days per admission");
    const maxAvg = 10;
    const ang = v => -Math.PI * 0.75 + Math.min(v, maxAvg) / maxAvg * Math.PI * 1.5;
    let lastAvg = 0;

    // age bars
    const abSvg = d3.select("#ex-agebars").append("svg").attr("role", "img");

    /** Redraw this chart for the current size and filter state. */
    function update() {
      const g = VRU.groupByKey[st.user];
      d3.selectAll("#ex-user .ex-user").attr("aria-checked", d => String(d.key === st.user));
      d3.selectAll("#ex-age .ex-chip").attr("aria-checked", d => String(d === st.age));
      document.querySelector(".ex-result").style.setProperty("--c", g.color);

      const demo = VRU.demo.filter(d => d.group === st.user);
      const groupTot = d3.sum(demo, d => d.cases);
      const cell = d3.sum(demo.filter(d => d.age === st.age && d.sex === st.sex), d => d.cases);
      const sexAges = VRU.AGES.map(a => ({ age: a, cases: d3.sum(demo.filter(d => d.age === a && d.sex === st.sex), d => d.cases) }));
      const rank = sexAges.slice().sort((a, b) => b.cases - a.cases).findIndex(d => d.age === st.age) + 1;
      const ord = n => n + (["th", "st", "nd", "rd"][(n % 100 > 10 && n % 100 < 14) ? 0 : (n % 10 < 4 ? n % 10 : 0)] || "th");
      d3.select("#ex-headline").html(
        `${st.sex === "Male" ? "Men" : "Women"} aged <b>${st.age}</b> who travel as a <b style="color:${g.color}">${g.short.toLowerCase()}</b> made up <b>${fInt(cell)}</b> hospital admissions between 2011 and 2021, ` +
        `<b>${f1(cell / groupTot * 100)}%</b> of all ${g.label.toLowerCase()}. For ${st.sex === "Male" ? "male" : "female"} ${g.label.toLowerCase()}, this is the <b>${ord(rank)}</b> largest of 7 age groups.`);

      const r = VRU.remote.find(d => d.group === st.user && d.area === st.area);
      const bench = VRU.remote.find(d => d.group === "Car driver" && d.area === "Major Cities");
      ringFg.attr("fill", g.color).transition().duration(VRU.dur(900)).ease(d3.easeCubicOut)
        .attrTween("d", () => { const i = d3.interpolate(lastAvg, r.avg); return t => arc({ endAngle: ang(i(t)) }); })
        .on("end", () => { lastAvg = r.avg; });
      ringTxt.transition().duration(VRU.dur(900)).tween("t", function () { const i = d3.interpolate(lastAvg, r.avg); return t => this.textContent = f1(i(t)); });
      const ra = ang(bench.avg);
      ringRef.attr("x1", Math.sin(ra) * 66).attr("y1", -Math.cos(ra) * 66).attr("x2", Math.sin(ra) * 92).attr("y2", -Math.cos(ra) * 92);
      ringSvg.attr("aria-label", `Average stay ${f2(r.avg)} days`);
      d3.select("#ex-ring-sub").html(`${g.label} in ${st.area === "Major Cities" ? "major cities" : st.area.toLowerCase() + " areas"}. The tick marks a city car driver (${f2(bench.avg)} d). <b>${f1(r.avg / bench.avg)}×</b> longer.`);

      d3.select("#ex-fatal").text(f2(r.fatal) + "%");
      d3.select("#ex-fatal-sub").html(`${fInt(r.died)} deaths in ${fInt(r.cases)} admissions. <b>${f1(r.fatal / bench.fatal)}×</b> the rate for city car drivers. <span class="ci-note">${VRU.ciText(r.died, r.cases)}</span>${r.died < 20 ? " <i>Fewer than 20 deaths: read with caution.</i>" : ""}`);

      const mech = VRU.mech.filter(d => d.group === st.user), mTot = d3.sum(mech, d => d.cases), top = d3.greatest(mech, d => d.cases);
      d3.select("#ex-mech").text(VRU.CP.find(c => c.key === top.cp).label);
      d3.select("#ex-mech-sub").html(`<b>${f1(top.cases / mTot * 100)}%</b> of ${g.label.toLowerCase()} admissions.`);

      const sea = VRU.season.find(s => s.key === st.user).values, pk = d3.greatest(sea, d => d.index);
      d3.select("#ex-month").text(pk.month);
      d3.select("#ex-month-sub").html(`<b>+${f1(pk.index - 100)}%</b> above this group's monthly average.`);

      // age bars
      const W = Math.max(280, document.getElementById("ex-agebars").clientWidth || 600), H = 190, m = { t: 22, r: 8, b: 26, l: 8 };
      abSvg.attr("viewBox", `0 0 ${W} ${H}`).attr("height", H).attr("aria-label", `Age profile of ${st.sex.toLowerCase()} ${g.label.toLowerCase()}`);
      d3.select("#ex-age-title").text(`Age profile: ${st.sex.toLowerCase()} ${g.label.toLowerCase()}`);
      const x = d3.scaleBand(VRU.AGES, [m.l, W - m.r]).padding(0.25);
      const y = d3.scaleLinear([0, d3.max(sexAges, d => d.cases)], [H - m.b, m.t]);
      const bars = abSvg.selectAll("g.ab").data(sexAges, d => d.age).join(en => { const q = en.append("g").attr("class", "ab"); q.append("rect").attr("rx", 6).attr("y", H - m.b).attr("height", 0); q.append("text").attr("class", "ab-v").attr("text-anchor", "middle"); q.append("text").attr("class", "ab-x").attr("text-anchor", "middle"); return q; })
        .style("cursor", "pointer").on("click", (e, d) => { st.age = d.age; update(); });
      bars.select("rect").attr("x", d => x(d.age)).attr("width", x.bandwidth())
        .attr("fill", d => d.age === st.age ? g.color : "rgba(255,255,255,.12)")
        .transition().duration(VRU.dur(700)).attr("y", d => y(d.cases)).attr("height", d => H - m.b - y(d.cases));
      bars.select(".ab-v").attr("x", d => x(d.age) + x.bandwidth() / 2).text(d => fInt(d.cases))
        .classed("on", d => d.age === st.age).transition().duration(VRU.dur(700)).attr("y", d => y(d.cases) - 6);
      bars.select(".ab-x").attr("x", d => x(d.age) + x.bandwidth() / 2).attr("y", H - 6).text(d => d).classed("on", d => d.age === st.age);
    }
    VRU.onResize(document.getElementById("ex-agebars"), update);
    update();
    return { reset() { Object.assign(st, { user: "Pedestrian", age: "75+", sex: "Male", area: "Major Cities" }); sexCtl.set("Male", true); areaCtl.set("Major Cities", true); update(); } };
  };

  /* ---------- Method: data funnel ---------- */
  VRU.funnel = function (el) {
    const S = VRU.stats;
    const stages = [
      { k: "BITRE raw sheet", v: VRU.RAW_ROWS, u: "rows", note: "13 columns, every injury cause" },
      { k: "Road users only", v: VRU.CLEAN_ROWS, u: "rows", note: `${fInt(VRU.RAW_ROWS - VRU.CLEAN_ROWS)} rows removed: “Not applicable” or “Other or unknown” road user` },
      { k: "Admissions represented", v: S.totalCases, u: "cases", note: "Each row carries a case count; summed, they make the national total" }
    ];
    const W = Math.max(320, el.clientWidth || 900), rowH = 64, H = stages.length * rowH + 10;
    const svg = d3.select(el).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("height", H).attr("role", "img").attr("aria-label", "Data funnel from raw rows to admissions");
    const lw = Math.min(360, W * 0.4), maxCh = Math.floor((lw - 16) / 6.2), x = d3.scaleLinear([0, VRU.RAW_ROWS], [0, (W - lw - 20) * 0.8]);
    const g = svg.selectAll("g").data(stages).join("g").attr("transform", (d, i) => `translate(0,${i * rowH + 6})`);
    g.append("text").attr("class", "fn-k").attr("x", 0).attr("y", 20).text(d => d.k);
    g.append("text").attr("class", "fn-note").attr("x", 0).attr("y", 40).text(d => d.note.length > maxCh ? d.note.slice(0, maxCh - 1) + "…" : d.note).append("title").text(d => d.note);
    g.append("rect").attr("x", lw).attr("y", 8).attr("height", 34).attr("rx", 8).attr("width", 0)
      .attr("fill", (d, i) => ["#2b3a57", "#5d6e8c", "#7dd3fc"][i])
      .transition().delay((d, i) => i * 250).duration(VRU.dur(900)).attr("width", d => d.u === "rows" ? x(d.v) : W - lw - 20);
    g.append("text").attr("class", "fn-v").attr("x", lw + 14).attr("y", 31).text(d => `${fInt(d.v)} ${d.u}`);
  };

  /** List which source columns are used and which are not. */
  VRU.columnChips = function (el) {
    const cols = [
      ["Calendar year", "Q1 trends"], ["Road user", "every chart"], ["Age group", "Q2 heatmap"], ["Sex", "Q2 bars"],
      ["Count of cases", "every chart"], ["Bed days", "Q3 burden"], ["Died_cases", "Q3 fatality"],
      ["Counterparty", "Q4 sankey"], ["ABS remoteness area", "Q5 dumbbell"], ["Month", "Q6 radial"],
      ["Cause of injury", null, "always “Traffic”"], ["Died_bed_days", null, "not needed"], ["Hospitalisations", null, "duplicates cases"]
    ];
    d3.select(el).selectAll("span").data(cols).join("span").attr("class", d => "col-chip" + (d[1] ? " used" : ""))
      .html(d => `${d[0]}<small>${d[1] || d[2]}</small>`);
  };
})(window.VRU);
