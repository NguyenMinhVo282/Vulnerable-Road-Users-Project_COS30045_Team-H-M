/* =========================================================
   references.js — Harvard (Australian) reference list, in-text
   citation helper, and the "Real-world context" article drawer.
   Every source below was checked online on 1 December 2026.
   ========================================================= */
(function (VRU) {
  const VIEWED = "viewed 1 December 2026";
  VRU.REFS = {
    abc2020: { cite: "ABC News 2020", text: `ABC News 2020, 'Australia is facing a "once-in-a-lifetime opportunity" as cycling booms, advocates say', <i>ABC News</i>, ${VIEWED}`, url: "https://www.abc.net.au/news/12247870" },
    abs2021asgs: { cite: "ABS 2021", text: `Australian Bureau of Statistics (ABS) 2021, <i>Australian Statistical Geography Standard (ASGS) Edition 3: digital boundary files, July 2021 – June 2026</i>, ABS, Canberra, ${VIEWED}`, url: "https://www.abs.gov.au/statistics/standards/australian-statistical-geography-standard-asgs-edition-3/jul2021-jun2026/access-and-downloads/digital-boundary-files" },
    abserp: { cite: "ABS 2026", text: `Australian Bureau of Statistics (ABS) 2026, <i>Quarterly population estimates (ERP), by state/territory, sex and age (ERP_Q)</i>, ABS Data API, ${VIEWED}`, url: "https://data.api.abs.gov.au/rest/data/ABS,ERP_Q,1.0.0/all" },
    beck2019: { cite: "Beck et al. 2019", text: `Beck, B, Stevenson, MR, Cameron, P, Oxley, J, Newstead, S, Olivier, J, Boufous, S & Gabbe, BJ 2019, 'Crash characteristics of on-road single-bicycle crashes: an under-recognised problem', <i>Injury Prevention</i>, vol. 25, no. 5, pp. 448–452`, url: "https://doi.org/10.1136/injuryprev-2018-043014" },
    bicyclenet2020: { cite: "Bicycle Network 2020", text: `Bicycle Network 2020, 'Buy a bike now or yule miss out', <i>Bicycle Network</i>, 19 November, ${VIEWED}`, url: "https://bicyclenetwork.com.au/newsroom/2020/11/19/buy-a-bike-now-or-yule-miss-out/" },
    bicyclenet2023: { cite: "Bicycle Network 2023", text: `Bicycle Network 2023, 'Melbourne leads the way on liveable streets in Australia', <i>Bicycle Network</i>, 23 November, ${VIEWED}`, url: "https://bicyclenetwork.com.au/newsroom/2023/11/23/melbourne-leads-the-way-on-liveable-streets-in-australia/" },
    bitre2022: { cite: "BITRE 2022", text: `Bureau of Infrastructure and Transport Research Economics (BITRE) 2022, <i>Social cost of road crashes</i>, BITRE, Canberra, ${VIEWED}`, url: "https://www.bitre.gov.au/resource/road-safety/social-cost-road-crashes-0" },
    bitre2023: { cite: "BITRE 2023", text: `Bureau of Infrastructure and Transport Research Economics (BITRE) 2023, <i>National hospitalised injuries 2011 to 2021</i> and <i>State and territory hospitalised injuries from road crashes</i> [data sets], September 2023 release, BITRE, Canberra, ${VIEWED}`, url: "https://www.bitre.gov.au/resource/road-safety/hospitalised-injury" },
    boufous2013: { cite: "Boufous et al. 2013", text: `Boufous, S, de Rome, L, Senserrick, T & Ivers, R 2013, 'Single- versus multi-vehicle bicycle road crashes in Victoria, Australia', <i>Injury Prevention</i>, vol. 19, no. 6, pp. 358–362`, url: "https://researchnow.flinders.edu.au/en/publications/single-versus-multi-vehicle-bicycle-road-crashes-in-victoria-aust/" },
    canberratimes2020: { cite: "Canberra Times 2020", text: `<i>The Canberra Times</i> 2020, '"Incredibly consistent" record-breaking demand for bikes post lockdown', ${VIEWED}`, url: "https://www.canberratimes.com.au/story/7277447/incredibly-consistent-record-breaking-demand-for-bikes-post-lockdown/" },
    cmarc2021: { cite: "C-MARC 2021", text: `Curtin-Monash Accident Research Centre (C-MARC) 2021, <i>Safer road crossings for pedestrians, older pedestrians and pedestrians with disabilities</i>, report for the Road Safety Commission, Government of Western Australia, Perth, ${VIEWED}`, url: "https://wa.gov.au/system/files/2021-08/SaferRoadCrossingsPedestriansOlderPedestriansDisabilities_1.PDF" },
    dinh2016: { cite: "Dinh et al. 2016", text: `Dinh, MM, Curtis, K, Mitchell, R, Bein, KJ, Balogh, ZJ, Seppelt, I, Deans, C, Ivers, R, Berendsen Russell, S & Rigby, O 2016, 'Major trauma mortality in rural and metropolitan NSW, 2009–2014: a retrospective analysis of trauma registry data', <i>Medical Journal of Australia</i>, vol. 205, no. 9, pp. 403–407`, url: "https://www.mja.com.au/journal/2016/205/9/major-trauma-mortality-rural-and-metropolitan-nsw-2009-2014-retrospective" },
    haddon1980: { cite: "Haddon 1980", text: `Haddon, W 1980, 'Advances in the epidemiology of injuries as a basis for public policy', <i>Public Health Reports</i>, vol. 95, no. 5, pp. 411–421` },
    insideretail2020: { cite: "Inside Retail 2020", text: `<i>Inside Retail</i> 2020, 'Bike sales in ANZ skyrocket during COVID-19 lockdown', 24 June, ${VIEWED}`, url: "https://insideretail.co.nz/2020/06/24/bike-sales-in-anz-skyrocket-during-covid-19-lockdown/" },
    jacobsen2003: { cite: "Jacobsen 2003", text: `Jacobsen, PL 2003, 'Safety in numbers: more walkers and bicyclists, safer walking and bicycling', <i>Injury Prevention</i>, vol. 9, no. 3, pp. 205–209` },
    machado2009: { cite: "Machado, Oliveira & Fernandes 2009", text: `Machado, GM, Oliveira, MM & Fernandes, LAF 2009, 'A physiologically-based model for simulation of color vision deficiency', <i>IEEE Transactions on Visualization and Computer Graphics</i>, vol. 15, no. 6, pp. 1291–1298` },
    munzner2014: { cite: "Munzner 2014", text: `Munzner, T 2014, <i>Visualization analysis and design</i>, CRC Press, Boca Raton` },
    neurath1936: { cite: "Neurath 1936", text: `Neurath, O 1936, <i>International picture language: the first rules of Isotype</i>, Kegan Paul, London` },
    nrss2021: { cite: "Infrastructure and Transport Ministers 2021", text: `Infrastructure and Transport Ministers 2021, <i>National Road Safety Strategy 2021–30</i>, Commonwealth of Australia, Canberra, ${VIEWED}`, url: "https://www.roadsafety.gov.au/nrss" },
    ntro2020: { cite: "NTRO 2020", text: `National Transport Research Organisation (NTRO) 2020, 'Report reveals facts about COVID-19 lockdown road crashes', <i>NTRO News and Insights</i>, 11 November, ${VIEWED}`, url: "https://www.ntro.org.au/news-and-insights/report-reveals-facts-about-covid-19-lockdown-road-crashes" },
    rosen2009: { cite: "Rosén & Sander 2009", text: `Rosén, E & Sander, U 2009, 'Pedestrian fatality risk as a function of car impact speed', <i>Accident Analysis &amp; Prevention</i>, vol. 41, no. 3, pp. 536–542` },
    shneiderman1996: { cite: "Shneiderman 1996", text: `Shneiderman, B 1996, 'The eyes have it: a task by data type taxonomy for information visualizations', in <i>Proceedings of the 1996 IEEE Symposium on Visual Languages</i>, IEEE, Boulder, pp. 336–343` },
    tufte2001: { cite: "Tufte 2001", text: `Tufte, ER 2001, <i>The visual display of quantitative information</i>, 2nd edn, Graphics Press, Cheshire` },
    who2023: { cite: "WHO 2023", text: `World Health Organization (WHO) 2023, <i>Global status report on road safety 2023</i>, WHO, Geneva, ${VIEWED}`, url: "https://www.who.int/publications/i/item/9789240086517" },
    wilson1927: { cite: "Wilson 1927", text: `Wilson, EB 1927, 'Probable inference, the law of succession, and statistical inference', <i>Journal of the American Statistical Association</i>, vol. 22, no. 158, pp. 209–212` },
    yarra2024: { cite: "Yarra City Council 2024", text: `Yarra City Council 2024, '30km/h speed limit trial', <i>Your Say Yarra</i>, ${VIEWED}`, url: "https://yoursayyarra.com.au/30km" }
  };

  /* In-text citation: VRU.cite("rosen2009", "p. 540") → (Rosén & Sander 2009, p. 540) linked to the list */
  VRU.cite = (keys, loc) => {
    const ks = [].concat(keys);
    const inner = ks.map((k, i) => `<a class="cite" href="#ref-${k}" data-ref="${k}">${VRU.REFS[k].cite}${loc && i === ks.length - 1 ? ", " + loc : ""}</a>`).join("; ");
    return `<span class="cite-wrap">(${inner})</span>`;
  };
  VRU.harvard = k => { const r = VRU.REFS[k]; return `${r.text}${r.url ? `, &lt;<a href="${r.url}" target="_blank" rel="noopener">${r.url}</a>&gt;` : ""}.`; };

  /* Real-world context: articles that match each insight precisely */
  VRU.CONTEXT = {
    lockdown2020: { title: "2020 lockdowns: fewer cars, more bikes", lead: "The 2020 divergence in Chapter 1 (cyclists up, car drivers down) lines up with what happened on Australian roads during the COVID-19 lockdowns: traffic volumes fell sharply while bicycle sales and riding surged.",
      items: [
        ["ntro2020", "Traffic fell by up to 30% during the national lockdown, but fatal crashes fell only about 10% and cyclist deaths rose."],
        ["abc2020", "Advocates described cycling as booming during lockdown and urged governments to lock in new bike lanes."],
        ["insideretail2020", "Retailers in Australia and New Zealand reported bike sales skyrocketing during the lockdown months."],
        ["canberratimes2020", "Shops reported record-breaking demand for bikes after lockdown, with stock shortages."]] },
    cyclingGrowth: { title: "More people on bikes", lead: "Cyclist admissions rose 51% between 2011 and 2021. The evidence on exposure suggests much of this is more riding, not riskier riding, which is why per-kilometre data matters.",
      items: [
        ["bicyclenet2020", "Bike stock sold out ahead of Christmas 2020 as demand stayed far above normal."],
        ["abc2020", "The cycling boom was framed as an opportunity to build permanent infrastructure."],
        ["jacobsen2003", "Classic study: as more people walk and cycle, the risk per person tends to fall (safety in numbers)."]] },
    olderPeds: { title: "Older pedestrians and crossing design", lead: "Pedestrians aged 65+ account for almost a quarter of pedestrian admissions and stay in hospital the longest. Crossing design is one reason.",
      items: [
        ["cmarc2021", "Western Australian review of treatments for older pedestrians and pedestrians with disabilities: refuges, signal timing, countdown timers and speed reduction."]] },
    singleBike: { title: "Cyclists hurt with no other vehicle involved", lead: "The Sankey shows that 44% of cyclist admissions were non-collision crashes. Australian in-depth studies point to road surfaces, potholes and tram tracks.",
      items: [
        ["beck2019", "In a Victorian in-depth study, single-bicycle crashes were 48% of on-road crashes, often involving potholes, objects and tram tracks."],
        ["boufous2013", "Single-vehicle bicycle crashes caused hospitalised injuries as serious as multi-vehicle crashes, and over half of hospitalised on-road cyclists were in single-vehicle crashes."]] },
    speed30: { title: "Lower urban speed limits", lead: "Pedestrians have the most severe injuries of any road user because they absorb the crash energy directly. Lower speeds in busy pedestrian streets are the Safe System response.",
      items: [
        ["rosen2009", "Pedestrian fatality risk rises steeply with car impact speed."],
        ["yarra2024", "Melbourne's City of Yarra has trialled 30 km/h local streets since 2018 and expanded the trial area."],
        ["bicyclenet2023", "Coverage of Melbourne councils leading Australia on lower-speed, liveable streets."],
        ["nrss2021", "The national strategy adopts the Safe System approach: keep crash forces within what the human body can survive."]] },
    regional: { title: "Rural and regional trauma", lead: "Car drivers injured in regional areas stay longer and die more often in hospital than city drivers. Distance to definitive trauma care is part of the story.",
      items: [
        ["dinh2016", "In NSW, rural and regional major-trauma mortality fell after the 2009 trauma plan set up transfer networks to metropolitan trauma centres."]] },
    cost: { title: "What hospital beds cost the community", lead: "Road crashes fill about 493 hospital beds every day. Each hospitalised injury carries a large social cost beyond the hospital stay.",
      items: [
        ["bitre2022", "BITRE estimates the total social cost of road crashes in Australia in the tens of billions of dollars a year, with hospitalised injuries a major component."]] }
  };

  /* drawer UI */
  VRU.initContextDrawer = function () {
    const dr = document.createElement("aside");
    dr.className = "ctx-drawer"; dr.id = "ctx-drawer"; dr.setAttribute("role", "dialog"); dr.setAttribute("aria-modal", "true"); dr.setAttribute("aria-labelledby", "ctx-title"); dr.hidden = true;
    dr.innerHTML = `<div class="ctx-head"><p class="ctx-kicker">${VRU.icon("news")} Real-world context</p><button class="icon-btn ctx-close" aria-label="Close">${VRU.icon("x")}</button></div><h3 id="ctx-title"></h3><p class="ctx-lead"></p><ol class="ctx-list"></ol>`;
    const scrim = document.createElement("div"); scrim.className = "ctx-scrim"; scrim.hidden = true;
    document.body.append(scrim, dr);
    let lastFocus = null;
    const close = () => { dr.classList.remove("open"); scrim.classList.remove("open"); setTimeout(() => { dr.hidden = true; scrim.hidden = true; }, 300); if (lastFocus) lastFocus.focus(); };
    const open = key => {
      const c = VRU.CONTEXT[key]; if (!c) return;
      lastFocus = document.activeElement;
      dr.querySelector("#ctx-title").textContent = c.title;
      dr.querySelector(".ctx-lead").textContent = c.lead;
      dr.querySelector(".ctx-list").innerHTML = c.items.map(([k, why]) => {
        const r = VRU.REFS[k];
        return `<li><p class="ctx-src">${r.cite}</p><p class="ctx-why">${why}</p>${r.url ? `<a class="ctx-link" href="${r.url}" target="_blank" rel="noopener">Open source ${VRU.icon("external-link")}</a>` : ""}<p class="ctx-ref">${VRU.harvard(k)}</p></li>`;
      }).join("");
      dr.hidden = false; scrim.hidden = false;
      requestAnimationFrame(() => { dr.classList.add("open"); scrim.classList.add("open"); dr.querySelector(".ctx-close").focus(); });
    };
    VRU.openContext = open;
    dr.querySelector(".ctx-close").addEventListener("click", close);
    scrim.addEventListener("click", close);
    dr.addEventListener("keydown", e => {
      if (e.key === "Escape") close();
      if (e.key === "Tab") { const f = dr.querySelectorAll("button, a"); const a = f[0], b = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); } else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); } }
    });
    document.addEventListener("click", e => {
      const b = e.target instanceof Element && e.target.closest("[data-ctx]");
      if (b) { e.preventDefault(); open(b.dataset.ctx); }
    });
    // citation tooltips
    document.addEventListener("mouseover", e => {
      const a = e.target instanceof Element && e.target.closest(".cite");
      if (a) VRU.tooltip.show(`<div style="max-width:280px">${VRU.REFS[a.dataset.ref].text}.</div>`, e);
    });
    document.addEventListener("mouseout", e => { if (e.target instanceof Element && e.target.closest(".cite")) VRU.tooltip.hide(); });
    document.addEventListener("click", e => {
      const a = e.target instanceof Element && e.target.closest(".cite");
      if (!a) return;
      e.preventDefault();
      location.hash = "about";
      setTimeout(() => { const t = document.getElementById("ref-" + a.dataset.ref); if (t) { t.scrollIntoView({ block: "center" }); t.classList.add("flash"); setTimeout(() => t.classList.remove("flash"), 1600); } }, 1100);
    });
  };

  VRU.ctxButton = key => `<button type="button" class="ctx-btn" data-ctx="${key}">${VRU.icon("news")}<span>Real-world context</span></button>`;

  VRU.renderReferences = function (el) {
    const keys = Object.keys(VRU.REFS).sort((a, b) => VRU.REFS[a].text.replace(/<[^>]+>/g, "").localeCompare(VRU.REFS[b].text.replace(/<[^>]+>/g, "")));
    el.innerHTML = keys.map(k => `<li id="ref-${k}">${VRU.harvard(k)}</li>`).join("");
  };
})(window.VRU);
