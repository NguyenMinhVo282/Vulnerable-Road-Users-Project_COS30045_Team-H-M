
/* =========================================================
   data.js — loads the three KNIME outputs and derives every
   statistic shown on the site (nothing is hard-coded).
   ========================================================= */
window.VRU = window.VRU || {};

(function (VRU) {
  // Display groups. Minor road users (bus, heavy transport, van, car-unknown)
  // are pooled into "Other" by summing raw counts (never averaging averages).
  VRU.GROUPS = [
    { key: "Pedestrian",    label: "Pedestrians",      short: "Pedestrian",   color: "#ff6f61", cat: "vru" },
    { key: "Pedal cyclist", label: "Pedal cyclists",   short: "Cyclist",      color: "#f6c343", cat: "vru" },
    { key: "Motorcyclist",  label: "Motorcyclists",    short: "Motorcyclist", color: "#c38bf2", cat: "vru" },
    { key: "Car driver",    label: "Car drivers",      short: "Car driver",   color: "#7b8eac", cat: "car" },
    { key: "Car passenger", label: "Car passengers",   short: "Car passenger",color: "#aebbd0", cat: "car" },
    { key: "Other",         label: "Other road users", short: "Other",        color: "#5f6b80", cat: "other" }
  ];
  /* Colour system — one meaning per colour:
     warm hues = vulnerable road users only · slate tints = car occupants (comparison) ·
     grey = other · ACCENT (ice blue) = interactive / selected UI only · NEUTRAL = annotations */
  VRU.PALETTE = {
    accent: "#7dd3fc", bg: "#070d1a", ink: "#eaf0fa", ink2: "#b2bfd6", ink3: "#7d8ba6",
    neutral: "#94a3b8", grid: "rgba(160,184,230,.12)",
    seq: ["#111c33", "#2b3a57", "#5d6e8c", "#a3b0c4", "#f1ead8"],         // one-hue magnitude ramp
    div: ["#9fb3d1", "#1c2740", "#ff6f61"]                                 // decrease · zero · increase
  };
  VRU.seqInterp = d3.interpolateRgbBasis(VRU.PALETTE.seq);
  // magnitude maps (heatmap, choropleth): cold = low share, hot = high share. Blue→yellow→red avoids
  // the red/green axis so it stays readable with colour-vision deficiency. Group colours never appear in them.
  VRU.PALETTE.hot = ["#1d3a7a", "#2f6fbf", "#8fc1e3", "#f3e6a2", "#f6a04d", "#e0482f", "#a5191b"];
  VRU.hotInterp = d3.interpolateRgbBasis(VRU.PALETTE.hot);
  VRU.divInterp = d3.piecewise(d3.interpolateRgb, VRU.PALETTE.div);
  VRU.groupByKey = Object.fromEntries(VRU.GROUPS.map(g => [g.key, g]));
  VRU.AGES = ["0-7", "8-16", "17-25", "26-39", "40-64", "65-74", "75+"];
  VRU.YEARS = d3.range(2011, 2022);
  VRU.BREAKS = [{ year: 2012, label: "VIC reporting break" }, { year: 2017, label: "NSW reporting break" }];
  VRU.RAW_ROWS = 117919; // rows in BITRE `raw` sheet (KNIME Statistics node)

  const groupOf = ru => (VRU.groupByKey[ru] ? ru : "Other");

  /* ---------- global state with simple pub/sub ---------- */
  const listeners = [];
  VRU.state = { filter: "all" };
  /** Merge new global filter values and notify subscribers. */
  VRU.setState = patch => { Object.assign(VRU.state, patch); listeners.forEach(fn => fn(VRU.state)); };
  /** Subscribe to global filter changes. */
  VRU.onState = fn => listeners.push(fn);
  /** List the road-user groups allowed by the current filter. */
  VRU.visibleGroups = () => VRU.GROUPS.filter(g =>
    VRU.state.filter === "all" ? true : VRU.state.filter === "vru" ? g.cat === "vru" : g.cat === "car");

  /* ---------- formatters ---------- */
  VRU.fmt = {
    int: d3.format(","),
    pct1: v => d3.format(".1f")(v) + "%",
    pct2: v => d3.format(".2f")(v) + "%",
    signed: v => (v > 0 ? "+" : v < 0 ? "−" : "") + d3.format(".1f")(Math.abs(v)) + "%",
    days: v => d3.format(".2f")(v) + " days",
    short: d3.format(".3~s")
  };

  /** Load the KNIME outputs (Q1-Q3), reshape them per road-user group and derive headline statistics. */
  VRU.load = async function () {
    const num = d => (d === "" || d == null ? null : +d);
    const [q1, q2, q3] = await Promise.all([
      d3.csv("data/q1_temporal_trends.csv", d => ({ year: +d["Calendar year"], ru: d["Road user"], cases: num(d["Sum(Count of cases)"]), beds: num(d["Sum(Bed days)"]), yoyKnime: num(d["YoY_Change_Pct"]), prevKnime: num(d["Sum(Count of cases)(-1)"]) })),
      d3.csv("data/q2_demographics.csv", d => ({ age: d["Age group"], sex: d["Sex"], ru: d["Road user"], cases: num(d["Sum(Count of cases)"]) })),
      d3.csv("data/q3_healthcare_burden.csv", d => ({ ru: d["Road user"], cases: num(d["Sum(Count of cases)"]), beds: num(d["Sum(Bed days)"]), died: num(d["Sum(Died_cases)"]), avgKnime: num(d["Average_Bed_Days"]), fatalKnime: num(d["Fatality_Rate_Pct"]) }))
    ]);
    VRU.raw = { q1, q2, q3 };

    /* ---- Q1: yearly series per display group, + index & YoY ---- */
    const byGY = d3.rollup(q1, v => ({ cases: d3.sum(v, d => d.cases), beds: d3.sum(v, d => d.beds) }), d => groupOf(d.ru), d => d.year);
    VRU.trends = VRU.GROUPS.map(g => {
      const m = byGY.get(g.key);
      const base = m.get(2011).cases;
      const values = VRU.YEARS.map((year, i) => {
        const cur = m.get(year), prev = i ? m.get(year - 1) : null;
        return { year, cases: cur.cases, beds: cur.beds, index: cur.cases / base * 100, yoy: prev ? (cur.cases / prev.cases - 1) * 100 : null };
      });
      return { ...g, values };
    });

    /* ---- Q2: tidy rows per display group ---- */
    VRU.demo = Array.from(d3.rollup(q2, v => d3.sum(v, d => d.cases), d => groupOf(d.ru), d => d.age, d => d.sex),
      ([group, ages]) => Array.from(ages, ([age, sexes]) => Array.from(sexes, ([sex, cases]) => ({ group, age, sex, cases })))).flat(2);

    /* ---- Q3: aggregated burden per display group ---- */
    VRU.burden = VRU.GROUPS.map(g => {
      const rows = q3.filter(d => groupOf(d.ru) === g.key);
      const cases = d3.sum(rows, d => d.cases), beds = d3.sum(rows, d => d.beds), died = d3.sum(rows, d => d.died);
      return { ...g, cases, beds, died, avg: beds / cases, fatal: died / cases * 100, members: rows.map(d => d.ru) };
    });

    computeStats();
    return VRU;
  };

  /** Calculate every statistic quoted on the page and format the text bound to [data-v] elements. */
  function computeStats() {
    const T = k => VRU.trends.find(t => t.key === k);
    const B = k => VRU.burden.find(b => b.key === k);
    const yr = (k, y) => T(k).values.find(v => v.year === y);
    const growth = k => (yr(k, 2021).cases / yr(k, 2011).cases - 1) * 100;
    const totalCases = d3.sum(VRU.raw.q3, d => d.cases);
    const vruCases = d3.sum(VRU.burden.filter(b => b.cat === "vru"), b => b.cases);
    const vru = y => d3.sum(VRU.trends.filter(t => t.cat === "vru"), t => t.values.find(v => v.year === y).cases);
    const all = y => d3.sum(VRU.trends, t => t.values.find(v => v.year === y).cases);

    const dem = VRU.demo;
    const sumW = f => d3.sum(dem.filter(f), d => d.cases);
    const pedTot = sumW(d => d.group === "Pedestrian");
    const motoTot = sumW(d => d.group === "Motorcyclist");
    const cycTot = sumW(d => d.group === "Pedal cyclist");
    const motoByAge = d3.rollups(dem.filter(d => d.group === "Motorcyclist"), v => d3.sum(v, d => d.cases), d => d.age);

    const f = VRU.fmt;
    const s = {
      totalCases, vruCases, vruShare: vruCases / totalCases * 100,
      totalBeds: d3.sum(VRU.raw.q3, d => d.beds),
      cycGrowth: growth("Pedal cyclist"), drvGrowth: growth("Car driver"), pedGrowth: growth("Pedestrian"),
      vruGrowth: (vru(2021) / vru(2011) - 1) * 100, vruShare2021: vru(2021) / all(2021) * 100,
      cyc2020: yr("Pedal cyclist", 2020).yoy, drv2020: yr("Car driver", 2020).yoy,
      pedAvg: B("Pedestrian").avg, drvAvg: B("Car driver").avg,
      pedFatal: B("Pedestrian").fatal, drvFatal: B("Car driver").fatal,
      motoBeds: B("Motorcyclist").beds, drvBeds: B("Car driver").beds,
      ped65: sumW(d => d.group === "Pedestrian" && (d.age === "65-74" || d.age === "75+")) / pedTot * 100,
      ped75: sumW(d => d.group === "Pedestrian" && d.age === "75+"),
      motoMale: sumW(d => d.group === "Motorcyclist" && d.sex === "Male") / motoTot * 100,
      motoPeak: d3.greatest(motoByAge, d => d[1])[0],
      cycChild: sumW(d => d.group === "Pedal cyclist" && (d.age === "0-7" || d.age === "8-16")) / cycTot * 100,
      intersex: sumW(d => d.sex !== "Female" && d.sex !== "Male")
    };
    VRU.stats = s;

    // text bindings consumed by [data-v] elements
    VRU.text = {
      totalCases: f.int(s.totalCases), totalBeds: f.int(s.totalBeds), vruCases: f.int(s.vruCases),
      cycGrowthTxt: f.signed(s.cycGrowth), drvGrowthTxt: f.signed(s.drvGrowth), vruGrowthTxt: f.signed(s.vruGrowth),
      pedGrowthAbs: f.pct1(Math.abs(s.pedGrowth)),
      cyc2011: f.int(VRU.trends[1].values[0].cases), cyc2021: f.int(VRU.trends[1].values[10].cases),
      pedAvgTxt: f.days(s.pedAvg), drvAvgTxt: f.days(s.drvAvg), stayRatio: d3.format(".1f")(s.pedAvg / s.drvAvg),
      pedFatalTxt: f.pct2(s.pedFatal), drvFatalTxt: f.pct2(s.drvFatal), fatalRatio: d3.format(".1f")(s.pedFatal / s.drvFatal),
      motoBedsTxt: d3.format(".0f")(s.motoBeds / 1000) + "k",
      ped65Share: f.pct1(s.ped65), ped75: f.int(s.ped75),
      motoMaleShare: f.pct1(s.motoMale), motoPeak: `aged ${s.motoPeak}`,
      cycChildShare: f.pct1(s.cycChild), intersex: f.int(s.intersex), rawRows: f.int(VRU.RAW_ROWS)
    };
    // nicer insight headline variants
    VRU.text.cyc2020 = "+" + d3.format(".1f")(s.cyc2020) + "%";
    VRU.text.drv2020 = "−" + d3.format(".1f")(Math.abs(s.drv2020)) + "%";
  }

  /* ---------- live validation checks (shown on About tab) ---------- */
  VRU.validate = function () {
    const { q1, q2, q3 } = VRU.raw;
    const t1 = d3.sum(q1, d => d.cases), t2 = d3.sum(q2, d => d.cases), t3 = d3.sum(q3, d => d.cases);
    const yoyBad = q1.filter(d => d.yoyKnime != null && Math.abs((d.cases / d.prevKnime - 1) * 100 - d.yoyKnime) > 1e-6).length;
    const avgBad = q3.filter(d => Math.abs(d.beds / d.cases - d.avgKnime) > 1e-9 || Math.abs(d.died / d.cases * 100 - d.fatalKnime) > 1e-9).length;
    const ruMismatch = q3.filter(r => d3.sum(q1.filter(d => d.ru === r.ru), d => d.cases) !== r.cases).length;
    const years = new Set(q1.map(d => d.year)).size;
    return [
      ["Case totals reconcile across Q1, Q2 and Q3", `${VRU.fmt.int(t1)} · ${VRU.fmt.int(t2)} · ${VRU.fmt.int(t3)}`, t1 === t2 && t2 === t3],
      ["Bed-day totals reconcile (Q1 vs Q3)", `${VRU.fmt.int(d3.sum(q1, d => d.beds))} · ${VRU.fmt.int(d3.sum(q3, d => d.beds))}`, d3.sum(q1, d => d.beds) === d3.sum(q3, d => d.beds)],
      ["Per-road-user totals match between Q1 and Q3", `${q3.length - ruMismatch}/${q3.length} road users`, ruMismatch === 0],
      ["KNIME YoY % re-computed in the browser", `${q1.filter(d => d.yoyKnime != null).length - yoyBad}/${q1.filter(d => d.yoyKnime != null).length} values match`, yoyBad === 0],
      ["KNIME average stay & fatality rate re-computed", `${q3.length - avgBad}/${q3.length} rows match`, avgBad === 0],
      ["Complete annual coverage", `${years} years (2011–2021)`, years === 11]
    ];
  };
})(window.VRU);
