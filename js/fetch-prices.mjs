/**
 * Fetches daily closing prices for the Circuit watchlist and writes
 * them to data/prices.json. Runs on your own machine (or later on
 * GitHub) — never in the browser, so CORS doesn't apply.
 *
 *   node scripts/fetch-prices.mjs                 # full run
 *   node scripts/fetch-prices.mjs --test CEG      # one symbol, verbose
 *
 * WHEN TO RUN IT: any time. The script keeps only *completed* trading
 * sessions — if a market is still trading (or hasn't opened yet) when
 * it runs, that day's partial bar is left out. So whether it runs at
 * 6 PM, at midnight or the next morning, the page shows each stock's
 * last official close.
 *
 * SOURCES, tried in order per symbol:
 *   1. Twelve Data   — only if TWELVE_DATA_KEY is set. The free plan covers
 *                      US listings only and is licensed for non-display use,
 *                      so it is not cleared for a public page.
 *   2. Yahoo Finance — free, no key, unofficial; gated behind a session cookie.
 *   3. Stooq         — free CSV, no key, limited market coverage.
 *
 * ON HTTP 429 FROM YAHOO: that is their anti-bot gate, not a volume
 * limit. This script performs the cookie + crumb handshake Yahoo's own
 * site does. If it still fails, the IP is likely blocked — see README.
 */

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const WATCHLIST = resolve(ROOT, "js/circuit.js");
const OUTPUT = resolve(ROOT, "data/prices.json");

const DELAY_MS = 400;
const RETRIES = 3;
const MAX_POINTS = 260;

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36";

const args = process.argv.slice(2);
const testIndex = args.indexOf("--test");
const TEST_SYMBOL = testIndex >= 0 ? args[testIndex + 1] : null;
const VERBOSE = Boolean(TEST_SYMBOL) || args.includes("--verbose");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => VERBOSE && console.log("   ", ...a);

/** An error that retrying won't fix, so the source is abandoned at once. */
function fatal(message) {
  const error = new Error(message);
  error.fatal = true;
  return error;
}

/* ================================================================
   Watchlist
   ================================================================ */

async function readWatchlist() {
  const source = await readFile(WATCHLIST, "utf8");
  const tickers = [...source.matchAll(/ticker:\s*"([^"]+)"/g)].map((m) => m[1]);
  const unique = [...new Set(tickers)];
  if (!unique.length) throw new Error(`No tickers found in ${WATCHLIST}`);
  return unique;
}

function toSeries(symbol, meta, stamps, closes, source) {
  const t = [];
  const c = [];
  for (let i = 0; i < closes.length; i += 1) {
    const close = Number(closes[i]);
    const stamp = Number(stamps[i]);
    if (Number.isFinite(close) && Number.isFinite(stamp)) {
      t.push(stamp);
      c.push(Math.round(close * 100) / 100);
    }
  }
  if (c.length < 2) throw fatal("fewer than 2 usable closes");
  return {
    symbol,
    exchange: meta.exchange || null,
    currency: meta.currency || null,
    source,
    t: t.slice(-MAX_POINTS),
    c: c.slice(-MAX_POINTS),
  };
}

/* ================================================================
   Completed sessions only

   Keys are Yahoo suffixes ("" is a US listing). Times are local
   exchange time, so the time zone takes care of daylight saving.
   SETTLE_MIN waits a little past the bell so the official closing
   price (after the closing auction) is the one recorded.
   ================================================================ */

const MARKETS = {
  "": { tz: "America/New_York", close: "16:00" },
  L:  { tz: "Europe/London",    close: "16:30" },
  DE: { tz: "Europe/Berlin",    close: "17:30" },
  PA: { tz: "Europe/Paris",     close: "17:30" },
  SW: { tz: "Europe/Zurich",    close: "17:30" },
  T:  { tz: "Asia/Tokyo",       close: "15:30" },
  KS: { tz: "Asia/Seoul",       close: "15:30" },
  HK: { tz: "Asia/Hong_Kong",   close: "16:00" },
};
const SETTLE_MIN = 30;

const suffixOf = (symbol) => (symbol.split(".")[1] || "").toUpperCase();

