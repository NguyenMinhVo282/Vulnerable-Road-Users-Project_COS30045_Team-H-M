
/* =========================================================
   data-extra.js — supplementary datasets (Q4–Q7) built by
   scripts/build_extra_datasets.py with the same cleaning
   rules as the KNIME workflow: mechanism, geography,
   seasonality and state breakdowns + derived statistics.
   ========================================================= */
(function (VRU) {
  const groupOf = ru => (VRU.groupByKey[ru] ? ru : "Other");
  VRU.MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  VRU.REMOTE = ["Major Cities", "Regional", "Remote"];
  VRU.CP = [
    { key: "car", label: "Car, pick-up or van", match: ["Car, pick-up truck or van"] },
    { key: "heavy", label: "Heavy vehicle or bus", match: ["Heavy transport vehicle or bus"] },
    { key: "fixed", label: "Fixed object", match: ["Fixed or stationary object"] },
    { key: "noncol", label: "Non-collision (fall / loss of control)", match: ["Non-collision transport accident"] },
    { key: "vru", label: "Another VRU, animal or train", match: ["2- or 3- wheeled motor vehicle", "Pedal cycle", "Pedestrian or animal", "Other non-motor vehicle", "Train"] },
    { key: "unspec", label: "Other / unspecified", match: ["Other and unspecified transport accidents"] }
  ];
  const cpOf = c => VRU.CP.find(p => p.match.includes(c)).key;
  VRU.STATES = [
    { key: "WA", name: "Western Australia", col: 0, row: 1 },
    { key: "NT", name: "Northern Territory", col: 1, row: 0 },
    { key: "SA", name: "South Australia", col: 1, row: 1 },
    { key: "Qld", name: "Queensland", col: 2, row: 0 },
    { key: "NSW", name: "New South Wales", col: 2, row: 1 },
    { key: "ACT", name: "Australian Capital Territory", col: 3, row: 1.55 },
    { key: "Vic", name: "Victoria", col: 1.6, row: 2 },
    { key: "Tas", name: "Tasmania", col: 1.9, row: 3.05 }
  ];
  const stateGroup = ru => ru === "Pedestrian" || ru === "Pedal cyclist" || ru === "Motorcyclist" ? ru
    : ru.startsWith("Car driver") ? "Car occupants" : "Other";

  /** Load the supplementary files (Q4-Q7, Q9, map boundaries) and aggregate them for the charts. */
  VRU.loadExtra = async function () {
    const [q4, q5, q6, q7, q9, geo] = await Promise.all([
      d3.csv("data/q4_counterparty.csv", d3.autoType),
      d3.csv("data/q5_remoteness.csv", d3.autoType),
      d3.csv("data/q6_month.csv", d3.autoType),
      d3.csv("data/q7_state.csv", d3.autoType),
      d3.csv("data/q9_state_population.csv", d3.autoType),
      d3.json("data/geo/aus_states.geojson")
    ]);
    Object.assign(VRU.raw, { q4, q5, q6, q7, q9 });
    VRU.geo = geo;
    const pop = (s, y) => (q9.find(d => d.state === s && d.year === y) || {}).erp_june;

    // mechanism: group -> counterparty
    VRU.mech = Array.from(d3.rollup(q4, v => ({ cases: d3.sum(v, d => d.cases), beds: d3.sum(v, d => d.bed_days), died: d3.sum(v, d => d.died) }),
      d => groupOf(d["Road user"]), d => cpOf(d.Counterparty)), ([g, m]) => Array.from(m, ([cp, v]) => ({ group: g, cp, ...v }))).flat();

    // remoteness: group x area (Missing excluded from the chart, disclosed in note)
    VRU.remote = Array.from(d3.rollup(q5, v => ({ cases: d3.sum(v, d => d.cases), beds: d3.sum(v, d => d.bed_days), died: d3.sum(v, d => d.died) }),
      d => groupOf(d["Road user"]), d => d["ABS remoteness area"]), ([g, m]) => Array.from(m, ([area, v]) => ({ group: g, area, ...v, avg: v.beds / v.cases, fatal: v.died / v.cases * 100 }))).flat();
    VRU.remoteMissing = d3.sum(q5.filter(d => d["ABS remoteness area"] === "Missing"), d => d.cases);

    // seasonality: group x month, plus index vs the group's monthly average
    const season = d3.rollup(q6, v => d3.sum(v, d => d.cases), d => groupOf(d["Road user"]), d => d.Month);
    VRU.season = VRU.GROUPS.map(g => {
      const m = season.get(g.key), mean = d3.mean(VRU.MONTHS, k => m.get(k));
      return { ...g, values: VRU.MONTHS.map((k, i) => ({ month: k, i, cases: m.get(k), index: m.get(k) / mean * 100 })) };
    });

    // states: state x year x group
    VRU.stateRows = q7.map(d => ({ state: d.state, year: d.year, group: stateGroup(d.road_user), cases: d.cases, beds: d.bed_days }));
    VRU.stateStats = VRU.STATES.map(s => {
      const rows = VRU.stateRows.filter(r => r.state === s.key);
      const tot = d3.sum(rows, r => r.cases);
      const by = g => d3.sum(rows.filter(r => r.group === g), r => r.cases);
      const yr = (g, y) => d3.sum(rows.filter(r => (g === "VRU" ? ["Pedestrian", "Pedal cyclist", "Motorcyclist"].includes(r.group) : r.group === g) && r.year === y), r => r.cases);
      return {
        ...s, total: tot,
        vruShare: (by("Pedestrian") + by("Pedal cyclist") + by("Motorcyclist")) / tot * 100,
        cycShare: by("Pedal cyclist") / tot * 100,
        vruGrowth: (yr("VRU", 2021) / yr("VRU", 2011) - 1) * 100,
        avg: d3.sum(rows, r => r.beds) / tot,
        // annual VRU admissions per 100,000 residents, averaged over 2011–2021 (sum of cases ÷ sum of June ERP)
        vruRate: d3.sum(rows.filter(r => ["Pedestrian", "Pedal cyclist", "Motorcyclist"].includes(r.group)), r => r.cases) / d3.sum(VRU.YEARS, y => pop(s.key, y)) * 1e5,
        allRate: tot / d3.sum(VRU.YEARS, y => pop(s.key, y)) * 1e5,
        pop2021: pop(s.key, 2021)
      };
    });
    VRU.popGrowth = (pop("AUS", 2021) / pop("AUS", 2011) - 1) * 100;

    extraStats();
  };

  /** Derive statistics for mechanism, season, remoteness, state and population views. */
  function extraStats() {
    const f = VRU.fmt, s = VRU.stats;
    const mech = (g, cp) => d3.sum(VRU.mech.filter(d => d.group === g && (!cp || d.cp === cp)), d => d.cases);
    s.pedCar = mech("Pedestrian", "car") / mech("Pedestrian") * 100;
    s.cycNonCol = mech("Pedal cyclist", "noncol") / mech("Pedal cyclist") * 100;
    s.motoNonCol = mech("Motorcyclist", "noncol") / mech("Motorcyclist") * 100;
    s.cycCarShare = mech("Pedal cyclist", "car") / mech("Pedal cyclist") * 100;

    const cyc = VRU.season.find(d => d.key === "Pedal cyclist").values;
    const pk = d3.greatest(cyc, d => d.cases), lo = d3.least(cyc, d => d.cases);
    Object.assign(s, { cycPeakMonth: pk.month, cycLowMonth: lo.month, cycSeason: (pk.cases / lo.cases - 1) * 100 });

    const R = (g, a) => VRU.remote.find(d => d.group === g && d.area === a);
    s.drvCityAvg = R("Car driver", "Major Cities").avg; s.drvRegAvg = R("Car driver", "Regional").avg;
    s.drvCityFatal = R("Car driver", "Major Cities").fatal; s.drvRegFatal = R("Car driver", "Regional").fatal;

    s.minutesPer = 11 * 365.25 * 24 * 60 / s.totalCases;
    s.popGrowth = VRU.popGrowth;
    s.rateHigh = d3.greatest(VRU.stateStats, d => d.vruRate); s.rateLow = d3.least(VRU.stateStats, d => d.vruRate);
    s.rateRatio = s.rateHigh.vruRate / s.rateLow.vruRate;
    VRU.text.popGrowthTxt = "+" + d3.format(".1f")(s.popGrowth) + "%";
    const topVru = d3.greatest(VRU.stateStats, d => d.vruShare), lowVru = d3.least(VRU.stateStats, d => d.vruShare);
    Object.assign(s, { topVruState: topVru, lowVruState: lowVru });

    const B = k => VRU.burden.find(b => b.key === k), tot = k => d3.sum(VRU.burden, b => b[k]);
    s.pedCaseShare = B("Pedestrian").cases / tot("cases") * 100;
    s.pedBedShare = B("Pedestrian").beds / tot("beds") * 100;
    s.pedDeathShare = B("Pedestrian").died / tot("died") * 100;
    s.totalDied = tot("died");
    VRU.text.pedCaseShare = f.pct1(s.pedCaseShare);
    VRU.text.pedBedShare = f.pct1(s.pedBedShare);
    VRU.text.pedDeathShare = f.pct1(s.pedDeathShare);
    VRU.text.totalDied = f.int(s.totalDied);

    // VRU per 100 admissions (for the waffle)
    s.waffle = VRU.GROUPS.map(g => ({ ...g, n: VRU.burden.find(b => b.key === g.key).cases / s.totalCases * 100 }));

    Object.assign(VRU.text, {
      pedCar: f.pct1(s.pedCar), cycNonCol: f.pct1(s.cycNonCol), motoNonCol: f.pct1(s.motoNonCol), cycCarShare: f.pct1(s.cycCarShare),
      cycPeakMonth: s.cycPeakMonth, cycLowMonth: s.cycLowMonth, cycSeason: "+" + d3.format(".0f")(s.cycSeason) + "%",
      drvRegLonger: "+" + d3.format(".0f")((s.drvRegAvg / s.drvCityAvg - 1) * 100) + "%",
      drvCityAvg: f.days(s.drvCityAvg), drvRegAvg: f.days(s.drvRegAvg),
      drvFatalRatio: d3.format(".1f")(s.drvRegFatal / s.drvCityFatal) + "×",
      minutesPer: d3.format(".0f")(s.minutesPer),
      topVruState: s.topVruState.name, topVruShare: f.pct1(s.topVruState.vruShare),
      lowVruState: s.lowVruState.name, lowVruShare: f.pct1(s.lowVruState.vruShare),
      remoteMissing: f.int(VRU.remoteMissing), stateCases: f.int(d3.sum(VRU.stateRows, d => d.cases))
    });
  }

  // extend live validation with the supplementary datasets
  const baseValidate = VRU.validate;
  /** Return [check, result, passed] rows that reconcile totals across the data files. */
  VRU.validate = function () {
    const rows = baseValidate();
    const t = VRU.stats.totalCases;
    ["q4", "q5", "q6"].forEach((k, i) => {
      const s = d3.sum(VRU.raw[k], d => d.cases);
      rows.push([`Supplementary ${["mechanism (Q4)", "remoteness (Q5)", "month (Q6)"][i]} total equals Q3`, VRU.fmt.int(s), s === t]);
    });
    if (VRU.raw.q8) { const s8 = d3.sum(VRU.raw.q8, d => d.cases); rows.push(["Age-severity (Q8) total equals Q3", VRU.fmt.int(s8), s8 === t]); }
    const months = new Set(VRU.raw.q6.map(d => d.Month)).size, states = new Set(VRU.raw.q7.map(d => d.state)).size;
    rows.push(["Population (ABS ERP) covers every state and year", `${VRU.raw.q9.length} state-years`, VRU.raw.q9.length === 9 * 11]);
    rows.push(["Full month and state coverage", `${months} months · ${states} states & territories`, months === 12 && states === 8]);
    return rows;
  };
})(window.VRU);
