/* ============================================================
   THE CIRCUIT — sector watchlist, summaries and price charts

   HOW TO MAINTAIN THIS FILE
   -------------------------
   1. CIRCUIT_DATA below is the watchlist. Each sector has a
      `read` (your one-line thesis) and a list of stocks.
   2. Each stock has a `note` — your reason for tracking it.
      That is the part readers actually come for. Edit freely.
   3. `price` / `change` are FALLBACKS ONLY. They show if
      data/prices.json can't be read, labelled as last recorded.
      Refresh them occasionally so the fallback isn't stale.
   4. Everything else — closing price, daily move, period move,
      high/low range, the chart — comes from data/prices.json,
      which scripts/fetch-prices.mjs writes once a day. Adding or
      removing a ticker here is all it takes: the script reads
      this file to decide what to fetch.
   ============================================================ */

const CIRCUIT_DATA = [
  {
    id: "power",
    label: "Power & Energy",
    icon: "⚡",
    read: "Electricity is the binding constraint on everything downstream. These are the generators, grid builders and equipment makers selling into a demand curve utilities did not plan for.",
    stocks: [
      { ticker: "CEG",    exchange: "NASDAQ",   name: "Constellation Energy", price: "312.40", change: "+1.8%", note: "Largest US nuclear fleet. Sells firm, carbon-free baseload — the exact product data centres are signing long-term contracts for." },
      { ticker: "NEE",    exchange: "NYSE",     name: "NextEra Energy",       price: "78.15",  change: "+0.6%", note: "Regulated Florida utility bolted to the biggest US renewables developer. A growth story with a rate-base floor underneath it." },
      { ticker: "GEV",    exchange: "NYSE",     name: "GE Vernova",           price: "398.20", change: "+2.4%", note: "Gas turbines, grid equipment and wind in one book. The turbine backlog is the cleanest read on how much new generation is actually being built." },
      { ticker: "ENR.DE", exchange: "XETRA",    name: "Siemens Energy",       price: "58.90",  change: "-0.9%", note: "European counterpart to GE Vernova. Grid technology is the interesting half; the wind unit has been the drag." },
      { ticker: "SU.PA",  exchange: "EURONEXT", name: "Schneider Electric",   price: "241.80", change: "+0.4%", note: "Power distribution and cooling inside the building. Sits in both this list and AI infrastructure, which is rather the point." },
      { ticker: "ETN",    exchange: "NYSE",     name: "Eaton",                price: "334.60", change: "+1.1%", note: "Electrical kit between the grid and the rack — switchgear, busway, UPS. Unglamorous and hard to design around." },
    ],
  },
  {
    id: "semis",
    label: "Semiconductors",
    icon: "🖥️",
    read: "A supply chain with single points of failure at nearly every step. Worth watching less for the chip designers than for the handful of firms nobody can replace.",
    stocks: [
      { ticker: "TSM",       exchange: "NYSE",   name: "TSMC",                price: "196.30", change: "+1.3%", note: "Manufactures the leading-edge silicon almost everyone else designs. The concentration risk and the moat are the same fact." },
      { ticker: "005930.KS", exchange: "KRX",    name: "Samsung Electronics", price: "71,200", change: "+0.5%", note: "Memory plus a foundry trying to close the gap with TSMC. Memory pricing drives the earnings more than the foundry narrative does." },
      { ticker: "INTC",      exchange: "NASDAQ", name: "Intel",               price: "24.85",  change: "-1.2%", note: "Tracked as a turnaround and a policy story at once. Whether US leading-edge capacity materialises runs largely through this company." },
      { ticker: "ASML",      exchange: "NASDAQ", name: "ASML Holding",        price: "812.10", change: "+2.1%", note: "Sole supplier of EUV lithography. No advanced fab gets built without it, which is why export controls point here." },
      { ticker: "AMAT",      exchange: "NASDAQ", name: "Applied Materials",   price: "198.40", change: "+0.9%", note: "Deposition and etch equipment. Revenue leads fab output by roughly a year, so it reads as a forward indicator." },
      { ticker: "LRCX",      exchange: "NASDAQ", name: "Lam Research",        price: "84.20",  change: "+1.6%", note: "Etch specialist with heavy memory exposure. Moves early and hard on any turn in the memory capex cycle." },
      { ticker: "NVDA",      exchange: "NASDAQ", name: "Nvidia",              price: "184.50", change: "+3.2%", note: "The accelerator standard, though the software lock-in matters more than the silicon. Also the sector's sentiment barometer." },
      { ticker: "AMD",       exchange: "NASDAQ", name: "AMD",                 price: "168.90", change: "+2.0%", note: "The credible second source. Held as a test of whether buyers will pay to break single-vendor dependence." },
      { ticker: "AVGO",      exchange: "NASDAQ", name: "Broadcom",            price: "289.70", change: "+1.4%", note: "Custom accelerators for hyperscalers plus networking silicon. The quiet beneficiary of customers designing their own chips." },
    ],
  },
  {
    id: "minerals",
    label: "Critical Minerals",
    icon: "⛏️",
    read: "The slowest-moving layer of the stack. New mines take a decade, which makes supply here far less responsive to price than anything above it.",
    stocks: [
      { ticker: "BHP", exchange: "NYSE", name: "BHP Group",        price: "58.30", change: "-0.4%", note: "Iron ore pays the bills; copper is the reason to hold it. Still a China-demand proxy first and foremost." },
      { ticker: "RIO", exchange: "NYSE", name: "Rio Tinto",        price: "64.90", change: "+0.2%", note: "Similar shape to BHP with more aluminium and a large undeveloped copper position in Mongolia." },
      { ticker: "FCX", exchange: "NYSE", name: "Freeport-McMoRan", price: "44.15", change: "+1.7%", note: "The most direct copper exposure on a US listing. Electrification demand meeting a thin pipeline of new supply." },
      { ticker: "CCJ", exchange: "NYSE", name: "Cameco",           price: "62.80", change: "+2.9%", note: "Uranium, now tied to the same data-centre power story as the nuclear operators. Long-term contract pricing is the number to watch." },
      { ticker: "ALB", exchange: "NYSE", name: "Albemarle",        price: "89.40", change: "-1.1%", note: "Lithium, and a live case study in what happens when everyone builds capacity into the same price spike." },
      { ticker: "MP",  exchange: "NYSE", name: "MP Materials",     price: "31.60", change: "+4.5%", note: "The only scaled US rare earth operation. The value rests on breaking Chinese processing dominance, not on the mine itself." },
    ],
  },
  {
    id: "batteries",
    label: "Batteries & Electrification",
    icon: "🔋",
    read: "Storage decides whether intermittent generation is usable. Cell manufacturing is increasingly a scale-and-cost game that a small number of Asian firms are winning.",
    stocks: [
      { ticker: "1211.HK",   exchange: "HKEX",   name: "BYD",                price: "298.40",  change: "+1.0%", note: "Makes both the car and the cell. That vertical integration is why it can price where competitors cannot." },
      { ticker: "TSLA",      exchange: "NASDAQ", name: "Tesla",              price: "268.90",  change: "+2.6%", note: "Held for the energy storage business as much as the vehicles. Megapack deployments are the underfollowed line item." },
      { ticker: "3750.HK",   exchange: "HKEX",   name: "CATL",               price: "312.00",  change: "+0.7%", note: "Largest cell maker globally. Its licensing deals with Western automakers are the interesting structural development." },
      { ticker: "6752.T",    exchange: "TSE",    name: "Panasonic Holdings", price: "1,842",   change: "-0.5%", note: "Cells for Tesla and a growing US manufacturing footprint. Margins are thin and sensitive to utilisation." },
      { ticker: "373220.KS", exchange: "KRX",    name: "LG Energy Solution", price: "412,500", change: "+0.3%", note: "The main non-Chinese alternative at scale. Heavily exposed to US policy on domestic content rules." },
      { ticker: "ABBN.SW",   exchange: "SIX",    name: "ABB",                price: "54.20",   change: "+0.8%", note: "Charging infrastructure and electrification equipment. Picks-and-shovels exposure without cell-pricing risk." },
    ],
  },
  {
    id: "robotics",
    label: "Robotics & Automation",
    icon: "🤖",
    read: "Where reshoring stops being rhetoric. Bringing production back to high-wage countries only pencils out if the factory runs with far fewer people in it.",
    stocks: [
      { ticker: "ABBN.SW", exchange: "SIX",    name: "ABB",                 price: "54.20",  change: "+0.8%", note: "One of the big four industrial robot makers, with electrification attached. The broadest single exposure here." },
      { ticker: "6954.T",  exchange: "TSE",    name: "Fanuc",               price: "4,680",  change: "-0.6%", note: "Factory automation and CNC controls. Order intake is a reliable early read on global manufacturing capex." },
      { ticker: "6506.T",  exchange: "TSE",    name: "Yaskawa Electric",    price: "2,910",  change: "+1.2%", note: "Servo motors and motion control — the components inside other people's machines, robots included." },
      { ticker: "SIE.DE",  exchange: "XETRA",  name: "Siemens",             price: "228.40", change: "+0.5%", note: "Industrial software and factory automation. The software half is the durable part of the business." },
      { ticker: "ROK",     exchange: "NYSE",   name: "Rockwell Automation", price: "312.80", change: "+1.9%", note: "Almost pure-play US factory automation, which makes it the cleanest reshoring read on this list." },
      { ticker: "TER",     exchange: "NASDAQ", name: "Teradyne",            price: "142.10", change: "+2.3%", note: "Semiconductor test equipment plus collaborative robots. Sits across both this sector and semis." },
    ],
  },
  {
    id: "defence",
    label: "Defence & Aerospace",
    icon: "🛰️",
    read: "European procurement has repriced faster than American, reflecting a real change in budget commitments rather than sentiment. That divergence is the thing to track here.",
    stocks: [
      { ticker: "LMT",    exchange: "NYSE",     name: "Lockheed Martin",       price: "482.30", change: "+0.4%", note: "Programme concentration cuts both ways — a large, sticky backlog and heavy dependence on a handful of decisions." },
      { ticker: "RTX",    exchange: "NYSE",     name: "RTX Corporation",       price: "138.60", change: "+0.9%", note: "Missiles and air defence alongside commercial aero engines. The munitions restocking cycle is the near-term driver." },
      { ticker: "NOC",    exchange: "NYSE",     name: "Northrop Grumman",      price: "548.90", change: "+0.2%", note: "Strategic systems and space. Long programme timelines make it the least news-sensitive name in the group." },
      { ticker: "GD",     exchange: "NYSE",     name: "General Dynamics",      price: "298.40", change: "+0.6%", note: "Submarines, combat vehicles and Gulfstream jets. The shipbuilding backlog extends further out than almost anything else here." },
      { ticker: "BA.L",   exchange: "LSE",      name: "BAE Systems",           price: "1,842",  change: "+1.3%", note: "The main UK prime, and a direct read on whether European rearmament budgets convert into actual orders." },
      { ticker: "RHM.DE", exchange: "XETRA",    name: "Rheinmetall",           price: "1,680",  change: "+3.8%", note: "Ammunition and armoured vehicles. The sharpest mover in the group and the clearest proxy for German defence spending." },
      { ticker: "AIR.PA", exchange: "EURONEXT", name: "Airbus",                price: "198.20", change: "+0.7%", note: "Mostly a commercial aircraft story with defence and space attached. Held for the delivery ramp more than the defence arm." },
      { ticker: "PLTR",   exchange: "NASDAQ",   name: "Palantir Technologies", price: "182.40", change: "+4.1%", note: "Defence software rather than hardware. Priced on expectations, so it moves on narrative as much as on contracts." },
    ],
  },
  {
    id: "aiinfra",
    label: "AI Infrastructure",
    icon: "🏗️",
    read: "Data centre buildout is now a power and cooling problem before it is a compute problem. These are the firms selling directly into that constraint.",
    stocks: [
      { ticker: "VRT",   exchange: "NYSE",     name: "Vertiv",               price: "142.30", change: "+2.2%", note: "Power and thermal management for data centres. Liquid cooling demand scales with rack density, which keeps climbing." },
      { ticker: "EQIX",  exchange: "NASDAQ",   name: "Equinix",              price: "928.40", change: "+0.5%", note: "Interconnection-heavy colocation. The network effect between tenants is the asset, not the real estate." },
      { ticker: "DLR",   exchange: "NYSE",     name: "Digital Realty",       price: "184.60", change: "+0.3%", note: "Wholesale data centre capacity. Secured power pipeline matters more than square footage now." },
      { ticker: "ANET",  exchange: "NYSE",     name: "Arista Networks",      price: "118.90", change: "+1.8%", note: "High-speed switching inside the cluster. Customer concentration among hyperscalers is the risk worth naming." },
      { ticker: "SMCI",  exchange: "NASDAQ",   name: "Super Micro Computer", price: "42.80",  change: "-2.4%", note: "Server assembly at speed on thin margins, with a governance history that belongs in any honest write-up of it." },
      { ticker: "SU.PA", exchange: "EURONEXT", name: "Schneider Electric",   price: "241.80", change: "+0.4%", note: "Appears again here deliberately — the same electrical equipment serves the grid and the data hall." },
    ],
  },
];