function minutesOf(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

/** Today's date and time on the exchange's own clock. */
function marketClock(symbol, now) {
  const market = MARKETS[suffixOf(symbol)];
  if (!market) return null;

  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: market.tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const part = (type) => parts.find((p) => p.type === type)?.value;

  return {
    today: `${part("year")}-${part("month")}-${part("day")}`,
    weekend: part("weekday") === "Sat" || part("weekday") === "Sun",
    minutes: Number(part("hour")) * 60 + Number(part("minute")),
    settled: minutesOf(market.close) + SETTLE_MIN,
  };
}

// For every market on this list, a daily bar's UTC date is its trading
// date: Yahoo stamps bars at the session open, Stooq and Twelve Data at
// midnight UTC, and all of those fall on the same calendar day.
const tradingDay = (seconds) => new Date(seconds * 1000).toISOString().slice(0, 10);

/**
 * Drops today's bar if that session hasn't finished yet, so the last
 * point is always an official close.
 */
function keepCompletedSessions(symbol, series, now = new Date()) {
  const clock = marketClock(symbol, now);
  if (!clock || clock.weekend || clock.minutes >= clock.settled) return series;

  const lastDay = tradingDay(series.t[series.t.length - 1]);
  if (lastDay !== clock.today || series.c.length < 3) return series;

  return { ...series, t: series.t.slice(0, -1), c: series.c.slice(0, -1) };
}

/* ================================================================
   Yahoo Finance

   Yahoo's chart endpoint rejects cookieless clients with 429. The
   browser gets a cookie from fc.yahoo.com, then exchanges it for a
   "crumb" token. Replicating that is usually enough.
   ================================================================ */

let yahooSession = null;

async function getYahooSession() {
  if (yahooSession) return yahooSession;

  log("Yahoo: requesting session cookie");
  const seed = await fetch("https://fc.yahoo.com", {
    headers: { "User-Agent": UA },
    redirect: "manual",
  });

  // fc.yahoo.com answers 404 by design; the Set-Cookie header is the point.
  const raw = seed.headers.getSetCookie?.() || [];
  const cookie = raw.map((c) => c.split(";")[0]).join("; ");
  if (!cookie) throw new Error("Yahoo returned no session cookie");
  log(`Yahoo: cookie acquired (${raw.length} values)`);

  log("Yahoo: requesting crumb");
  const crumbResponse = await fetch(
    "https://query2.finance.yahoo.com/v1/test/getcrumb",
    { headers: { "User-Agent": UA, Cookie: cookie, Accept: "*/*" } }
  );
  if (!crumbResponse.ok) throw new Error(`crumb request HTTP ${crumbResponse.status}`);

  const crumb = (await crumbResponse.text()).trim();
  if (!crumb || crumb.includes("<")) throw new Error("crumb response was not a token");
  log(`Yahoo: crumb acquired (${crumb.slice(0, 6)}…)`);

  yahooSession = { cookie, crumb };
  return yahooSession;
}

async function fetchYahoo(symbol) {
  const { cookie, crumb } = await getYahooSession();

  const url =
    `https://query2.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}` +
    `?range=1y&interval=1d&crumb=${encodeURIComponent(crumb)}`;

  const response = await fetch(url, {
    headers: {
      "User-Agent": UA,
      Cookie: cookie,
      Accept: "application/json,text/plain,*/*",
      "Accept-Language": "en-US,en;q=0.9",
      Referer: "https://finance.yahoo.com/",
    },
  });

  if (response.status === 429) {
    yahooSession = null; // force a fresh handshake next time
    throw new Error("HTTP 429 (anti-bot gate; see README)");
  }
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const result = (await response.json())?.chart?.result?.[0];
  if (!result?.meta) throw new Error("no chart metadata in response");

  return toSeries(
    symbol,
    {
      exchange: result.meta.fullExchangeName || result.meta.exchangeName,
      currency: result.meta.currency,
    },
    result.timestamp || [],
    result.indicators?.quote?.[0]?.close || [],
    "yahoo"
  );
}

/* ================================================================
   Stooq — free CSV, no key

   Stooq uses its own market suffixes. Anything not mapped here has no
   Stooq equivalent we can rely on, so it's skipped rather than guessed.
   ================================================================ */

const STOOQ_MARKET = {
  "": "us", DE: "de", PA: "fr", L: "uk", T: "jp", HK: "hk", MI: "it", AS: "nl",
};

function toStooqSymbol(symbol) {
  const [base, suffix = ""] = symbol.split(".");
  const market = STOOQ_MARKET[suffix.toUpperCase()];
  if (!market) throw fatal(`no Stooq market for ".${suffix}"`);
  return `${base.toLowerCase()}.${market}`;
}

async function fetchStooq(symbol) {
  const stooqSymbol = toStooqSymbol(symbol);
  const response = await fetch(`https://stooq.com/q/d/l/?s=${stooqSymbol}&i=d`, {
    headers: { "User-Agent": UA },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const body = (await response.text()).trim();
  if (/exceeded|limit/i.test(body.slice(0, 120))) throw fatal("daily hit limit reached");
  if (body.startsWith("<") || !body.includes("Date")) throw new Error("no CSV returned");

  const rows = body.split("\n").slice(1).filter(Boolean);
  if (rows.length < 2) throw new Error("empty CSV");

  const stamps = [];
  const closes = [];
  for (const row of rows.slice(-MAX_POINTS)) {
    const [date, , , , close] = row.split(",");
    stamps.push(Math.floor(new Date(`${date}T00:00:00Z`).getTime() / 1000));
    closes.push(close);
  }
  return toSeries(symbol, { currency: null }, stamps, closes, "stooq");
}

/* ================================================================
   Twelve Data — used first when TWELVE_DATA_KEY is set

   Free plan: 8 requests a minute, 800 a day, US listings only, and
   licensed for non-display use. Leave the key unset for a public page
   unless your plan includes external display.
   ================================================================ */

const TWELVE_KEY = process.env.TWELVE_DATA_KEY || "";

// Without pacing, every symbol after the eighth in a minute is rejected
// and quietly falls through to Yahoo. Raise this on a paid plan.
const TWELVE_PER_MINUTE = Number(process.env.TWELVE_DATA_PER_MINUTE) || 8;
const TWELVE_GAP_MS = Math.ceil(60000 / TWELVE_PER_MINUTE);
let twelveNextSlot = 0;

// Markets Twelve Data refused during this run, so later symbols there
// skip straight to Yahoo instead of spending credits on certain failures.
const twelveRefused = new Set();

const TWELVE_EXCHANGE = {
  DE: "XETR", PA: "Euronext", L: "LSE", T: "Tokyo",
  KS: "KRX", HK: "HKEX", SW: "SIX", MI: "MIL", AS: "Euronext",
};

async function fetchTwelveData(symbol) {
  const [base, suffix = ""] = symbol.split(".");
  const market = suffix.toUpperCase();
  if (twelveRefused.has("*") || twelveRefused.has(market)) {
    throw fatal("skipped — refused earlier in this run");
  }
  const exchange = TWELVE_EXCHANGE[market];

  const params = new URLSearchParams({
    symbol: base,
    interval: "1day",
    outputsize: String(MAX_POINTS),
    apikey: TWELVE_KEY,
  });
  if (exchange) params.set("exchange", exchange);

  const wait = twelveNextSlot - Date.now();
  if (wait > 0) await sleep(wait);
  twelveNextSlot = Date.now() + TWELVE_GAP_MS;

  const response = await fetch(`https://api.twelvedata.com/time_series?${params}`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const payload = await response.json();
  if (payload.status === "error") {
    const message = payload.message || "API error";
    if (payload.code === 429 && /day|daily/i.test(message)) {
      twelveRefused.add("*");
      throw fatal(message);
    }
    if (payload.code === 429) throw new Error(message); // per-minute limit: the retry waits
    if (market && (payload.code === 403 || /plan|upgrade|subscri/i.test(message))) {
      twelveRefused.add(market);
    }
    throw fatal(message);
  }
  if (!Array.isArray(payload.values)) throw new Error("no values in response");

  // Twelve Data returns newest first.
  const rows = [...payload.values].reverse();
  return toSeries(
    symbol,
    { exchange: payload.meta?.exchange, currency: payload.meta?.currency },
    rows.map((r) => Math.floor(new Date(`${r.datetime}T00:00:00Z`).getTime() / 1000)),
    rows.map((r) => r.close),
    "twelvedata"
  );
}

/* ================================================================
   Orchestration
   ================================================================ */

function sourcesFor() {
  const sources = [];
  if (TWELVE_KEY) sources.push({ name: "twelvedata", fn: fetchTwelveData });
  sources.push({ name: "yahoo", fn: fetchYahoo });
  sources.push({ name: "stooq", fn: fetchStooq });
  return sources;
}

async function fetchSymbol(symbol) {
  const problems = [];

  for (const source of sourcesFor()) {
    for (let attempt = 1; attempt <= RETRIES; attempt += 1) {
      try {
        log(`${source.name}: attempt ${attempt}`);
        const series = await source.fn(symbol);
        return keepCompletedSessions(symbol, series);
      } catch (error) {
        log(`${source.name}: ${error.message}`);
        if (attempt === RETRIES || error.fatal) {
          problems.push(`${source.name}: ${error.message}`);
          break;
        }
        await sleep(attempt * 1000);
      }
    }
  }

  throw new Error(problems.join(" | "));
}

async function runTest(symbol) {
  console.log(`Testing ${symbol}\n`);
  console.log(TWELVE_KEY ? "TWELVE_DATA_KEY is set\n" : "TWELVE_DATA_KEY not set — skipping Twelve Data\n");
  try {
    const series = await fetchSymbol(symbol);
    console.log(`\nOK via ${series.source}`);
    console.log(`  ${series.c.length} closes, currency ${series.currency || "unknown"}`);
    console.log(`  last completed close ${series.c.at(-1)} on ${tradingDay(series.t.at(-1))}`);
  } catch (error) {
    console.log(`\nAll sources failed:`);
    error.message.split(" | ").forEach((line) => console.log(`  ${line}`));
    process.exitCode = 1;
  }
}

async function main() {
  if (TEST_SYMBOL) return runTest(TEST_SYMBOL);

  const symbols = await readWatchlist();
  console.log(`Fetching ${symbols.length} symbols`);
  console.log(TWELVE_KEY ? "Primary source: Twelve Data\n" : "Primary source: Yahoo Finance\n");

  let previous = {};
  try {
    previous = JSON.parse(await readFile(OUTPUT, "utf8")).series || {};
  } catch {
    // First run.
  }

  const series = {};
  const failures = [];
  const reasons = new Map();

  for (const symbol of symbols) {
    try {
      const fresh = await fetchSymbol(symbol);
      series[symbol] = fresh;
      console.log(`  ok    ${symbol.padEnd(11)} close ${String(fresh.c.at(-1)).padEnd(10)} ${tradingDay(fresh.t.at(-1))} (${fresh.source})`);
    } catch (error) {
      failures.push(symbol);
      reasons.set(symbol, error.message);
      if (previous[symbol]) {
        series[symbol] = { ...previous[symbol], stale: true };
        console.log(`  stale ${symbol.padEnd(11)} kept previous data`);
      } else {
        console.log(`  FAIL  ${symbol.padEnd(11)} ${error.message}`);
      }
    }
    await sleep(DELAY_MS);
  }

  const fresh = symbols.length - failures.length;

  if (fresh === 0) {
    console.error("\nEvery symbol failed. First failure in detail:");
    console.error(`  ${failures[0]} → ${reasons.get(failures[0])}`);
    console.error("\nDiagnose one symbol with:  node scripts/fetch-prices.mjs --test " + failures[0]);
    console.error("prices.json left untouched.");
    process.exit(1);
  }

  await mkdir(dirname(OUTPUT), { recursive: true });
  await writeFile(OUTPUT, JSON.stringify({ updated: new Date().toISOString(), series }));

  const kb = (JSON.stringify(series).length / 1024).toFixed(0);
  console.log(`\n${fresh}/${symbols.length} fresh · ${kb} KB written to data/prices.json`);
  if (failures.length) {
    console.log(`Failed: ${failures.join(", ")}`);
    console.log(`Example reason — ${failures[0]}: ${reasons.get(failures[0])}`);
  }
}

main().catch((error) => {
  console.error(`\nfetch-prices failed: ${error.message}`);
  process.exit(1);
});
