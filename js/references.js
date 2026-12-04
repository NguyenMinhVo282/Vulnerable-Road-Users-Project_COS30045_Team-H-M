
/* =========================================================
   references.js — Harvard (Australian) reference list, in-text
   citation helper, and the "Real-world context" article drawer.
   Every source below was checked online on 1 December 2026.
   ========================================================= */
(function (VRU) {
  const VIEWED = "viewed 1 December 2026";
  VRU.REFS = {
    abc2020: { cite: "ABC News 2020a", kind: "news", text: `ABC News 2020a, 'Australia is facing a "once-in-a-lifetime opportunity" as cycling booms, advocates say', <i>ABC News</i>, ${VIEWED}`, url: "https://www.abc.net.au/news/12247870" },
    aap2025: { cite: "AAP 2025", kind: "news", text: `Australian Associated Press (AAP) 2025, 'Call to slow city traffic amid rising pedestrian deaths', <i>AAP News</i>, 20 August, ${VIEWED}`, url: "https://aapnews.aap.com.au/news/call-to-slow-city-traffic-amid-rising-pedestrian-deaths" },
    bicyclenet2020a: { cite: "Bicycle Network 2020a", kind: "news", text: `Bicycle Network 2020a, 'Sydney plans to keep pedalling', <i>Bicycle Network</i>, 10 July, ${VIEWED}`, url: "https://bicyclenetwork.com.au/newsroom/2020/07/10/sydney-plans-to-keep-pedalling/" },
    caradvice2023: { cite: "CarAdvice 2023", kind: "news", text: `<i>CarAdvice</i> 2023, 'Regional roads accounted for two-thirds of Australia's 2022 road toll', 1 March, ${VIEWED}`, url: "https://www.caradvice.com.au/news/australian-road-toll-2022-regional-roads/" },
    monashlens2025: { cite: "Monash Lens 2025", kind: "news", text: `Monash University 2025, 'E-micromobility is booming, but so are injuries', <i>Monash Lens</i>, 19 February, ${VIEWED}`, url: "https://lens.monash.edu/@politics-society/2025/02/19/1387291/e-micromobility-is-booming-but-so-are-injuries" },
    newdaily2018: { cite: "The New Daily 2018", kind: "news", text: `<i>The New Daily</i> 2018, 'What's behind the spike in pedestrian deaths?', 25 May, ${VIEWED}`, url: "https://thenewdaily.com.au/news/national/2018/05/25/pedestrian-deaths-spike-debate/" },
    newdaily2020: { cite: "The New Daily 2020", kind: "news", text: `<i>The New Daily</i> 2020, 'Use it or lose it: cyclists urged to make new infrastructure irreplaceable', 20 May, ${VIEWED}`, url: "https://thenewdaily.com.au/news/coronavirus/2020/05/20/use-it-or-lose-it-cyclists-urged-to-make-the-most-of-post-coronavirus-infrastructure/" },
    nsw2024: { cite: "NSW Government 2024", kind: "news", text: `NSW Government 2024, 'Young male motorcyclists over-represented in road deaths', media release, 21 October, ${VIEWED}`, url: "https://www.nsw.gov.au/media-releases/young-male-motorcyclists-over-represented-road-deaths" },
    unsw2025: { cite: "UNSW 2025", kind: "news", text: `University of New South Wales (UNSW) 2025, 'E-bike popularity is booming. But are they as safe as regular bikes?', <i>UNSW Newsroom</i>, January, ${VIEWED}`, url: "https://www.unsw.edu.au/newsroom/news/2025/01/e-bike-popularity-is-booming-but-are-they-as-safe-as-regular-bikes" },
    bicyclenet2023b: { cite: "Bicycle Network 2023b", kind: "news", text: `Bicycle Network 2023b, 'Bike crash report shows the importance of protected routes', <i>Bicycle Network</i>, 5 September, ${VIEWED}`, url: "https://bicyclenetwork.com.au/newsroom/2023/09/05/bike-crash-report-reveals-need-for-better-protected-routes/" },
    flinders2025: { cite: "Flinders University 2025", kind: "news", text: `Flinders University 2025, 'Road crash injuries are on the rise in Australia – how can we stop them?', <i>Flinders University News</i>, 19 June, ${VIEWED}`, url: "https://news.flinders.edu.au/blog/2025/06/20/road-crash-injuries-are-on-the-rise-in-australia-how-can-we-stop-them/" },
    abc2018: { cite: "ABC News 2018", kind: "news", text: `ABC News 2018, '"Poor drivers, bad road design": what's behind the spike in pedestrian deaths?', <i>ABC News</i>, 25 May, ${VIEWED}`, url: "https://www.abc.net.au/news/2018-05-25/pedestrian-death-rise-as-debate-over-motorists-smartphones-rages/9794560" },
    abc2020b: { cite: "ABC News 2020b", kind: "news", text: `ABC News 2020b, 'On your bike — if you can find one: nationwide bicycle shortage prompts Christmas warning', <i>ABC News</i>, 25 September, ${VIEWED}`, url: "https://www.abc.net.au/news/2020-09-25/bike-shops-cant-keep-up-with-demand/12689360" },
    abc2024: { cite: "ABC News 2024", kind: "news", text: `ABC News 2024, 'Speed review among recommendations to make Victorian roads safer for pedestrians, cyclists', <i>ABC News</i>, 2 May, ${VIEWED}`, url: "https://www.abc.net.au/news/2024-05-02/road-safety-victoria-pedestrians-cyclists-parliamentary-inquiry/103796264" },
    abc2025: { cite: "ABC News 2025", kind: "news", text: `ABC News 2025, 'Two motorcyclists killed in separate crashes on Gold Coast', <i>ABC News</i>, 7 October, ${VIEWED}`, url: "https://www.abc.net.au/news/2025-10-07/motorcyclists-killed-in-separate-crashes-on-gold-coast/105860542" },
    abc2026a: { cite: "ABC News 2026a", kind: "news", text: `ABC News 2026a, 'Motorcyclist dies after hitting pothole on Western Highway in Victoria', <i>ABC News</i>, 13 September, ${VIEWED}`, url: "https://www.abc.net.au/news/2026-09-13/motocyclist-dies-after-hitting-pothole-on-western-highway/107148416" },
    abc2026b: { cite: "ABC News 2026b", kind: "news", text: `ABC News 2026b, 'Victoria's pothole problem and where roads are the worst revealed in data dive', <i>ABC News</i>, 17 September, ${VIEWED}`, url: "https://www.abc.net.au/news/2026-09-17/vago-report-data-dive-reveals-victoria-pothole-problem/107154372" },
    abs2021asgs: { cite: "ABS 2021", text: `Australian Bureau of Statistics (ABS) 2021, <i>Australian Statistical Geography Standard (ASGS) Edition 3: digital boundary files, July 2021 – June 2026</i>, ABS, Canberra, ${VIEWED}`, url: "https://www.abs.gov.au/statistics/standards/australian-statistical-geography-standard-asgs-edition-3/jul2021-jun2026/access-and-downloads/digital-boundary-files" },
    abserp: { cite: "ABS 2026", text: `Australian Bureau of Statistics (ABS) 2026, <i>Quarterly population estimates (ERP), by state/territory, sex and age (ERP_Q)</i>, ABS Data API, ${VIEWED}`, url: "https://data.api.abs.gov.au/rest/data/ABS,ERP_Q,1.0.0/all" },
    beck2019: { cite: "Beck et al. 2019", kind: "research", text: `Beck, B, Stevenson, MR, Cameron, P, Oxley, J, Newstead, S, Olivier, J, Boufous, S & Gabbe, BJ 2019, 'Crash characteristics of on-road single-bicycle crashes: an under-recognised problem', <i>Injury Prevention</i>, vol. 25, no. 5, pp. 448–452`, url: "https://doi.org/10.1136/injuryprev-2018-043014" },
    bicyclenet2020: { cite: "Bicycle Network 2020b", kind: "news", text: `Bicycle Network 2020b, 'Buy a bike now or yule miss out', <i>Bicycle Network</i>, 19 November, ${VIEWED}`, url: "https://bicyclenetwork.com.au/newsroom/2020/11/19/buy-a-bike-now-or-yule-miss-out/" },
    bicyclenet2023: { cite: "Bicycle Network 2023a", kind: "news", text: `Bicycle Network 2023a, 'Melbourne leads the way on liveable streets in Australia', <i>Bicycle Network</i>, 23 November, ${VIEWED}`, url: "https://bicyclenetwork.com.au/newsroom/2023/11/23/melbourne-leads-the-way-on-liveable-streets-in-australia/" },
    bitre2022: { cite: "BITRE 2022", kind: "report", text: `Bureau of Infrastructure and Transport Research Economics (BITRE) 2022, <i>Social cost of road crashes</i>, BITRE, Canberra, ${VIEWED}`, url: "https://www.bitre.gov.au/resource/road-safety/social-cost-road-crashes-0" },
    bitre2023: { cite: "BITRE 2023", text: `Bureau of Infrastructure and Transport Research Economics (BITRE) 2023, <i>National hospitalised injuries 2011 to 2021</i> and <i>State and territory hospitalised injuries from road crashes</i> [data sets], September 2023 release, BITRE, Canberra, ${VIEWED}`, url: "https://www.bitre.gov.au/resource/road-safety/hospitalised-injury" },
    boufous2013: { cite: "Boufous et al. 2013", kind: "research", text: `Boufous, S, de Rome, L, Senserrick, T & Ivers, R 2013, 'Single- versus multi-vehicle bicycle road crashes in Victoria, Australia', <i>Injury Prevention</i>, vol. 19, no. 6, pp. 358–362`, url: "https://researchnow.flinders.edu.au/en/publications/single-versus-multi-vehicle-bicycle-road-crashes-in-victoria-aust/" },
    canberratimes2020: { cite: "Canberra Times 2020", kind: "news", text: `<i>The Canberra Times</i> 2020, '"Incredibly consistent" record-breaking demand for bikes post lockdown', ${VIEWED}`, url: "https://www.canberratimes.com.au/story/7277447/incredibly-consistent-record-breaking-demand-for-bikes-post-lockdown/" },
    cmarc2021: { cite: "C-MARC 2021", kind: "report", text: `Curtin-Monash Accident Research Centre (C-MARC) 2021, <i>Safer road crossings for pedestrians, older pedestrians and pedestrians with disabilities</i>, report for the Road Safety Commission, Government of Western Australia, Perth, ${VIEWED}`, url: "https://wa.gov.au/system/files/2021-08/SaferRoadCrossingsPedestriansOlderPedestriansDisabilities_1.PDF" },
    dinh2016: { cite: "Dinh et al. 2016", kind: "research", text: `Dinh, MM, Curtis, K, Mitchell, R, Bein, KJ, Balogh, ZJ, Seppelt, I, Deans, C, Ivers, R, Berendsen Russell, S & Rigby, O 2016, 'Major trauma mortality in rural and metropolitan NSW, 2009–2014: a retrospective analysis of trauma registry data', <i>Medical Journal of Australia</i>, vol. 205, no. 9, pp. 403–407`, url: "https://www.mja.com.au/journal/2016/205/9/major-trauma-mortality-rural-and-metropolitan-nsw-2009-2014-retrospective" },
    haddon1980: { cite: "Haddon 1980", text: `Haddon, W 1980, 'Advances in the epidemiology of injuries as a basis for public policy', <i>Public Health Reports</i>, vol. 95, no. 5, pp. 411–421` },
    insideretail2020: { cite: "Inside Retail 2020", kind: "news", text: `<i>Inside Retail</i> 2020, 'Bike sales in ANZ skyrocket during COVID-19 lockdown', 24 June, ${VIEWED}`, url: "https://insideretail.co.nz/2020/06/24/bike-sales-in-anz-skyrocket-during-covid-19-lockdown/" },
    jacobsen2003: { cite: "Jacobsen 2003", kind: "research", text: `Jacobsen, PL 2003, 'Safety in numbers: more walkers and bicyclists, safer walking and bicycling', <i>Injury Prevention</i>, vol. 9, no. 3, pp. 205–209` },
    machado2009: { cite: "Machado, Oliveira & Fernandes 2009", text: `Machado, GM, Oliveira, MM & Fernandes, LAF 2009, 'A physiologically-based model for simulation of color vision deficiency', <i>IEEE Transactions on Visualization and Computer Graphics</i>, vol. 15, no. 6, pp. 1291–1298` },
    munzner2014: { cite: "Munzner 2014", text: `Munzner, T 2014, <i>Visualization analysis and design</i>, CRC Press, Boca Raton` },
    neurath1936: { cite: "Neurath 1936", text: `Neurath, O 1936, <i>International picture language: the first rules of Isotype</i>, Kegan Paul, London` },
    nrss2021: { cite: "Infrastructure and Transport Ministers 2021", kind: "policy", text: `Infrastructure and Transport Ministers 2021, <i>National Road Safety Strategy 2021–30</i>, Commonwealth of Australia, Canberra, ${VIEWED}`, url: "https://www.roadsafety.gov.au/nrss" },
    ntro2020: { cite: "NTRO 2020", kind: "report", text: `National Transport Research Organisation (NTRO) 2020, 'Report reveals facts about COVID-19 lockdown road crashes', <i>NTRO News and Insights</i>, 11 November, ${VIEWED}`, url: "https://www.ntro.org.au/news-and-insights/report-reveals-facts-about-covid-19-lockdown-road-crashes" },
    rosen2009: { cite: "Rosén & Sander 2009", kind: "research", text: `Rosén, E & Sander, U 2009, 'Pedestrian fatality risk as a function of car impact speed', <i>Accident Analysis &amp; Prevention</i>, vol. 41, no. 3, pp. 536–542` },
    shneiderman1996: { cite: "Shneiderman 1996", text: `Shneiderman, B 1996, 'The eyes have it: a task by data type taxonomy for information visualizations', in <i>Proceedings of the 1996 IEEE Symposium on Visual Languages</i>, IEEE, Boulder, pp. 336–343` },
    tufte2001: { cite: "Tufte 2001", text: `Tufte, ER 2001, <i>The visual display of quantitative information</i>, 2nd edn, Graphics Press, Cheshire` },
    who2023: { cite: "WHO 2023", text: `World Health Organization (WHO) 2023, <i>Global status report on road safety 2023</i>, WHO, Geneva, ${VIEWED}`, url: "https://www.who.int/publications/i/item/9789240086517" },
    wilson1927: { cite: "Wilson 1927", text: `Wilson, EB 1927, 'Probable inference, the law of succession, and statistical inference', <i>Journal of the American Statistical Association</i>, vol. 22, no. 158, pp. 209–212` },
    yarra2024: { cite: "Yarra City Council 2024", kind: "official", text: `Yarra City Council 2024, '30km/h speed limit trial', <i>Your Say Yarra</i>, ${VIEWED}`, url: "https://yoursayyarra.com.au/30km" }
  };

  /* In-text citation: VRU.cite("rosen2009", "p. 540") → (Rosén & Sander 2009, p. 540) linked to the list */
  VRU.cite = (keys, loc) => {
    const ks = [].concat(keys);
    const inner = ks.map((k, i) => `<a class="cite" href="#ref-${k}" data-ref="${k}">${VRU.REFS[k].cite}${loc && i === ks.length - 1 ? ", " + loc : ""}</a>`).join("; ");
    return `<span class="cite-wrap">(${inner})</span>`;
  };
  /** Format a reference list entry with its link. */
  VRU.harvard = k => { const r = VRU.REFS[k]; return `${r.text}${r.url ? `, &lt;<a href="${r.url}" target="_blank" rel="noopener">${r.url}</a>&gt;` : ""}.`; };

  /* Real-world context: articles that match each insight precisely */
  VRU.CONTEXT = {
    lockdown2020: { title: "2020 lockdowns: fewer cars, more bikes", lead: "In 2020, with gyms closed and everyone stuck near home, Australians dug old bikes out of the shed and bought new ones, and bike shops ran out of stock. Fewer cars were on the road. That is the story behind the opposite lines for cyclists and car drivers in Chapter 1.",
      items: [
        ["abc2020b", "STORY: shops could not keep up. Buyers were warned to order Christmas bikes early because of a nationwide shortage, the knock-on effect of the lockdown riding boom."],
        ["bicyclenet2020a", "EVENT: within five months of the first lockdown, Sydney opened six pop-up cycleways to cope with the surge in riding."],
        ["newdaily2020", "EVENT: cyclists were urged to 'use it or lose it' as councils rolled out temporary bike lanes during the 2020 restrictions."],
        ["ntro2020", "Traffic fell by up to 30% during the national lockdown, but fatal crashes fell only about 10% and cyclist deaths rose."],
        ["abc2020", "Advocates described cycling as booming during lockdown and urged governments to lock in new bike lanes."],
        ["insideretail2020", "Retailers in Australia and New Zealand reported bike sales skyrocketing during the lockdown months."],
        ["canberratimes2020", "Shops reported record-breaking demand for bikes after lockdown, with stock shortages."]] },
    cyclingGrowth: { title: "More people on bikes", lead: "Cyclist admissions rose 51% between 2011 and 2021. The evidence on exposure suggests much of this is more riding, not riskier riding, which is why per-kilometre data matters.",
      items: [
        ["unsw2025", "TREND AFTER 2021: e-bike sales and imports have nearly tripled since 2020, and researchers ask whether e-bikes are as safe as regular bikes. BITRE's hospital data do not separate e-bikes."],
        ["monashlens2025", "TREND AFTER 2021: Victorian data show e-bike emergency presentations rising sharply, with injuries more likely to need admission."],
        ["bicyclenet2020", "Bike stock sold out ahead of Christmas 2020 as demand stayed far above normal."],
        ["abc2020", "The cycling boom was framed as an opportunity to build permanent infrastructure."],
        ["jacobsen2003", "Classic study: as more people walk and cycle, the risk per person tends to fall (safety in numbers)."]] },
    olderPeds: { title: "Older pedestrians and crossing design", lead: "Pedestrians aged 65+ account for almost a quarter of pedestrian admissions and stay in hospital the longest. Crossing design is one reason.",
      items: [
        ["abc2024", "STORY: a Victorian parliamentary inquiry heard about pedestrian crossings where the lights do not stay green long enough, and recommended a review of speed zones around schools and shops."],
        ["abc2018", "STORY: Victoria Walks explained why older people are at risk: they walk slower than signals assume, and the most common crash is a driver turning without giving way to someone crossing."],
        ["newdaily2018", "ISSUE: seniors walk at about 0.9 m/s, but a typical signal allows about 1.2 m/s, so older people often lack time to cross at formal crossings."],
        ["cmarc2021", "Western Australian review of treatments for older pedestrians and pedestrians with disabilities: refuges, signal timing, countdown timers and speed reduction."]] },
    singleBike: { title: "Cyclists hurt with no other vehicle involved", lead: "The Sankey shows that 44% of cyclist admissions were non-collision crashes. Australian in-depth studies point to road surfaces, potholes and tram tracks.",
      items: [
        ["abc2026b", "STORY: the Victorian Auditor-General found around half of the state's roads in poor or very poor condition in 2024, and drivers and riders have been reporting damaged roads in record numbers."],
        ["abc2026a", "STORY (a motorcyclist, not a cyclist): a rider died after his bike reportedly hit a pothole on the Western Highway. Police are still investigating the cause. It shows how a bad surface alone, with no other vehicle, can end in a serious crash."],
        ["bicyclenet2023b", "ISSUE: Bicycle Network's crash survey found that bike crashes are significantly under-reported and that appropriate infrastructure plays a vital role in rider safety. Hospital data capture only part of the problem."],
        ["beck2019", "In a Victorian in-depth study, single-bicycle crashes were 48% of on-road crashes, often involving potholes, objects and tram tracks."],
        ["boufous2013", "Single-vehicle bicycle crashes caused hospitalised injuries as serious as multi-vehicle crashes, and over half of hospitalised on-road cyclists were in single-vehicle crashes."]] },
    speed30: { title: "Lower urban speed limits", lead: "Pedestrians have the most severe injuries of any road user because they absorb the crash energy directly. Lower speeds in busy pedestrian streets are the Safe System response.",
      items: [
        ["abc2024", "STORY: after hearing from walkers and riders, a Victorian inquiry recommended a priority review of speed zones, especially around schools and shops."],
        ["aap2025", "EVENT: pedestrian deaths rose sharply in 2025 and advocates called for 30 km/h limits in city streets, while industry groups argued for targeted reductions."],
        ["rosen2009", "Pedestrian fatality risk rises steeply with car impact speed."],
        ["yarra2024", "Melbourne's City of Yarra has trialled 30 km/h local streets since 2018 and expanded the trial area."],
        ["bicyclenet2023", "Coverage of Melbourne councils leading Australia on lower-speed, liveable streets."],
        ["nrss2021", "The national strategy adopts the Safe System approach: keep crash forces within what the human body can survive."]] },
    regional: { title: "Rural and regional trauma", lead: "Car drivers injured in regional areas stay longer and die more often in hospital than city drivers. Distance to definitive trauma care is part of the story.",
      items: [
        ["caradvice2023", "EVENT: regional roads accounted for about two-thirds of Australia's 2022 road toll, despite housing a much smaller share of the population."],
        ["dinh2016", "In NSW, rural and regional major-trauma mortality fell after the 2009 trauma plan set up transfer networks to metropolitan trauma centres."]] },
    motorcycle: { title: "Young male riders", lead: "Men make up nearly 90% of motorcyclist admissions, and novice and young riders feature heavily in recent road-toll reporting.",
      items: [
        ["abc2025", "STORY: a rider-safety advocate pointed out that motorbikes are about 4% of registered vehicles but 21% of the people killed on the roads."],
        ["nsw2024", "EVENT: NSW reported deaths of riders aged 16–25 rising from 12 in 2023 to 21 in 2024, and called a motorcycle safety roundtable."]] },
    cost: { title: "What hospital beds cost the community", lead: "Road crashes fill about 493 hospital beds every day. Each hospitalised injury carries a large social cost beyond the hospital stay.",
      items: [
        ["flinders2025", "TREND: Flinders University researchers report that hospitalisation rates for road crashes have steadily increased over the past 10 years, with men, regional communities and pedestrians bearing the brunt."],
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
      const KIND = { news: "News · real event", report: "Report", research: "Research", official: "Official source", policy: "Policy" };
      const order = { news: 0, official: 1, report: 2, policy: 3, research: 4 };
      const sorted = c.items.slice().sort((a, b) => (order[VRU.REFS[a[0]].kind] ?? 9) - (order[VRU.REFS[b[0]].kind] ?? 9));
      dr.querySelector(".ctx-list").innerHTML = sorted.map(([k, why]) => {
        const r = VRU.REFS[k];
        return `<li class="k-${r.kind}"><p class="ctx-kind">${KIND[r.kind] || "Source"}</p><p class="ctx-src">${r.cite}</p><p class="ctx-why">${why}</p>${r.url ? `<a class="ctx-link" href="${r.url}" target="_blank" rel="noopener">Open source ${VRU.icon("external-link")}</a>` : ""}<p class="ctx-ref">${VRU.harvard(k)}</p></li>`;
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

  /** Return the button that opens a context topic. */
  VRU.ctxButton = key => `<button type="button" class="ctx-btn" data-ctx="${key}">${VRU.icon("news")}<span>Real-world context</span></button>`;

  /** Write the alphabetical reference list. */
  VRU.renderReferences = function (el) {
    const keys = Object.keys(VRU.REFS).sort((a, b) => VRU.REFS[a].text.replace(/<[^>]+>/g, "").localeCompare(VRU.REFS[b].text.replace(/<[^>]+>/g, "")));
    el.innerHTML = keys.map(k => `<li id="ref-${k}">${VRU.harvard(k)}</li>`).join("");
  };
})(window.VRU);