/* ------------------------------------------------------------
   Configuration
   ------------------------------------------------------------ */

// One file holds a year of daily closes for every name. The 1M and 6M
// views are sliced from the same series, so changing range is instant.
const PRICES_URL = "data/prices.json";

const RANGES = [
  { id: "1m", label: "1M", days: 22,  text: "1-month" },
  { id: "6m", label: "6M", days: 126, text: "6-month" },
  { id: "1y", label: "1Y", days: 260, text: "1-year" },
];
let activeRange = "6m";

const seriesBySymbol = new Map();

/* ------------------------------------------------------------
   Formatting
   ------------------------------------------------------------ */

function formatPrice(value) {
  if (!Number.isFinite(value)) return "—";
  const digits = Math.abs(value) >= 1000 ? 0 : 2;
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

function formatPercent(value) {
  if (!Number.isFinite(value)) return "—";
  return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
}

// A daily bar's UTC date is its trading date for every market on the
// list, so dates are read in UTC — otherwise a Tokyo close would show
// as the previous day to a reader in North America.
function formatDate(seconds, withYear = true) {
  if (!Number.isFinite(seconds)) return "";
  return new Date(seconds * 1000).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: withYear ? "numeric" : undefined,
    timeZone: "UTC",
  });
}

const CURRENCY_PREFIX = {
  USD: "$", CAD: "CA$", EUR: "\u20AC", GBP: "\u00A3",
  JPY: "\u00A5", KRW: "\u20A9", HKD: "HK$", CNY: "\u00A5",
  CHF: "CHF ", TWD: "NT$", INR: "\u20B9", AUD: "A$",
};
// London quotes in pence ("GBp"), written after the number.
const CURRENCY_SUFFIX = { GBp: "p" };

function formatMoney(value, currency) {
  const prefix = CURRENCY_PREFIX[currency] || "";
  const suffix = CURRENCY_SUFFIX[currency] || "";
  return `${prefix}${formatPrice(value)}${suffix}`;
}

function direction(value) {
  return Number(value) < 0 ? "down" : "up";
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]
  ));
}

/* ------------------------------------------------------------
   Loading the daily file
   ------------------------------------------------------------ */

/**
 * prices.json stores closes as parallel arrays to keep the file small.
 * Expand them into the {t, c} point list the charts expect.
 */
function expandSeries(entry) {
  if (!Array.isArray(entry?.c) || entry.c.length < 2) return null;
  const points = entry.c.map((close, i) => ({ t: entry.t?.[i], c: close }));
  return {
    currency: entry.currency || null,
    stale: Boolean(entry.stale),
    points,
  };
}

async function loadPrices() {
  try {
    const response = await fetch(PRICES_URL, { cache: "no-cache" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = await response.json();
    Object.entries(payload.series || {}).forEach(([symbol, entry]) => {
      const series = expandSeries(entry);
      if (series) seriesBySymbol.set(symbol, series);
    });
  } catch (error) {
    // Opened as a plain file, or the script hasn't run yet: cards keep
    // their fallback figures and the status line says so.
    console.warn("The Circuit: couldn't read data/prices.json —", error.message);
  }
}

/* ------------------------------------------------------------
   Deriving stats for the selected range
   ------------------------------------------------------------ */

function sliceSeries(series, rangeId) {
  const range = RANGES.find((r) => r.id === rangeId) || RANGES[1];
  const points = series.points.slice(-range.days);
  return points.length >= 2 ? points : series.points;
}

function summarise(series, rangeId) {
  const points = sliceSeries(series, rangeId);
  const closes = points.map((p) => p.c);
  const latest = closes[closes.length - 1];
  const previous = closes[closes.length - 2];
  const first = closes[0];

  return {
    points,
    latest,
    dayPercent: previous ? ((latest - previous) / previous) * 100 : NaN,
    periodPercent: first ? ((latest - first) / first) * 100 : NaN,
    low: Math.min(...closes),
    high: Math.max(...closes),
    asOf: points[points.length - 1]?.t,
  };
}

/* ------------------------------------------------------------
   Chart
   ------------------------------------------------------------ */

const CHART_W = 300;
const CHART_H = 84;
const PAD_Y = 6;

// Falls back to the up/down colours blog.css already uses for
// .stock-change if --chart-up / --chart-down aren't defined.
const CHART_UP = "var(--chart-up, #6FCF97)";
const CHART_DOWN = "var(--chart-down, #EB5757)";

function chartGeometry(points) {
  const closes = points.map((p) => p.c);
  const min = Math.min(...closes);
  const max = Math.max(...closes);
  const span = max - min || 1;
  const step = CHART_W / (closes.length - 1);

  const coords = closes.map((value, index) => ({
    x: index * step,
    y: CHART_H - PAD_Y - ((value - min) / span) * (CHART_H - PAD_Y * 2),
  }));

  return { coords, min, max };
}

function buildChart(points, trend, uid) {
  const { coords } = chartGeometry(points);
  const line = coords.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" ");
  const area = `M0,${CHART_H} L ${line.replaceAll(" ", " L ")} L ${CHART_W},${CHART_H} Z`;
  const colour = trend === "down" ? CHART_DOWN : CHART_UP;

  // Colours sit in style attributes rather than SVG attributes so the
  // CSS variables and their fallbacks resolve in every browser.
  return `
    <svg class="chart-svg" viewBox="0 0 ${CHART_W} ${CHART_H}" preserveAspectRatio="none" role="img"
         aria-label="Closing price history, ${trend === "down" ? "lower" : "higher"} across the period">
      <defs>
        <linearGradient id="fill-${uid}" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" style="stop-color:${colour};stop-opacity:0.2" />
          <stop offset="100%" style="stop-color:${colour};stop-opacity:0" />
        </linearGradient>
      </defs>
      <path class="chart-area" d="${area}" fill="url(#fill-${uid})" />
      <polyline class="chart-line" points="${line}" fill="none" style="stroke:${colour}"
                stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"
                vector-effect="non-scaling-stroke" />
      <line class="chart-crosshair" x1="0" y1="0" x2="0" y2="${CHART_H}" style="stroke:${colour}"
            stroke-width="1" vector-effect="non-scaling-stroke" opacity="0" />
      <circle class="chart-dot" r="3" style="fill:${colour}" opacity="0" />
    </svg>
    <output class="chart-readout"></output>
  `;
}

// Changing range redraws every chart, so the previous hover listeners
// are removed before new ones are added.
const chartListeners = new WeakMap();

function attachChartHover(card, points, currency) {
  const chart = card.querySelector(".stock-chart");
  const svg = chart?.querySelector(".chart-svg");
  const dot = chart?.querySelector(".chart-dot");
  const cross = chart?.querySelector(".chart-crosshair");
  const readout = chart?.querySelector(".chart-readout");
  if (!svg || !dot || !cross || !readout) return;

  const { coords } = chartGeometry(points);

  const move = (event) => {
    const box = chart.getBoundingClientRect();
    const clientX = event.touches ? event.touches[0].clientX : event.clientX;
    const ratio = Math.min(Math.max((clientX - box.left) / box.width, 0), 1);
    const index = Math.round(ratio * (points.length - 1));
    const point = points[index];
    const coord = coords[index];
    if (!point || !coord) return;

    dot.setAttribute("cx", coord.x.toFixed(2));
    dot.setAttribute("cy", coord.y.toFixed(2));
    dot.setAttribute("opacity", "1");
    cross.setAttribute("x1", coord.x.toFixed(2));
    cross.setAttribute("x2", coord.x.toFixed(2));
    cross.setAttribute("opacity", "0.3");

    readout.textContent = `${formatMoney(point.c, currency)} · ${formatDate(point.t)}`;
    readout.style.left = `${(coord.x / CHART_W) * 100}%`;
    readout.classList.add("on");
  };

  const clear = () => {
    dot.setAttribute("opacity", "0");
    cross.setAttribute("opacity", "0");
    readout.classList.remove("on");
  };

  chartListeners.get(chart)?.abort();
  const controller = new AbortController();
  chartListeners.set(chart, controller);
  const { signal } = controller;

  chart.addEventListener("mousemove", move, { signal });
  chart.addEventListener("mouseleave", clear, { signal });
  chart.addEventListener("touchstart", move, { passive: true, signal });
  chart.addEventListener("touchmove", move, { passive: true, signal });
  chart.addEventListener("touchend", clear, { signal });
}

/* ------------------------------------------------------------
   Cards
   ------------------------------------------------------------ */

function buildCard(stock, sectorId, index) {
  const trend = stock.change.trim().startsWith("-") ? "down" : "up";
  const card = document.createElement("article");
  card.className = "stock-card";
  card.dataset.symbol = stock.ticker;
  card.dataset.uid = `${sectorId}-${index}`;

  card.innerHTML = `
    <header class="stock-head">
      <h3 class="stock-ticker">${escapeHtml(stock.ticker)}</h3>
      <span class="stock-exchange">${escapeHtml(stock.exchange)}</span>
    </header>
    <p class="stock-name">${escapeHtml(stock.name)}</p>
    <div class="stock-quote">
      <span class="stock-price">${escapeHtml(stock.price)}</span>
      <span class="stock-change ${trend}">${escapeHtml(stock.change)}</span>
    </div>
    <div class="stock-chart"><span class="chart-status">Loading price history</span></div>
    <dl class="stock-stats">
      <div class="stat"><dt>Period</dt><dd class="stat-period">—</dd></div>
      <div class="stat"><dt>Low</dt><dd class="stat-low">—</dd></div>
      <div class="stat"><dt>High</dt><dd class="stat-high">—</dd></div>
    </dl>
    <p class="stock-note">${escapeHtml(stock.note)}</p>
  `;
  return card;
}

function paintCard(card, series, rangeId) {
  const stats = summarise(series, rangeId);
  const { currency } = series;

  card.querySelector(".stock-price").textContent = formatMoney(stats.latest, currency);

  const changeEl = card.querySelector(".stock-change");
  changeEl.textContent = formatPercent(stats.dayPercent);
  changeEl.classList.remove("up", "down");
  changeEl.classList.add(direction(stats.dayPercent));
  changeEl.title = `Move on ${formatDate(stats.asOf)}`;

  const trend = direction(stats.periodPercent);
  card.querySelector(".stock-chart").innerHTML = buildChart(stats.points, trend, card.dataset.uid);
  attachChartHover(card, stats.points, currency);

  const periodEl = card.querySelector(".stat-period");
  periodEl.textContent = formatPercent(stats.periodPercent);
  periodEl.classList.remove("up", "down");
  periodEl.classList.add(trend);

  card.querySelector(".stat-low").textContent = formatMoney(stats.low, currency);
  card.querySelector(".stat-high").textContent = formatMoney(stats.high, currency);
  card.classList.toggle("is-stale", series.stale);
  card.classList.remove("is-offline");
}

function markCardOffline(card) {
  const chart = card.querySelector(".stock-chart");
  if (chart) chart.innerHTML = '<span class="chart-status">Price history unavailable</span>';
  card.classList.add("is-offline");
}

/* ------------------------------------------------------------
   Sector summary and status line
   ------------------------------------------------------------ */

function paintSectorSummary(sector, panel) {
  const metrics = panel.querySelector(".sector-metrics");
  if (!metrics) return;

  const loaded = sector.stocks
    .filter((stock) => seriesBySymbol.has(stock.ticker))
    .map((stock) => ({
      ticker: stock.ticker,
      stats: summarise(seriesBySymbol.get(stock.ticker), activeRange),
    }));

  const rangeText = RANGES.find((r) => r.id === activeRange)?.text || "period";

  if (!loaded.length) {
    metrics.innerHTML = `
      <div class="metric">
        <span class="metric-value">${sector.stocks.length}</span>
        <span class="metric-label">names tracked</span>
      </div>
      <div class="metric metric-wide">
        <span class="metric-value metric-muted">Last recorded</span>
        <span class="metric-label">Prices couldn't be loaded, so the figures below are from the last manual update</span>
      </div>
    `;
    return;
  }

  const average = loaded.reduce((sum, item) => sum + item.stats.periodPercent, 0) / loaded.length;
  const ranked = [...loaded].sort((a, b) => b.stats.periodPercent - a.stats.periodPercent);
  const best = ranked[0];
  const worst = ranked[ranked.length - 1];
  const advancing = loaded.filter((item) => item.stats.periodPercent >= 0).length;

  metrics.innerHTML = `
    <div class="metric">
      <span class="metric-value ${direction(average)}">${formatPercent(average)}</span>
      <span class="metric-label">${rangeText} average</span>
    </div>
    <div class="metric">
      <span class="metric-value">${advancing}<span class="metric-of">/${loaded.length}</span></span>
      <span class="metric-label">moved higher</span>
    </div>
    <div class="metric">
      <span class="metric-value up">${escapeHtml(best.ticker)}</span>
      <span class="metric-label">strongest, ${formatPercent(best.stats.periodPercent)}</span>
    </div>
    <div class="metric">
      <span class="metric-value down">${escapeHtml(worst.ticker)}</span>
      <span class="metric-label">weakest, ${formatPercent(worst.stats.periodPercent)}</span>
    </div>
  `;
}

function paintSectorStatus(sector, panel) {
  const status = panel.querySelector(".sector-status");
  if (!status) return;

  const symbols = [...new Set(sector.stocks.map((s) => s.ticker))];
  const loaded = symbols.filter((symbol) => seriesBySymbol.has(symbol));

  if (!loaded.length) {
    status.textContent = "Prices unavailable — showing last recorded figures";
    status.dataset.state = "offline";
    return;
  }

  // The most recent close in this sector, e.g. "Closing prices, Nov 10".
  const latest = Math.max(...loaded.map((symbol) => {
    const points = seriesBySymbol.get(symbol).points;
    return points[points.length - 1].t;
  }));
  const missing = symbols.length - loaded.length;

  status.textContent = `Closing prices, ${formatDate(latest, false)}` +
    (missing ? ` \u00b7 ${missing} of ${symbols.length} unavailable` : "");
  status.dataset.state = missing ? "partial" : "live";
}

function paintSector(sector) {
  const panel = document.querySelector(`.sector-panel[data-sector="${sector.id}"]`);
  if (!panel) return;
  panel.querySelectorAll(".stock-card").forEach((card) => {
    const series = seriesBySymbol.get(card.dataset.symbol);
    if (series) paintCard(card, series, activeRange);
    else markCardOffline(card);
  });
  paintSectorSummary(sector, panel);
  paintSectorStatus(sector, panel);
}

/* ------------------------------------------------------------
   Page assembly
   ------------------------------------------------------------ */

function renderCircuit() {
  const tabWrap = document.getElementById("circuitTabs");
  const panelWrap = document.getElementById("circuitPanels");
  if (!tabWrap || !panelWrap) return;

  tabWrap.innerHTML = "";
  panelWrap.innerHTML = "";

  CIRCUIT_DATA.forEach((sector, i) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.className = "tab" + (i === 0 ? " active" : "");
    tab.dataset.target = sector.id;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-selected", String(i === 0));
    tab.innerHTML = `
      <span class="tab-icon" aria-hidden="true">${sector.icon}</span>
      <span class="tab-label">${escapeHtml(sector.label)}</span>
      <span class="tab-count">${sector.stocks.length}</span>
    `;
    tabWrap.appendChild(tab);

    const panel = document.createElement("section");
    panel.className = "sector-panel" + (i === 0 ? " active" : "");
    panel.dataset.sector = sector.id;
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-label", sector.label);

    panel.innerHTML = `
      <div class="sector-summary">
        <p class="sector-read">${escapeHtml(sector.read)}</p>
        <div class="sector-metrics">
          <div class="metric">
            <span class="metric-value metric-muted">—</span>
            <span class="metric-label">loading prices</span>
          </div>
        </div>
      </div>
      <div class="sector-controls">
        <div class="range-switch" role="group" aria-label="Chart range">
          ${RANGES.map((r) => `<button type="button" class="range-btn${r.id === activeRange ? " active" : ""}" data-range="${r.id}">${r.label}</button>`).join("")}
        </div>
        <span class="sector-status" data-state="loading">Loading prices</span>
      </div>
      <div class="stock-grid"></div>
    `;

    const grid = panel.querySelector(".stock-grid");
    sector.stocks.forEach((stock, index) => grid.appendChild(buildCard(stock, sector.id, index)));
    panelWrap.appendChild(panel);
  });

  const tabs = [...tabWrap.querySelectorAll(".tab")];
  const panels = [...panelWrap.querySelectorAll(".sector-panel")];

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle("active", on);
        t.setAttribute("aria-selected", String(on));
      });
      panels.forEach((p) => p.classList.toggle("active", p.dataset.sector === tab.dataset.target));
    });
  });

  panelWrap.addEventListener("click", (event) => {
    const button = event.target.closest(".range-btn");
    if (!button) return;
    activeRange = button.dataset.range;
    panelWrap.querySelectorAll(".range-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.range === activeRange);
    });
    CIRCUIT_DATA.forEach(paintSector);
  });

  loadPrices().then(() => CIRCUIT_DATA.forEach(paintSector));
}

document.addEventListener("DOMContentLoaded", renderCircuit);