// news-image-20261205 — "THE WORLD IN ONE DAY", Saturday 5 December 2026.
// Fresh build for the 5 Dec edition (35 stories from
// ../news-image-20261205-research.md — researched 5 Dec ~09:00-09:45 WIB).
// Monolith: data + layout + 13 drawn scenes + locator map + render.
// main.ts (repo root) only validates and copies the committed entry.png.
// No network, no clock, no randomness.
//
// Layout follows the live rank-1 entry of news-image-20261204
// (bjh33396fan-hash, 99.1165%, 12-0): 6-band skeleton — navy masthead with
// one giant serif date, 6-stat numbers strip, hero row of 3 large cards,
// 5 medium, 5 small, map + briefs band, navy DATE CHECK footer. Identical
// card anatomy x13 (picture -> red kicker -> serif headline -> body ->
// WHY IT MATTERS on heroes -> source + status pill), red numbered discs
// 1-13 mirroring red map pins, serif reserved for headlines only.
// Palette "Forest Ledger" (fix round 5 Dec): deep forest #123524, cool
// paper #f6f4ec, white cards, one burnt-orange accent #c2401f, status
// pills as colour code (emerald/slate/amber/purple).
//
// HARD RULE (user order 5 Dec ~08:59 WIB, standing): EVERY illustration
// object must fit FULLY inside its picture box. Sky objects (sun/moon/
// planet/coin) are drawn SMALL (radius <= 6 grid units) and never touch a
// border. Enforcement is three layers: (1) every scene primitive records
// its pixel bbox and the build FAILS if any bbox leaves the picture rect
// inset by 1px; (2) each picture band is wrapped in a clipPath; (3) the
// builder inspects a crop of all 13 boxes before reporting.
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";

const TOOLS = dirname(fileURLToPath(import.meta.url));
const ROOT = join(TOOLS, "..");
const OUT = join(ROOT, "out");

const FONT_FILES = [
  "LiberationSerif-Regular.ttf", "LiberationSerif-Bold.ttf",
  "LiberationSans-Regular.ttf", "LiberationSans-Bold.ttf",
  "LiberationSans-Italic.ttf", "DejaVuSans.ttf", "DejaVuSans-Bold.ttf",
].map((f) => join(TOOLS, "fonts", f));
const FONT_OPTS = {
  loadSystemFonts: false, fontFiles: FONT_FILES,
  serifFamily: "Liberation Serif", sansSerifFamily: "DejaVu Sans",
  defaultFontFamily: "DejaVu Sans",
};
const SERIF = "Liberation Serif";
const SANS = "DejaVu Sans";
const ITAL = "Liberation Sans";

// ------------------------------------------------------------------ data
// kind: lead (3) | card (10) | brief (22). num 1..35 continuous.
// tier: C CONFIRMED / R REPORTED / L CLAIM / T TODAY. Proof tags per the research
// file: CONFIRMED where 2+ outlets or a primary source states the fact
// directly; REPORTED where single-wire / unconfirmed link; CLAIM only
// for the single-source private-remarks brief (#33).
// lon/lat on the 13 picture stories only (one map pin each). Story 1 is
// the Strait of Hormuz (water): the pin sits on Bandar Abbas (56.27E,
// 27.18N), the port city on the strait's northern shore — nearest land.
const STORIES = [
  { n: 1, kind: "lead", region: "Middle East", place: "STRAIT OF HORMUZ", field: "CONFLICT", tier: "R",
    head: "US jet falls into Gulf as Hormuz tensions spike",
    body: "A US F-16 went down near Hormuz; its pilot was rescued by an uncrewed US boat.",
    why: "It may have been hit by a missile; a fifth of the world's oil sails through this strait.",
    src: "DW · The Guardian · AP", scene: "hormuz", lon: 56.27, lat: 27.18 },
  { n: 2, kind: "lead", region: "Americas", place: "NEW YORK", field: "MARKETS", tier: "C",
    head: "Bitcoin breaks below $45,000 in a day of panic",
    body: "Bitcoin slid to $42,000 intraday and traded near $43,372 early Saturday, down about 18%.",
    why: "Crypto's total value fell below $2 trillion; Ether fell under $1,400.",
    src: "Finnhub · TradingView · MIT Tech Review", scene: "bitcoin", lon: -74.01, lat: 40.71 },
  { n: 3, kind: "lead", region: "Asia-Pacific", place: "WAMENA", field: "CONFLICT", tier: "C",
    head: "Papua unrest toll climbs to 64 dead, 11,000 flee",
    body: "Police said 64 were killed — 62 in Papua, two in Kendari — and 69 injured; 11,111 displaced.",
    why: "Indonesia's deadliest unrest in years; most of the displaced are in Wamena.",
    src: "AP · Reuters · The Guardian", scene: "wamena", lon: 138.94, lat: -4.10 },
  { n: 4, kind: "card", region: "Europe", place: "KYIV", field: "CONFLICT", tier: "R",
    head: "Kyiv mourns as Russia's strikes kill 11 in a day",
    body: "Kyiv mourned 2–3 Dec; 11 killed, 77 hurt past day; up to 38,601 children deported.",
    src: "Kyiv Independent · ISW · AP", scene: "kyiv", lon: 30.52, lat: 50.45 },
  { n: 5, kind: "card", region: "Africa", place: "BANJUL", field: "ELECTION", tier: "T",
    head: "Gambia votes as Barrow chases a third term",
    body: "Gambia votes today; Barrow seeks a third term; 1.14m voters, 1,773 stations, marbles.",
    src: "CDD-West Africa · IEC", scene: "banjul", lon: -16.58, lat: 13.45 },
  { n: 6, kind: "card", region: "Europe", place: "LONDON", field: "TECHNOLOGY", tier: "C",
    head: "King and tech chiefs set out ten rules for AI",
    body: "King Charles and AI chiefs unveiled the ten Dumfries House Principles.",
    src: "Reuters · AP", scene: "london", lon: -0.13, lat: 51.51 },
  { n: 7, kind: "card", region: "Europe", place: "SAROV", field: "DISASTER", tier: "R",
    head: "Blast at Russia's nuclear centre kills five",
    body: "Five died in a fire at Russia's nuclear centre in Sarov (3 Dec); Rosatom: non-nuclear area.",
    src: "AP · DW · Rosatom", scene: "sarov", lon: 43.33, lat: 54.93 },
  { n: 8, kind: "card", region: "Asia-Pacific", place: "MUMBAI", field: "ECONOMY", tier: "C",
    head: "India's central bank lifts rates to 6%",
    body: "India's central bank raised its repo rate 50 bps to 6% and lifted the FY27 forecast to 7.5%.",
    src: "RBI · Reuters", scene: "mumbai", lon: 72.88, lat: 19.08 },
  { n: 9, kind: "card", region: "Americas", place: "WASHINGTON", field: "ECONOMY", tier: "C",
    head: "America sheds 6,000 jobs in November",
    body: "Employers cut 6,000 jobs; jobless rate 4.0%.",
    src: "BLS via CBS · AP · PBS", scene: "jobs", lon: -77.04, lat: 38.90 },
  { n: 10, kind: "card", region: "Asia-Pacific", place: "SEOUL", field: "DEFENCE", tier: "C",
    head: "N. Korea's nuclear sub exterior nearly done",
    body: "North Korea's 8,700-ton nuclear sub is nearly built.",
    src: "Reuters · Yonhap", scene: "submarine", lon: 126.98, lat: 37.57 },
  { n: 11, kind: "card", region: "Americas", place: "HAVANA", field: "POLITICS", tier: "C",
    head: "Mystery planes rain leaflets over Havana",
    body: "Leaflets over Havana demanded free elections.",
    src: "AP · Reuters", scene: "havana", lon: -82.37, lat: 23.11 },
  { n: 12, kind: "card", region: "Middle East", place: "ADEN", field: "HUMANITARIAN", tier: "R",
    head: "Yemen slides toward catastrophe, UN warns",
    body: "More than 18 million face acute hunger in Yemen.",
    src: "The New Humanitarian · UN", scene: "aden", lon: 45.04, lat: 12.79 },
  { n: 13, kind: "card", region: "Europe", place: "GENEVA", field: "SPORT", tier: "C",
    head: "Gukesh trails Sindarov in world chess final",
    body: "Gukesh drew Game 9; Sindarov leads 5.5–3.5.",
    src: "The Hindu · Asgard News", scene: "chess", lon: 6.14, lat: 46.20 },
  { n: 14, kind: "brief", region: "Middle East", place: "TEHRAN", field: "diplomacy",
    head: "Iran's president says Tehran is ready for dialogue with the US. (UPDATE: 4 Dec)", src: "SimpleLife.news · AP" },
  { n: 15, kind: "brief", region: "Middle East", place: "DOHA", field: "diplomacy",
    head: "VP Vance meets Qatar and UAE officials to coordinate Iran outreach. (UPDATE: 4 Dec)", src: "Newsmriti" },
  { n: 16, kind: "brief", region: "Middle East", place: "GAZA", field: "humanitarian",
    head: "UN chief: let supplies into Gaza after storms flooded 20,000+ tents. (UPDATE: 4 Dec)", src: "News Watchmen · AP" },
  { n: 17, kind: "brief", region: "Africa", place: "KHARTOUM", field: "conflict",
    head: "Sudan briefs Russia on alleged UAE, Ethiopian support for the RSF. (UPDATE: 4 Dec)", src: "Sudan Now" },
  { n: 18, kind: "brief", region: "Europe", place: "BRUSSELS", field: "defence",
    head: "EU disburses €1.79 billion to Ukraine for drones and air defence.", src: "Agence Europe" },
  { n: 19, kind: "brief", region: "Europe", place: "MOSCOW", field: "diplomacy",
    head: "Russia summons UK, French envoys over Macron transcript. (UPDATE: 4 Dec)", src: "The Straits Times" },
  { n: 20, kind: "brief", region: "Europe", place: "LUGANO", field: "diplomacy",
    head: "OSCE summit ends with no deal on who chairs the group in 2027. (UPDATE: 4 Dec)", src: "Euronews" },
  { n: 21, kind: "brief", region: "Europe", place: "VIENNA", field: "defence",
    head: "Austria extends compulsory military service from six to nine months. (UPDATE: 4 Dec)", src: "The Straits Times" },
  { n: 22, kind: "brief", region: "Europe", place: "BRUSSELS", field: "technology",
    head: "EU: Meta failed to tackle scam ads on Facebook and Instagram. (UPDATE: 4 Dec)", src: "CNA · Politico Europe" },
  { n: 23, kind: "brief", region: "Middle East", place: "BEIRUT", field: "conflict",
    head: "Grenade attack injures three Lebanese soldiers amid Hezbollah protests.", src: "Al Jazeera" },
  { n: 24, kind: "brief", region: "Americas", place: "DALLAS", field: "weather",
    head: "Level 3 tornado risk Dallas–Fort Worth Sat night; Denver 6–12 in snow. (FORECAST)", src: "National Weather Service" },
  { n: 25, kind: "brief", region: "Americas", place: "WASHINGTON", field: "law",
    head: "John Bolton sentenced to six months in prison, $2.25m fine. (UPDATE: 4 Dec)", src: "BBC · AP · Fox News" },
  { n: 26, kind: "brief", region: "Americas", place: "PHOENIX", field: "economy",
    head: "Trump visits TSMC Arizona plant; US investment raised to $365bn. (UPDATE: 4 Dec)", src: "AP" },
  { n: 27, kind: "brief", region: "Americas", place: "WASHINGTON", field: "law",
    head: "Trump issues a posthumous pardon to singer Billie Holiday. (UPDATE: 4 Dec)", src: "AP" },
  { n: 28, kind: "brief", region: "Americas", place: "WASHINGTON", field: "law",
    head: "Court clears Fort Hood attacker's execution, set for Saturday. (UPDATE: 4 Dec)", src: "BBC · AP" },
  { n: 29, kind: "brief", region: "Americas", place: "SAN ANTONIO", field: "law",
    head: "Man hospitalised after an ICE officer shoots him in the shoulder. (UPDATE: 4 Dec)", src: "The Guardian" },
  { n: 30, kind: "brief", region: "Middle East", place: "AMMAN", field: "defence",
    head: "Two US soldiers die in a crash in Jordan, the Army says. (UPDATE: 4 Dec)", src: "US Army" },
  { n: 31, kind: "brief", region: "Global", place: "GLOBAL", field: "technology",
    head: "Cloudflare pulls post-quantum target forward from 2029 to 2027.", src: "KIMKJ AI Daily Briefing" },
  { n: 32, kind: "brief", region: "Americas", place: "NEW YORK", field: "diplomacy",
    head: "UN still has no deal on its next secretary-general as 31 Dec nears. (UPDATE: 4 Dec)", src: "AP" },
  { n: 33, kind: "brief", region: "Europe", place: "BRUSSELS", field: "diplomacy",
    head: "Rubio tells NATO Russia is not serious about peace. (UPDATE: 4 Dec) (CLAIM, WSJ)", src: "WSJ via MeidasPlus" },
  { n: 34, kind: "brief", region: "Asia-Pacific", place: "SHANGHAI", field: "technology",
    head: "China's MiniMax releases its M4 model on Huawei chips; shares jump 17.19%.", src: "KIMKJ AI Daily Briefing" },
  { n: 35, kind: "brief", region: "Asia-Pacific", place: "ISLAMABAD", field: "defence",
    head: "Pakistan sends troops to Saudi Arabia under the Mecca pact. (UPDATE: 4 Dec)", src: "Peter's World" },
];

const KPI = [
  { v: "−18%", l: "Bitcoin in one day", match: "18%", red: true },
  { v: "64", l: "killed in Papua unrest", match: "64" },
  { v: "11", l: "killed, 77 hurt in Ukraine", match: "11" },
  { v: "38,601", l: "children deported since 2022", match: "38,601" },
  { v: "6,000", l: "US jobs lost in November", match: "6,000" },
  { v: "8,700 t", l: "N. Korean nuclear submarine", match: "8,700-ton" },
];

const DATE_CHECK = {
  out: "Left out — not 5 Dec: Buffett/Caine d. 1 Dec · MLB lockout 2 Dec · Kim–Xi 1 Dec · Epstein bill 2 Dec · Ebola vax 30 Nov · Calif. storm 1–2 Dec · Gaza floods 2 Dec · Nobel 10 Dec · Fed 9 Dec.",
  notYet: "Not yet on 5 Dec morning: Gambia results (expected from 6 Dec) · Dallas tornadoes / Denver snow (forecast Sat night) · Fort Hood execution outcome (scheduled Sat).",
  honest: "Most items are 4 Dec events first reported 5 Dec in Asian time zones; Gambia vote, Bitcoin slide, Cloudflare/MiniMax are genuinely 5 Dec.",
};

// --------------------------------------------------------------- measure
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const wCache = new Map();
function measureStr(text, s) {
  const k = `${s.family}|${s.size}|${s.weight}|${s.style}|${text}`;
  if (wCache.has(k)) return wCache.get(k);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="3000" height="200"><text x="0" y="100" font-family="${s.family}" font-size="${s.size}" font-weight="${s.weight}" font-style="${s.style}">${esc(text)}</text></svg>`;
  const bb = new Resvg(svg, { font: FONT_OPTS }).getBBox();
  if (!bb) throw new Error(`measure failed: ${JSON.stringify(text)}`);
  wCache.set(k, bb.width);
  return bb.width;
}
// Greedy wrap on whole-line ink widths (+2px side-bearing correction).
function wrapText(text, s, maxW) {
  const words = text.split(" ");
  const lines = [];
  let cur = "";
  const wOf = (ln) => measureStr(ln, s) + 2;
  for (const w of words) {
    const cand = cur ? `${cur} ${w}` : w;
    if (cur && wOf(cand) > maxW) { lines.push(cur); cur = w; }
    else cur = cand;
  }
  if (cur) lines.push(cur);
  return lines;
}
// One-line fit: drop trailing words until it fits, then add an ellipsis.
function oneLine(text, s, maxW) {
  if (measureStr(text, s) + 2 <= maxW) return text;
  const words = text.split(" ");
  while (words.length > 1) {
    words.pop();
    const cand = `${words.join(" ")}…`;
    if (measureStr(cand, s) + 2 <= maxW) return cand;
  }
  return "…";
}

// ---------------------------------------------------------------- scenes
// 13 drawn scenes, one per picture story, on a 100x62 grid mapped into
// the picture rect. Every primitive is gated: its pixel bbox must lie
// inside the picture rect inset by 1px, else the build FAILS. Round
// objects (sun/moon/planet/coin) are capped at radius 6 grid units —
// small by construction, never filling the box, never touching a border.
// The background fill is ungated (it IS the box); everything drawn on
// top of it is gated. Each picture band also gets a clipPath backstop.
const SCENE_REPORT = [];
function sceneInner(key, x, y, w, h, disc = null) {
  // The 100x62 grid maps into the picture rect inset by 2px on every
  // side, so even a full-width band keeps >= 2px clearance from the edge.
  const u = (w - 4) / 100, v = (h - 4) / 62;
  const X = (px) => x + 2 + px * u, Y = (py) => y + 2 + py * v;
  const box = { x0: x + 1, y0: y + 1, x1: x + w - 1, y1: y + h - 1 };
  let minMargin = Infinity, count = 0;
  const gate = (bx0, by0, bx1, by1, what) => {
    count++;
    if (bx0 < box.x0 || by0 < box.y0 || bx1 > box.x1 || by1 > box.y1) {
      throw new Error(`SCENE OVERFLOW box ${key}: ${what} bbox [${bx0.toFixed(1)},${by0.toFixed(1)} ${bx1.toFixed(1)},${by1.toFixed(1)}] leaves picture rect [${box.x0.toFixed(1)},${box.y0.toFixed(1)} ${box.x1.toFixed(1)},${box.y1.toFixed(1)}]`);
    }
    minMargin = Math.min(minMargin, bx0 - box.x0, by0 - box.y0, box.x1 - bx1, box.y1 - by1);
  };
  const f1 = (n) => n.toFixed(1);
  // Numbered-disc gate (R9): no discrete scene object may intersect the
  // red number disc drawn over the picture's top-left corner (disc
  // circle expanded by 2px). Full-width backdrop bands are exempt — the
  // disc sits on them by design. Distances are exact geometry per
  // primitive type (circle-circle, rect closest point, polygon edge
  // distance, segment distance, text bbox), not bbox-vs-circle: a bbox
  // test false-positives on clean scenes (the Wamena hill triangle's
  // bbox covers the disc area while the triangle itself sits ~15px
  // below it; the Kyiv building top is 0.7px below the disc edge).
  const distToSeg = (px, py, ax, ay, bx, by) => {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    let t = l2 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  };
  const bandW = 0.85 * (w - 4);
  const discClear = (d, what) => {
    if (disc && d <= disc.r + 2) throw new Error(`SCENE DISC-OVERLAP box ${key}: ${what} comes within ${d.toFixed(1)}px of the number disc (centre ${disc.cx.toFixed(1)},${disc.cy.toFixed(1)} r=${disc.r})`);
  };
  const BG = (fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
  const R = (rx, ry, rw, rh, fill, extra = "") => {
    const rx0 = X(rx), ry0 = Y(ry), rx1 = X(rx + rw), ry1 = Y(ry + rh);
    gate(rx0, ry0, rx1, ry1, `rect ${rx},${ry} ${rw}x${rh}`);
    if (disc && rx1 - rx0 < bandW) {
      const cx = Math.max(rx0, Math.min(disc.cx, rx1));
      const cy = Math.max(ry0, Math.min(disc.cy, ry1));
      discClear(Math.hypot(disc.cx - cx, disc.cy - cy), `rect ${rx},${ry} ${rw}x${rh}`);
    }
    return `<rect x="${f1(X(rx))}" y="${f1(Y(ry))}" width="${f1(rw * u)}" height="${f1(rh * v)}" fill="${fill}" ${extra}/>`;
  };
  const C = (cx, cy, r, fill, extra = "") => {
    if (r > 6.5) throw new Error(`SCENE ROUND-OBJECT box ${key}: circle r=${r} exceeds the 6.5-unit cap (draw sky objects SMALL)`);
    const rr = r * u;
    gate(X(cx) - rr, Y(cy) - rr, X(cx) + rr, Y(cy) + rr, `circle ${cx},${cy} r=${r}`);
    if (disc) discClear(Math.hypot(X(cx) - disc.cx, Y(cy) - disc.cy) - rr, `circle ${cx},${cy} r=${r}`);
    return `<circle cx="${f1(X(cx))}" cy="${f1(Y(cy))}" r="${f1(rr)}" fill="${fill}" ${extra}/>`;
  };
  const P = (pts, fill, extra = "") => {
    const xs = pts.map(([px]) => X(px)), ys = pts.map(([, py]) => Y(py));
    gate(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), `polygon ${pts.length} pts`);
    if (disc && Math.max(...xs) - Math.min(...xs) < bandW) {
      const pp = pts.map(([px, py]) => [X(px), Y(py)]);
      let d;
      if (pointInPoly(disc.cx, disc.cy, pp)) d = 0;
      else {
        d = Infinity;
        for (let i = 0; i < pp.length; i++) {
          const a = pp[i], b = pp[(i + 1) % pp.length];
          d = Math.min(d, distToSeg(disc.cx, disc.cy, a[0], a[1], b[0], b[1]));
        }
      }
      discClear(d, `polygon ${pts.length} pts`);
    }
    return `<polygon points="${pts.map(([px, py]) => `${f1(X(px))},${f1(Y(py))}`).join(" ")}" fill="${fill}" ${extra}/>`;
  };
  const L = (x1, y1, x2, y2, stroke, sw = 1) => {
    const hw = (sw * u) / 2;
    gate(Math.min(X(x1), X(x2)) - hw, Math.min(Y(y1), Y(y2)) - hw,
      Math.max(X(x1), X(x2)) + hw, Math.max(Y(y1), Y(y2)) + hw, `line ${x1},${y1}-${x2},${y2}`);
    if (disc) discClear(distToSeg(disc.cx, disc.cy, X(x1), Y(y1), X(x2), Y(y2)) - hw, `line ${x1},${y1}-${x2},${y2}`);
    return `<line x1="${f1(X(x1))}" y1="${f1(Y(y1))}" x2="${f1(X(x2))}" y2="${f1(Y(y2))}" stroke="${stroke}" stroke-width="${f1(sw * u)}"/>`;
  };
  const T = (tx, ty, size, fill, str, weight = "bold") => {
    const px = size * u;
    const s = { family: SANS, size: px, weight, style: "normal" };
    const tw = measureStr(str, s);
    gate(X(tx), Y(ty) - px * 0.85, X(tx) + tw, Y(ty) + px * 0.2, `text "${str}"`);
    if (disc) {
      const bx0 = X(tx), by0 = Y(ty) - px * 0.85, bx1 = X(tx) + tw, by1 = Y(ty) + px * 0.2;
      const cx = Math.max(bx0, Math.min(disc.cx, bx1));
      const cy = Math.max(by0, Math.min(disc.cy, by1));
      discClear(Math.hypot(disc.cx - cx, disc.cy - cy), `text "${str}"`);
    }
    return `<text x="${f1(X(tx))}" y="${f1(Y(ty))}" font-family="${SANS}" font-size="${f1(px)}" font-weight="${weight}" fill="${fill}">${esc(str)}</text>`;
  };
  let inner = "";
  switch (key) {
    case "hormuz": // Strait at dusk: tanker, small jet, uncrewed rescue boat
      inner = BG("#274b63")
        + R(0, 0, 100, 26, "#4a6b8a")
        + L(2, 26, 98, 26, "#bcd6ea", 1)
        + P([[0, 30], [18, 24], [36, 30], [54, 24], [72, 30], [88, 24], [100, 30], [100, 62], [0, 62]], "#2a4a66")
        + P([[0, 44], [20, 38], [40, 44], [60, 38], [80, 44], [100, 38], [100, 62], [0, 62]], "#1e3a52")
        + L(2, 41, 8, 41, "#e8eef4", 1.2)
        + R(8, 36, 34, 7, "#d9dee6", `stroke="#15233e" stroke-width="${f1(0.8 * u)}"`)
        + R(12, 30, 6, 6, "#e8eef4") + R(22, 32, 4, 4, "#e8eef4")
        + R(30, 32, 4, 4, "#e8eef4") + R(36, 30, 6, 6, "#c0392b")
        + P([[56, 13], [74, 13], [72, 17], [58, 17]], "#e8eef4")
        + P([[62, 17], [68, 17], [63, 24], [60, 22]], "#c8d2dc")
        + P([[56, 13], [61, 13], [59, 6], [56, 8]], "#c8d2dc")
        + C(71, 14.5, 1.2, "#15233e")
        + L(42, 15, 54, 15, "#ffffff", 1)
        + R(76, 46, 14, 4, "#e8eef4", `stroke="#15233e" stroke-width="${f1(0.8 * u)}"`) + R(79, 42, 4, 4, "#5b6b7a")
        + C(50, 49, 3, "none", `stroke="#bcd6ea" stroke-width="${f1(1.5 * u)}"`)
        + C(50, 49, 5, "none", `stroke="#bcd6ea" stroke-width="${f1(1.5 * u)}"`);
      break;
    case "bitcoin": // Night skyline, falling red chart, one SMALL gold coin
      inner = BG("#141c2e")
        + R(6, 26, 12, 24, "#2c3e5c") + R(22, 16, 12, 34, "#35486b") + R(38, 30, 10, 20, "#2c3e5c")
        + R(25, 20, 3, 3, "#f5c542") + R(31, 20, 3, 3, "#f5c542") + R(25, 28, 3, 3, "#f5c542")
        + L(52, 12, 62, 22, "#e25822", 2) + L(62, 22, 72, 18, "#e25822", 2) + L(72, 18, 84, 34, "#e25822", 2)
        + P([[84, 34], [80, 34], [84, 28]], "#e25822")
        + C(74, 42, 6, "#f5a623", `stroke="#b97f10" stroke-width="${f1(1 * u)}"`)
        + T(71.5, 45.5, 7, "#7a4d00", "₿");
      break;
    case "wamena": // Highland valley: layered hills, small houses, smoke wisps
      inner = BG("#dcebf5")
        + P([[0, 40], [26, 16], [52, 40]], "#7a9a5b")
        + P([[34, 40], [62, 8], [90, 40]], "#5b7a4a")
        + P([[70, 40], [88, 20], [100, 40]], "#7a9a5b")
        + R(0, 40, 100, 22, "#4a6b3a")
        + R(12, 34, 10, 6, "#c8b18a") + P([[12, 34], [17, 29], [22, 34]], "#8a5a2b")
        + R(30, 36, 9, 5, "#b98a3e") + P([[30, 36], [34.5, 31], [39, 36]], "#8a5a2b")
        + R(64, 34, 10, 6, "#c8b18a") + P([[64, 34], [69, 29], [74, 34]], "#8a5a2b")
        + P([[18, 28], [22, 22], [26, 26], [22, 28], [24, 22]], "#9aa3ab")
        + P([[68, 28], [72, 22], [76, 26], [72, 28], [74, 22]], "#9aa3ab")
        + R(44, 44, 12, 3, "#8a6f45");
      break;
    case "kyiv": // City at dusk, candles of mourning
      inner = BG("#232a3d")
        + R(8, 30, 12, 18, "#3d4a63") + R(24, 20, 12, 28, "#46587a") + R(42, 30, 10, 18, "#3d4a63")
        + R(58, 24, 12, 24, "#46587a") + R(76, 30, 10, 18, "#3d4a63")
        + R(27, 24, 3, 3, "#f5c542") + R(33, 24, 3, 3, "#f5c542") + R(61, 28, 3, 3, "#f5c542")
        + R(0, 48, 100, 14, "#161c29")
        + R(18, 40, 3, 8, "#e8e0c8") + C(19.5, 38, 1.6, "#e25822")
        + R(30, 42, 3, 6, "#e8e0c8") + C(31.5, 40, 1.6, "#e25822")
        + R(44, 40, 3, 8, "#e8e0c8") + C(45.5, 38, 1.6, "#e25822")
        + R(58, 42, 3, 6, "#e8e0c8") + C(59.5, 40, 1.6, "#e25822")
        + R(72, 40, 3, 8, "#e8e0c8") + C(73.5, 38, 1.6, "#e25822");
      break;
    case "banjul": // Ballot drum, marbles, small flag
      inner = BG("#f3e9d2")
        + R(0, 46, 100, 16, "#7a9a5b")
        + R(30, 28, 40, 18, "#8b5a2b") + R(28, 24, 44, 4, "#6b4423")
        + R(46, 30, 8, 6, "#f5efe8")
        + C(50, 16, 2.5, "#2e7d32") + C(56, 12, 2.5, "#c0392b") + C(44, 12, 2.5, "#1565c0")
        + C(62, 18, 2.5, "#e8a33d") + C(38, 18, 2.5, "#6a1b9a")
        + L(82, 14, 82, 34, "#333", 1) + P([[82, 14], [94, 17], [82, 20]], "#2e7d32")
        + P([[82, 20], [94, 23], [82, 26]], "#c0392b")
        + R(8, 40, 12, 6, "#b98a3e") + R(80, 40, 12, 6, "#b98a3e");
      break;
    case "london": // Palace facade, small crown, "10 RULES" tablet
      inner = BG("#e8e0d0")
        + R(10, 30, 80, 18, "#c8b18a") + R(12, 26, 80, 4, "#a68d5f")
        + C(50, 22, 6, "#b98a3e") + R(49, 14, 2, 4, "#b98a3e")
        + P([[44, 12], [47, 8], [50, 11], [53, 8], [56, 12], [53, 14], [47, 14]], "#c9a227")
        + R(18, 34, 4, 14, "#8a6f45") + R(30, 34, 4, 14, "#8a6f45") + R(42, 34, 4, 14, "#8a6f45")
        + R(54, 34, 4, 14, "#8a6f45") + R(66, 34, 4, 14, "#8a6f45") + R(78, 34, 4, 14, "#8a6f45")
        + R(62, 52, 26, 7, "#fff", `stroke="#999" stroke-width="${f1(0.6 * u)}"`)
        + T(64, 57.5, 5, "#15233e", "10 RULES");
      break;
    case "sarov": // Industrial site, small flame, warning triangle
      inner = BG("#dfe5ec")
        + R(10, 28, 44, 20, "#8a94a6") + R(14, 20, 6, 8, "#6b7a8a") + R(26, 16, 6, 12, "#6b7a8a")
        + R(14, 34, 8, 6, "#f5c542") + R(28, 34, 8, 6, "#7fb3d5") + R(42, 34, 8, 6, "#f5c542")
        + P([[60, 34], [68, 20], [76, 34]], "#e25822") + P([[64, 30], [68, 24], [72, 30]], "#f5a623")
        + P([[64, 26], [68, 18], [72, 26], [68, 26]], "#9aa3ab")
        + P([[84, 46], [90, 34], [96, 46]], "#e8a33d")
        + T(88.2, 44, 6, "#111", "!")
        + R(0, 48, 100, 14, "#5b6b7a");
      break;
    case "mumbai": // Central bank colonnade + green 6% figure
      inner = BG("#f3e9d2")
        + R(14, 30, 34, 18, "#c8b18a") + R(12, 26, 38, 4, "#a68d5f")
        + C(31, 22, 5, "#b98a3e")
        + R(18, 34, 3, 14, "#8a6f45") + R(26, 34, 3, 14, "#8a6f45") + R(34, 34, 3, 14, "#8a6f45")
        + R(42, 34, 3, 14, "#8a6f45")
        + R(0, 48, 100, 14, "#7a9a5b")
        + T(50, 34, 16, "#2e7d32", "6%")
        + P([[82, 34], [88, 22], [94, 34]], "#2e7d32")
        + T(48, 46, 6, "#2e7d32", "REPO RATE UP");
      break;
    case "jobs": // Capitol dome + jobs bars, last bar down
      // D2: richer scene — distant skyline, bigger dome + flag, ground
      // texture. Deviations (gate-forced): dome base R(10,34,30,14) not
      // R(8,34,32,14) (spec base sits 9.56px from the number disc, gate
      // needs >= 10px); dome circle r=6.5 not 7 (6.5-unit round cap).
      inner = BG("#dcebf5")
        + R(52, 26, 10, 10, "#9fb2c4") + R(66, 22, 10, 14, "#8ba0b4") + R(80, 28, 10, 8, "#9fb2c4")
        + R(10, 34, 30, 14, "#c8b18a") + C(24, 27, 6.5, "#e8e0d0", `stroke="#8a6f45" stroke-width="${f1(0.8 * u)}"`)
        + R(23, 19, 2, 4, "#e8e0d0")
        + L(24, 19, 24, 14, "#8a6f45", 1) + P([[24, 14], [30, 16], [24, 18]], RED)
        + R(12, 38, 3, 10, "#8a6f45") + R(20, 38, 3, 10, "#8a6f45") + R(28, 38, 3, 10, "#8a6f45")
        + R(0, 48, 100, 14, "#5b7a4a")
        + L(48, 48, 92, 48, "#7a9a5b", 0.8)
        + R(48, 30, 8, 18, "#1565c0") + R(60, 26, 8, 22, "#1565c0") + R(72, 34, 8, 14, "#c0392b")
        + R(84, 38, 8, 10, "#c0392b")
        + T(70, 24, 6, "#c0392b", "-6K");
      break;
    case "submarine": // Grey hull under a dark sea, periscope up
      // D2: thicker hull, bigger sail + periscope/antenna, layered sea,
      // bubbles, 5 portholes. Deviation (gate-forced): portholes moved
      // to one even row y=37 (32/42/52/62/72) — spec's (52,37) would sit
      // 0.58px from the kept (52,38), a visible double-dot.
      inner = BG("#16324a")
        + P([[0, 26], [20, 20], [40, 26], [60, 20], [80, 26], [100, 20], [100, 62], [0, 62]], "#0f2536")
        + R(0, 18, 100, 6, "#1d4258")
        + R(14, 32, 70, 10, "#3d4a63")
        + P([[14, 32], [22, 30], [30, 32]], "#3d4a63") + P([[70, 32], [78, 30], [84, 32]], "#3d4a63")
        + L(18, 34, 76, 34, "#6b7a8a", 1)
        + R(44, 22, 12, 10, "#46587a") + L(50, 22, 50, 16, "#8a94a6", 1.2) + L(56, 22, 56, 18, "#8a94a6", 1)
        + C(32, 37, 1.4, "#f5c542") + C(42, 37, 1.4, "#f5c542") + C(52, 37, 1.4, "#f5c542") + C(62, 37, 1.4, "#f5c542") + C(72, 37, 1.4, "#f5c542")
        + C(84, 44, 1, "#bcd6ea") + C(88, 40, 1, "#bcd6ea") + C(80, 48, 1, "#bcd6ea")
        + L(10, 48, 22, 48, "#7fa8c9", 1) + L(8, 54, 30, 54, "#7fa8c9", 1) + L(78, 52, 92, 52, "#7fa8c9", 1);
      break;
    case "havana": // Two small planes, leaflets drifting down
      // D2: horizon band, clouds, bigger planes, 8 leaflets, rooftop
      // skyline + church tower. Deviations (gate-forced): cloud 1
      // shifted right to [[14,10],[22,6],[32,10],[24,12]] (spec cloud
      // sits 6.48px from the number disc, gate needs >= 10px); 2 old
      // leaflets moved — (24,44)->(56,44) and (44,36)->(38,46) — they
      // would sit exactly under the new rooftops/tower; 3 diamond
      // leaflets added (not 4) so the total is 8, since 5 already exist.
      inner = BG("#f7e8c8")
        + R(0, 38, 100, 12, "#e8cf9a")
        + P([[14, 10], [22, 6], [32, 10], [24, 12]], "#fff")
        + P([[58, 8], [66, 4], [76, 8], [68, 10]], "#fff")
        + P([[12, 16], [30, 16], [25, 21], [16, 21]], "#fff")
        + P([[19, 16], [23, 10], [26, 16]], "#fff")
        + P([[60, 22], [78, 22], [73, 27], [64, 27]], "#dfe5ec")
        + P([[67, 22], [71, 16], [74, 22]], "#dfe5ec")
        + R(30, 30, 4, 3, "#fff", `stroke="#999" stroke-width="${f1(0.5 * u)}"`)
        + R(58, 32, 4, 3, "#fff", `stroke="#999" stroke-width="${f1(0.5 * u)}"`)
        + R(70, 40, 4, 3, "#fff", `stroke="#999" stroke-width="${f1(0.5 * u)}"`)
        + R(56, 44, 4, 3, "#fff", `stroke="#999" stroke-width="${f1(0.5 * u)}"`)
        + R(38, 46, 4, 3, "#fff", `stroke="#999" stroke-width="${f1(0.5 * u)}"`)
        + P([[38, 34], [41, 37], [38, 40], [35, 37]], "#fff")
        + P([[52, 28], [55, 31], [52, 34], [49, 31]], "#fff")
        + P([[66, 36], [69, 39], [66, 42], [63, 39]], "#fff")
        + R(0, 50, 100, 12, "#c8a06a")
        + R(6, 42, 14, 8, "#b98a3e") + R(24, 40, 12, 10, "#c8a06a")
        + R(74, 40, 12, 10, "#b98a3e") + R(88, 42, 10, 8, "#c8a06a")
        + R(44, 36, 6, 14, "#d9b380") + C(47, 34, 3, "#d9b380");
      break;
    case "aden": // Desert, tents, aid boxes, one SMALL sun
      inner = BG("#f2d8a0")
        + C(32, 16, 4, "#e07b39")
        + P([[0, 40], [26, 30], [52, 40], [78, 30], [100, 40], [100, 62], [0, 62]], "#e8c98a")
        + P([[6, 46], [18, 32], [30, 46]], "#e8e0c8") + R(14, 46, 8, 4, "#8a7a5a")
        + P([[36, 46], [50, 30], [64, 46]], "#d9cf9f") + R(46, 46, 8, 4, "#8a7a5a")
        + P([[68, 46], [80, 34], [92, 46]], "#e8e0c8") + R(76, 46, 8, 4, "#8a7a5a")
        + R(0, 50, 100, 12, "#c8a06a")
        + R(56, 52, 10, 6, "#fff", `stroke="#999" stroke-width="${f1(0.6 * u)}"`)
        + R(58, 54, 6, 1.5, "#c0392b");
      break;
    case "chess": // Board, two pieces, score line
      inner = BG("#1f2a3a")
        + R(12, 14, 40, 40, "#e8e0d0")
        + R(17, 14, 5, 5, "#8a6f45") + R(27, 14, 5, 5, "#8a6f45") + R(37, 14, 5, 5, "#8a6f45") + R(47, 14, 5, 5, "#8a6f45")
        + R(12, 19, 5, 5, "#8a6f45") + R(22, 19, 5, 5, "#8a6f45") + R(32, 19, 5, 5, "#8a6f45") + R(42, 19, 5, 5, "#8a6f45")
        + R(17, 24, 5, 5, "#8a6f45") + R(27, 24, 5, 5, "#8a6f45") + R(37, 24, 5, 5, "#8a6f45") + R(47, 24, 5, 5, "#8a6f45")
        + R(12, 29, 5, 5, "#8a6f45") + R(22, 29, 5, 5, "#8a6f45") + R(32, 29, 5, 5, "#8a6f45") + R(42, 29, 5, 5, "#8a6f45")
        + R(17, 34, 5, 5, "#8a6f45") + R(27, 34, 5, 5, "#8a6f45") + R(37, 34, 5, 5, "#8a6f45") + R(47, 34, 5, 5, "#8a6f45")
        + R(12, 39, 5, 5, "#8a6f45") + R(22, 39, 5, 5, "#8a6f45") + R(32, 39, 5, 5, "#8a6f45") + R(42, 39, 5, 5, "#8a6f45")
        + R(17, 44, 5, 5, "#8a6f45") + R(27, 44, 5, 5, "#8a6f45") + R(37, 44, 5, 5, "#8a6f45") + R(47, 44, 5, 5, "#8a6f45")
        + R(12, 49, 5, 5, "#8a6f45") + R(22, 49, 5, 5, "#8a6f45") + R(32, 49, 5, 5, "#8a6f45") + R(42, 49, 5, 5, "#8a6f45")
        + R(56, 22, 6, 14, "#e8e0d0") + C(59, 20, 3, "#e8e0d0") + R(58, 16, 2, 3, "#e8e0d0")
        + R(70, 26, 6, 10, "#c9a227") + C(73, 24, 3, "#c9a227")
        + T(56, 52, 7, "#f5efe8", "5.5 – 3.5");
      break;
    default:
      inner = BG("#cccccc");
  }
  SCENE_REPORT.push({ key, objects: count, minMargin: minMargin === Infinity ? null : +minMargin.toFixed(1) });
  return inner;
}


// ------------------------------------------------------------------- map
// Coarse continent outlines, hand-drawn for this edition on a plain
// equirectangular grid (lon/lat). Deliberately simplified — a stylised
// locator map, not a survey chart. Pins are verified against these
// polygons (point-in-polygon) so no pin sits in the sea: the check below
// throws if any pin dot is off land. The outlines include explicit
// bulges for the coastlines the pins need: Korea (Seoul), the south
// Arabian coast (Aden), the Hormuz shore (Bandar Abbas), plus separate
// small polygons for the UK, Japan, Cuba, New Guinea and Greenland.
const NEW_GUINEA = [[131,-1],[136,-2],[141,-3],[146,-6],[150,-8],[147,-10],[142,-9],[138,-9],[134,-4],[131,-2]];
const LAND = [
  // North America
  [[-168,66],[-160,68],[-150,70],[-140,70],[-130,71],[-120,72],[-110,73],[-100,76],[-95,80],[-92,73],[-88,67],[-85,62],[-82,57],[-78,59],[-75,63],[-70,61],[-60,60],[-55,47],[-60,45],[-70,42],[-75,35],[-80,32],[-81,26],[-82,28],[-84,30],[-90,29],[-97,26],[-97,16],[-92,15],[-86,12],[-83,9],[-79,9],[-85,11],[-90,14],[-95,16],[-105,20],[-110,23],[-114,28],[-120,34],[-125,40],[-124,48],[-130,55],[-140,60],[-155,58],[-165,60]],
  // Greenland
  [[-58,64],[-45,60],[-32,68],[-22,70],[-28,76],[-42,80],[-55,76],[-60,70]],
  // South America
  [[-79,9],[-77,4],[-80,-3],[-81,-6],[-77,-12],[-72,-18],[-70,-23],[-70,-30],[-72,-37],[-73,-44],[-70,-52],[-66,-55],[-60,-52],[-58,-45],[-57,-38],[-50,-33],[-41,-23],[-35,-9],[-35,-6],[-43,-3],[-50,0],[-55,4],[-60,8],[-68,11],[-72,12],[-77,10]],
  // Central America bridge (fills the wedge between the two above)
  [[-90,14],[-85,11],[-83,9],[-79,9],[-77,6],[-79,4],[-82,6],[-86,10],[-88,13]],
  // Cuba
  [[-85,22.8],[-82.5,23.3],[-80,23],[-77,21.5],[-74,20.3],[-75,20.8],[-78,21.8],[-81,22.8],[-84,22.5]],
  // Africa
  [[-17,15],[-17,21],[-10,31],[-5,35],[0,36],[10,37],[11,34],[20,32],[30,31],[32,31],[34,28],[35,28],[38,22],[40,15],[43,12],[48,11],[51,10],[46,5],[42,0],[40,-5],[40,-12],[36,-18],[33,-26],[28,-33],[20,-35],[17,-32],[15,-27],[12,-18],[9,-1],[9,4],[4,6],[-8,5],[-13,8],[-17,12]],
  // Eurasia (with Korea bulge, Aden bulge, Hormuz shore)
  [[-9,37],[-9,43],[-2,44],[-1,46],[-4,48],[0,50],[3,53],[7,54],[8,57],[10,59],[18,56],[21,59],[24,59],[28,60],[30,62],[32,66],[40,68],[55,68],[68,73],[80,73],[95,76],[110,74],[125,73],[140,72],[155,70],[162,66],[170,66],[178,65],[178,62],[170,60],[162,58],[158,52],[142,50],[140,45],[135,43],[130,42],[129,38],[127,36],[126,35],[122,38],[120,32],[121,28],[118,25],[110,20],[108,18],[106,10],[103,8],[100,7],[98,10],[97,15],[94,17],[92,21],[89,22],[87,21],[84,19],[80,15],[80,10],[77,8],[75,12],[73,18],[70,21],[68,23],[66,25],[62,25],[58,26],[57,27],[54,26],[52,27],[50,29],[52,26],[55,25],[57,25],[59,23],[58,20],[55,17],[52,15],[48,14],[45,12.5],[43,13.5],[42,15],[40,18],[39,21],[38,24],[37,27],[36,29],[35,31],[34,31],[33,31],[30,31],[28,31],[25,32],[23,33],[22,36],[21,39],[19,42],[18,44],[15,44],[12,44],[10,44],[8,44],[6,43],[3,43],[0,40],[-1,38],[-2,37],[-6,36]],
  // United Kingdom
  [[-6,50],[-4,53],[-6,56],[-4,59],[-1,58],[0,54],[2,51],[-2,50]],
  // Japan
  [[129,31],[132,34],[136,35],[139,38],[140,41],[143,43],[146,44],[143,42],[140,39],[137,37],[133,35],[130,33]],
  // New Guinea (own const so it can be stroked pale blue, drawing the
  // sea gap to Australia; still part of LAND for the onLand checks)
  NEW_GUINEA,
  // Australia
  [[113,-22],[114,-30],[115,-35],[120,-34],[129,-32],[135,-35],[140,-38],[145,-38],[150,-37],[153,-32],[153,-27],[150,-22],[146,-19],[142,-15],[142,-11],[137,-12],[135,-15],[132,-12],[130,-13],[126,-14],[122,-17],[118,-20]],
];
function pointInPoly(lon, lat, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
const onLand = (lon, lat) => LAND.some((p) => pointInPoly(lon, lat, p));

// Map frame (pixels): equirectangular lon -170..190, lat 82..-58.
const MAP = { x: 16, y: 702, w: 624, h: 128 };
const projX = (lon) => MAP.x + ((lon + 170) / 360) * MAP.w;
const projY = (lat) => MAP.y + ((82 - lat) / 140) * MAP.h;
const unprojLon = (px) => ((px - MAP.x) / MAP.w) * 360 - 170;
const unprojLat = (py) => 82 - ((py - MAP.y) / MAP.h) * 140;
const inBounds = (x, y) => x >= MAP.x + 6 && x <= MAP.x + MAP.w - 6
  && y >= MAP.y + 6 && y <= MAP.y + MAP.h - 6;

// Badge gate (R3): the badge CENTRE must be on land (point-in-polygon
// against the corrected outlines) and the whole 15px disc inside the map
// frame. The old whole-disc rim test parked badges off their pins (New
// Guinea is ~7px tall at this scale; Banjul sits on a narrow coastal
// tip), so a disc rim may overlap sea for coastal/island pins — a badge
// whose centre is on land cannot read as sitting in the sea.
const BADGE_R = 7.5;
function badgeOnLand(x, y) {
  if (!onLand(unprojLon(x), unprojLat(y))) return false;
  return x - BADGE_R >= MAP.x && x + BADGE_R <= MAP.x + MAP.w
    && y - BADGE_R >= MAP.y && y + BADGE_R <= MAP.y + MAP.h;
}
// Candidate badge spots around a dot, best-first: short leader first, with
// a penalty for drifting far in latitude — a badge parked on another
// continent is worse than a longer leader line.
function badgeCandidates(s) {
  const dx = projX(s.lon), dy = projY(s.lat);
  const list = [];
  for (let r = 0; r <= 48; r += 2) {
    const angs = r === 0 ? [0] : Array.from({ length: 16 }, (_, k) => (k * Math.PI) / 8);
    for (const a of angs) {
      const x = dx + r * Math.cos(a), y = dy + r * Math.sin(a);
      if (!inBounds(x, y) || !badgeOnLand(x, y)) continue;
      const dlat = Math.abs(unprojLat(y) - s.lat);
      list.push({ x, y, score: r + 4 * Math.max(0, dlat - 12) });
    }
  }
  list.sort((p, q) => p.score - q.score || p.x - q.x || p.y - q.y);
  return list;
}
function perms(arr) {
  if (arr.length <= 1) return [arr];
  const out = [];
  for (let i = 0; i < arr.length; i++) {
    const rest = [...arr.slice(0, i), ...arr.slice(i + 1)];
    for (const p of perms(rest)) out.push([arr[i], ...p]);
  }
  return out;
}

// Numbered badges: the dot sits on the exact city; the badge is nudged
// (relaxation) so no two badges are closer than 24px, and its centre
// must stay on land (badgeOnLand centre test) and inside the map frame.
// Deterministic: simultaneous updates with damping plus a weak spring
// back to the dot, so the cluster settles instead of oscillating.
// Manual overrides (R3): the 9/11/2 cluster and the coastal pins get
// fixed badge spots on real land before relaxation. Override badges have
// no spring (they must not drift back toward their dots), and a
// repulsion push against a fixed badge is absorbed in full by the
// other badge.
const OVERRIDES = {
  1: [57, 28], // Hormuz: Iranian coast near Bandar Abbas, not inland Iraq
  2: [-102, 63], // New York: inland Canada (Nunavut), NW of the dot
  3: [138.94, -4.10], // Wamena: centre ON New Guinea at the dot
  5: [-12, 13.5], // Banjul: inland West Africa EAST of the dot (Guinea)
  9: [-96, 36], // Washington: US Midwest (Kansas), west of the dot
  11: [-80, 22.8], // Havana: on Cuba itself
};
function layoutPins(pics) {
  const badges = pics.map((s) => {
    const o = OVERRIDES[s.n];
    return { n: s.n,
      x: o ? projX(o[0]) : projX(s.lon), y: o ? projY(o[1]) : projY(s.lat),
      dx: projX(s.lon), dy: projY(s.lat), fixed: !!o };
  });
  const MIN = 24;
  for (let iter = 0; iter < 2000; iter++) {
    let worst = Infinity;
    const fx = new Array(badges.length).fill(0);
    const fy = new Array(badges.length).fill(0);
    for (let i = 0; i < badges.length; i++) {
      for (let j = i + 1; j < badges.length; j++) {
        const a = badges[i], b = badges[j];
        const ddx = b.x - a.x, ddy = b.y - a.y;
        const d = Math.hypot(ddx, ddy);
        worst = Math.min(worst, d);
        if (d >= MIN || d === 0) continue;
        const ux = ddx / d, uy = ddy / d;
        // A fixed (override) badge does not move: its partner absorbs
        // the full push. Two fixed badges are placed >= MIN apart by
        // construction, so they never meet here.
        const share = ((MIN - d) * 0.7) / 2;
        if (!badges[i].fixed) { fx[i] -= ux * share; fy[i] -= uy * share; }
        if (!badges[j].fixed) { fx[j] += ux * share; fy[j] += uy * share; }
        if (badges[i].fixed && !badges[j].fixed) { fx[j] += ux * share; fy[j] += uy * share; }
        if (badges[j].fixed && !badges[i].fixed) { fx[i] -= ux * share; fy[i] -= uy * share; }
      }
    }
    if (worst >= MIN) break;
    for (let i = 0; i < badges.length; i++) {
      const b = badges[i];
      const nx = b.x + fx[i] + (b.fixed ? 0 : (b.dx - b.x) * 0.005);
      const ny = b.y + fy[i] + (b.fixed ? 0 : (b.dy - b.y) * 0.005);
      if (inBounds(nx, ny) && onLand(unprojLon(nx), unprojLat(ny))) { b.x = nx; b.y = ny; }
    }
  }
  // Final snap: the relaxation equilibrates a hair below MIN (the weak
  // spring counteracts the last push), so enforce MIN exactly. Move the
  // closest pair apart along its separation axis, one pair per pass; a
  // fixed badge never moves, its partner absorbs the full push.
  for (let pass = 0; pass < 200; pass++) {
    let worst = Infinity, wi = -1, wj = -1;
    for (let i = 0; i < badges.length; i++) for (let j = i + 1; j < badges.length; j++) {
      const d = Math.hypot(badges[i].x - badges[j].x, badges[i].y - badges[j].y);
      if (d < worst) { worst = d; wi = i; wj = j; }
    }
    if (worst >= MIN) break;
    const a = badges[wi], b = badges[wj];
    const ddx = b.x - a.x, ddy = b.y - a.y, d = Math.hypot(ddx, ddy) || 1;
    const ux = ddx / d, uy = ddy / d;
    const need = (MIN - worst) / 2 + 0.05;
    const tryMove = (bb, mx, my) => {
      const nx = bb.x + mx, ny = bb.y + my;
      if (inBounds(nx, ny) && onLand(unprojLon(nx), unprojLat(ny))) { bb.x = nx; bb.y = ny; return true; }
      return false;
    };
    if (!a.fixed && !b.fixed) {
      if (!tryMove(a, -ux * need, -uy * need)) tryMove(b, ux * need * 2, uy * need * 2);
      else tryMove(b, ux * need, uy * need);
    } else if (a.fixed && !b.fixed) {
      if (!tryMove(b, ux * need * 2, uy * need * 2)) throw new Error(`badge ${b.n} cannot be snapped clear of fixed badge ${a.n}`);
    } else if (b.fixed && !a.fixed) {
      if (!tryMove(a, -ux * need * 2, -uy * need * 2)) throw new Error(`badge ${a.n} cannot be snapped clear of fixed badge ${b.n}`);
    } else {
      throw new Error(`fixed badges ${a.n} and ${b.n} are ${worst.toFixed(1)}px apart (< ${MIN}px)`);
    }
  }
  // Nudge pass: any badge whose disc is not fully on land is re-placed
  // jointly with its cluster (dots < 25px apart). Every order of the
  // cluster is tried; the placement with the lowest total score wins.
  // Throws if no placement exists.
  const byN = new Map(badges.map((b) => [b.n, b]));
  const dotOf = new Map(pics.map((s) => [s.n, s]));
  const failing = badges.filter((b) => !badgeOnLand(b.x, b.y)).map((b) => b.n);
  const adj = new Map(pics.map((s) => [s.n, []]));
  for (let i = 0; i < pics.length; i++) for (let j = i + 1; j < pics.length; j++) {
    const a = pics[i], b = pics[j];
    if (Math.hypot(projX(a.lon) - projX(b.lon), projY(a.lat) - projY(b.lat)) < 25) {
      adj.get(a.n).push(b.n); adj.get(b.n).push(a.n);
    }
  }
  const seen = new Set();
  for (const n of failing) {
    if (seen.has(n)) continue;
    const cluster = []; const q = [n]; seen.add(n);
    while (q.length) {
      const c = q.pop(); cluster.push(c);
      for (const m of adj.get(c)) if (!seen.has(m)) { seen.add(m); q.push(m); }
    }
    const cands = new Map(cluster.map((m) => [m, badgeCandidates(dotOf.get(m))]));
    const fixed = badges.filter((b) => !cluster.includes(b.n));
    const orders = cluster.length <= 5 ? perms(cluster) : [cluster];
    let best = null, bestScore = Infinity;
    for (const order of orders) {
      const placed = new Map();
      let score = 0, ok = true;
      for (const m of order) {
        const pick = cands.get(m).find((c) =>
          fixed.every((b) => Math.hypot(b.x - c.x, b.y - c.y) >= 24) &&
          [...placed.values()].every((p) => Math.hypot(p.x - c.x, p.y - c.y) >= 24));
        if (!pick) { ok = false; break; }
        placed.set(m, pick); score += pick.score;
      }
      if (ok && score < bestScore) { bestScore = score; best = placed; }
    }
    if (!best) throw new Error(`badges ${cluster.join(",")} cannot all be placed with centres on land`);
    for (const [m, p] of best) { byN.get(m).x = p.x; byN.get(m).y = p.y; }
  }
  return badges;
}



// ---------------------------------------------------------------- layout
// Modern palette "Forest Ledger" (fix round 5 Dec — replaces the
// rank-1 navy/cream/red verbatim palette; WCAG-AA verified):
//   page cool paper #f6f4ec · deep forest #123524 · gold #d9a441
//   card white #ffffff · card border #d8ddd5 · burnt orange #c2401f
//   ink #1a1a1a · body #333 · muted #5a5a5a · source grey #777
//   WHY bg #eef3ea / text #33402f
//   pills: CONFIRMED #1e7a46 · REPORTED #55677a · CLAIM #e65100 · TODAY #7b1fa2
//   map ground #dce8dd · land #ece5cf · land stroke #8a9a7a · pin #c2401f
// Band geometry (1024 tall): masthead 0-92 · KPI 94-142 · heroes 146-394
// · middle 398-558 · bottom 562-690 · map 694-830 · briefs 842-974 ·
// footer 976-1024.
const PAPER = "#f6f4ec", INK = "#1a1a1a", RED = "#c2401f", NAVY = "#123524";
const GOLD = "#d9a441", CARD = "#ffffff", CARDB = "#d8ddd5";
const BODY = "#333333", MUTED = "#5a5a5a", SRC = "#777777";
const WHYBG = "#eef3ea", WHYTX = "#33402f";
const PILL = { C: "#1e7a46", R: "#55677a", L: "#e65100", T: "#7b1fa2" };
const TIER_WORD = { C: "CONFIRMED", R: "REPORTED", L: "CLAIM", T: "TODAY" };
const W = 1024, H = 1024, MX = 16, CW = 992;
const S = {
  mastKick: { family: SANS, size: 12, weight: "bold", style: "normal" },
  mastDate: { family: SERIF, size: 48, weight: "bold", style: "normal" },
  mastSub: { family: SANS, size: 13, weight: "normal", style: "normal" },
  mastMeta: { family: SANS, size: 11, weight: "bold", style: "normal" },
  kpiHead: { family: SANS, size: 10.5, weight: "bold", style: "normal" },
  kpiV: { family: SANS, size: 24, weight: "bold", style: "normal" },
  kpiL: { family: SANS, size: 9, weight: "normal", style: "normal" },
  kickH: { family: SANS, size: 11, weight: "bold", style: "normal" },
  kickM: { family: SANS, size: 9.5, weight: "bold", style: "normal" },
  kickB: { family: SANS, size: 9, weight: "bold", style: "normal" },
  heroH: { family: SERIF, size: 24, weight: "bold", style: "normal" },
  midH: { family: SERIF, size: 17, weight: "bold", style: "normal" },
  botH: { family: SERIF, size: 15.5, weight: "bold", style: "normal" },
  heroB: { family: SANS, size: 12, weight: "normal", style: "normal" },
  midB: { family: SANS, size: 10.5, weight: "normal", style: "normal" },
  botB: { family: SANS, size: 10, weight: "normal", style: "normal" },
  why: { family: SANS, size: 10, weight: "normal", style: "normal" },
  whyLab: { family: SANS, size: 10, weight: "bold", style: "normal" },
  srcH: { family: ITAL, size: 9, weight: "normal", style: "italic" },
  srcM: { family: ITAL, size: 8, weight: "normal", style: "italic" },
  pill: { family: SANS, size: 8.5, weight: "bold", style: "normal" },
  mapH: { family: SANS, size: 11, weight: "bold", style: "normal" },
  tall: { family: SANS, size: 10, weight: "normal", style: "normal" },
  brief: { family: SANS, size: 9.5, weight: "normal", style: "normal" },
  briefB: { family: SANS, size: 9.5, weight: "bold", style: "normal" },
  foot: { family: SANS, size: 9.5, weight: "normal", style: "normal" },
  footB: { family: SANS, size: 9.5, weight: "bold", style: "normal" },
  pin: { family: SANS, size: 10, weight: "bold", style: "normal" },
};
function text(x, y, str, s, fill = INK, anchor = "start", extra = "") {
  return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-family="${s.family}" font-size="${s.size}" font-weight="${s.weight}" font-style="${s.style}" fill="${fill}" text-anchor="${anchor}" ${extra}>${esc(str)}</text>`;
}
function hline(x1, x2, y, color = INK, sw = 1) {
  return `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${color}" stroke-width="${sw}"/>`;
}
function vline(x, y1, y2, color = INK, sw = 1) {
  return `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${color}" stroke-width="${sw}"/>`;
}
function pill(xRight, yBase, word, tier) {
  const w = measureStr(word, S.pill) + 10;
  const x = xRight - w, y = yBase - 10;
  return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="13" rx="6.5" fill="${PILL[tier]}"/>`
    + text(x + w / 2, yBase, word, S.pill, "#ffffff", "middle");
}

function buildPage() {
  const pics = STORIES.filter((s) => s.kind !== "brief");
  const briefs = STORIES.filter((s) => s.kind === "brief");
  const regions = {};
  for (const s of STORIES) regions[s.region] = (regions[s.region] || 0) + 1;
  const fields = [...new Set(STORIES.map((s) => s.field.toLowerCase()))];
  const tierTally = {};
  for (const s of STORIES) if (s.tier) tierTally[s.tier] = (tierTally[s.tier] || 0) + 1;
  const crops = [];
  const srcTrunc = [];

  const out = [];
  out.push(`<rect x="0" y="0" width="${W}" height="${H}" fill="${PAPER}"/>`);
  // ---- masthead (navy, 0-92): gold kicker, one giant serif date
  out.push(`<rect x="0" y="0" width="${W}" height="92" fill="${NAVY}"/>`);
  out.push(text(MX, 22, "THE WORLD IN ONE DAY", S.mastKick, GOLD, "start", `letter-spacing="2"`));
  out.push(text(MX + CW, 22, "35 STORIES · 6 REGIONS · TIMES UTC", S.mastMeta, "#ffffff", "end"));
  out.push(text(MX, 62, "Saturday 5 December 2026", S.mastDate, "#ffffff"));
  out.push(text(MX, 84, "Hormuz jet down · Bitcoin below $45,000 · Papua toll 64 · Gambia votes — reported 5 Dec", S.mastSub, "#e8e4dc"));
  // ---- numbers strip (94-142): label cell + 6 stats
  const kpiY = 94;
  out.push(text(MX, kpiY + 20, "SATURDAY", S.kpiHead, RED));
  out.push(text(MX, kpiY + 34, "IN NUMBERS", S.kpiHead, RED));
  const cellX0 = 146, cellW = (MX + CW - cellX0) / 6;
  for (let i = 0; i < 6; i++) {
    const cx = cellX0 + i * cellW;
    out.push(text(cx + 8, kpiY + 26, KPI[i].v, S.kpiV, KPI[i].red ? RED : NAVY));
    const ll = wrapText(KPI[i].l, S.kpiL, cellW - 10);
    if (ll.length > 1) throw new Error(`KPI ${i} label wraps to ${ll.length} lines`);
    out.push(text(cx + 8, kpiY + 42, ll[0], S.kpiL, MUTED));
    if (i) out.push(vline(cx, kpiY + 6, kpiY + 42, "#d8d2c8", 0.8));
  }
  out.push(hline(MX, MX + CW, kpiY + 48, CARDB, 0.8));
  // ---- picture cards: identical anatomy x13
  // picture (clipPath) -> red disc -> red kicker -> serif headline (<=2)
  // -> body (heroes <=2, middle <=3, bottom <=2) -> WHY IT MATTERS
  // (heroes, <=2 lines) -> source + status pill
  const drawCard = (s, x, y, w, h, picH, discR, kickS, headS, bodyS, srcS, hero, bodyMax) => {
    out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${CARD}" stroke="${CARDB}" stroke-width="0.8"/>`);
    out.push(`<clipPath id="cp${s.n}"><rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="${picH}"/></clipPath>`);
    out.push(`<g clip-path="url(#cp${s.n})">${sceneInner(s.scene, x + 1, y + 1, w - 2, picH, { cx: x + discR + 6, cy: y + discR + 6, r: discR })}</g>`);
    crops.push({ n: s.n, scene: s.scene, x: x + 1, y: y + 1, w: w - 2, h: picH });
    out.push(`<circle cx="${x + discR + 6}" cy="${y + discR + 6}" r="${discR}" fill="${RED}" stroke="#fff" stroke-width="1.2"/>`);
    out.push(text(x + discR + 6, y + discR + 6 + (discR > 9 ? 4 : 3.5), String(s.n), S.pin, "#ffffff", "middle"));
    const pad = hero ? 8 : 6;
    const bottom = !hero && picH === 40;
    const kickY = y + picH + (hero ? 16 : bottom ? 11 : 13);
    out.push(text(x + pad, kickY, `${s.n}. ${s.place} · ${s.field}`, kickS, RED));
    const hl = wrapText(s.head, headS, w - pad * 2);
    if (hl.length > 2) throw new Error(`card ${s.n} headline wraps to ${hl.length} lines: "${s.head}"`);
    const lhH = headS.size + (bottom ? 0.5 : 2);
    const headY0 = kickY + lhH;
    hl.forEach((ln, k) => out.push(text(x + pad, headY0 + k * lhH, ln, headS)));
    const bl = wrapText(s.body, bodyS, w - pad * 2);
    if (bl.length > bodyMax) throw new Error(`card ${s.n} body wraps to ${bl.length} lines (max ${bodyMax})`);
    const lhB = bodyS.size + (bottom ? 1 : 2.5);
    const bodyY0 = headY0 + (hl.length - 1) * lhH + lhB + 2;
    // vertical-overlap gates: headline descender clears body cap-top;
    // body descender clears the WHY box (heroes) or the source line.
    const headLast = headY0 + (hl.length - 1) * lhH;
    if (headLast + 2.5 >= bodyY0 - bodyS.size * 0.7) throw new Error(`card ${s.n} headline/body overlap`);
    bl.forEach((ln, k) => out.push(text(x + pad, bodyY0 + k * lhB, ln, bodyS, BODY)));
    const bodyLast = bodyY0 + (bl.length - 1) * lhB;
    const srcY = y + h - 4;
    if (hero) {
      const whyTop = bodyLast + 6, whyH = 30;
      if (whyTop + whyH + 2 >= srcY - 5) throw new Error(`card ${s.n} WHY/source overlap`);
      const whyFull = `WHY IT MATTERS — ${s.why}`;
      const wl = wrapText(whyFull, S.why, w - pad * 2 - 14);
      if (wl.length > 2) throw new Error(`card ${s.n} WHY wraps to ${wl.length} lines`);
      out.push(`<rect x="${x + pad}" y="${whyTop}" width="${w - pad * 2}" height="${whyH}" fill="${WHYBG}"/>`);
      out.push(`<rect x="${x + pad}" y="${whyTop}" width="3" height="${whyH}" fill="${RED}"/>`);
      const prefix = "WHY IT MATTERS — ";
      const first = wl[0];
      const rest = first.startsWith(prefix) ? first.slice(prefix.length) : first;
      const tx0 = x + pad + 8;
      // D4: the trailing space of the label is dropped by SVG/resvg
      // getBBox, so measure it as a separate space — otherwise the
      // sentence sticks to the em-dash ("WHY IT MATTERS —It…").
      // Deviation: measureStr(" ") itself throws (getBBox is null for a
      // space-only string), so the space advance is measured as
      // "a a" − "aa" (DejaVu has no a-a kern pair, so the difference is
      // exactly one space advance in the label's bold font).
      const spaceW = measureStr("a a", S.whyLab) - measureStr("aa", S.whyLab);
      const labW = measureStr(prefix.trimEnd(), S.whyLab) + spaceW;
      out.push(`<text x="${tx0.toFixed(1)}" y="${(whyTop + 12).toFixed(1)}" font-family="${S.whyLab.family}" font-size="${S.whyLab.size}" font-weight="bold" fill="${RED}">${esc(prefix)}</text>`
        + `<text x="${(tx0 + labW).toFixed(1)}" y="${(whyTop + 12).toFixed(1)}" font-family="${S.why.family}" font-size="${S.why.size}" fill="${WHYTX}">${esc(rest)}</text>`);
      if (wl[1]) out.push(text(tx0, whyTop + 24, wl[1], S.why, WHYTX));
    } else {
      if (bodyLast + 2 >= srcY - 5) throw new Error(`card ${s.n} body/source overlap`);
    }
    // Source line is capped to the space left of the pill (never painted
    // under it): oneLine truncates with an ellipsis if it does not fit.
    const pillW = measureStr(TIER_WORD[s.tier], S.pill) + 10;
    const srcLine = oneLine(s.src, srcS, w - pad * 2 - pillW - 4);
    // Body-vs-pill gate (R1): no body line may intersect the status pill
    // rect. A line's vertical span runs from its cap-top to its baseline
    // plus a descender allowance only when it has a descender letter.
    {
      const xPill = x + w - pad - pillW;
      const yPillTop = srcY - 10, yPillBot = srcY + 3;
      bl.forEach((ln, k) => {
        const base = bodyY0 + k * lhB;
        const top = base - bodyS.size * 0.75;
        const bot = base + (/[gjpqy]/.test(ln) ? bodyS.size * 0.25 : 0);
        const right = x + pad + measureStr(ln, bodyS);
        if (top < yPillBot && bot > yPillTop && right > xPill)
          throw new Error(`card ${s.n} body line ${k + 1} intersects the status pill`);
      });
    }
    if (srcLine !== s.src) srcTrunc.push(s.n);
    out.push(text(x + pad, srcY, srcLine, srcS, SRC));
    out.push(pill(x + w - pad, srcY, TIER_WORD[s.tier], s.tier));
  };
  // heroes (3 large): y146 h248, picture 92
  const leads = STORIES.filter((s) => s.kind === "lead");
  leads.forEach((s, i) => {
    const x = MX + i * (324 + 10);
    drawCard(s, x, 146, 324, 248, 92, 11, S.kickH, S.heroH, S.heroB, S.srcH, true, 2);
  });
  // middle row (5): y398 h160, picture 52
  const cards = STORIES.filter((s) => s.kind === "card");
  cards.slice(0, 5).forEach((s, i) => {
    const x = MX + i * (192 + 8);
    drawCard(s, x, 398, 192, 160, 52, 9, S.kickM, S.midH, S.midB, S.srcM, false, 3);
  });
  // bottom row (5): y562 h128, picture 40
  cards.slice(5).forEach((s, i) => {
    const x = MX + i * (192 + 8);
    drawCard(s, x, 562, 192, 128, 40, 8, S.kickB, S.botH, S.botB, S.srcM, false, 2);
  });
  // ---- map band (694-830): map left, REGIONS bars right
  out.push(text(MX, 698, "WHERE IT HAPPENED · PINS 1–13 · 13 FIELDS", S.mapH, NAVY));
  const pathOf = (poly) =>
    `M${poly.map(([lo, la]) => `${projX(lo).toFixed(1)},${projY(la).toFixed(1)}`).join(" L")} Z`;
  const landPath = LAND.filter((p) => p !== NEW_GUINEA).map(pathOf).join(" ");
  out.push(`<rect x="${MAP.x}" y="${MAP.y}" width="${MAP.w}" height="${MAP.h}" fill="#dce8dd"/>`);
  out.push(`<path d="${landPath}" fill="#ece5cf" stroke="#8a9a7a" stroke-width="0.7"/>`);
  out.push(`<path d="${pathOf(NEW_GUINEA)}" fill="#ece5cf" stroke="#7fa8c9" stroke-width="1.5"/>`);
  out.push(`<rect x="${MAP.x}" y="${MAP.y}" width="${MAP.w}" height="${MAP.h}" fill="none" stroke="#999" stroke-width="0.7"/>`);
  for (const s of pics) {
    if (!onLand(s.lon, s.lat)) throw new Error(`pin ${s.n} ${s.place} is off land (${s.lon},${s.lat})`);
  }
  const badges = layoutPins(pics);
  let minBadge = Infinity;
  for (let i = 0; i < badges.length; i++) for (let j = i + 1; j < badges.length; j++)
    minBadge = Math.min(minBadge, Math.hypot(badges[i].x - badges[j].x, badges[i].y - badges[j].y));
  if (minBadge < 24) throw new Error(`pin badges too close: min ${minBadge.toFixed(1)}px`);
  for (const b of badges) {
    if (!badgeOnLand(b.x, b.y)) throw new Error(`badge ${b.n} centre not on land`);
  }
  for (const s of pics) {
    const b = badges.find((bb) => bb.n === s.n);
    const dx = projX(s.lon), dy = projY(s.lat);
    out.push(`<line x1="${dx.toFixed(1)}" y1="${dy.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="#333" stroke-width="0.8"/>`);
    out.push(`<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="2.6" fill="#111" stroke="#fff" stroke-width="0.8"/>`);
    out.push(`<circle cx="${b.x.toFixed(1)}" cy="${b.y.toFixed(1)}" r="7.5" fill="${RED}" stroke="#fff" stroke-width="1"/>`);
    out.push(text(b.x, b.y + 3.5, String(s.n), S.pin, "#fff", "middle"));
  }
  const rx = 656;
  out.push(text(rx, 706, "REGIONS", S.mapH, NAVY));
  const order = ["Europe", "Asia-Pacific", "Americas", "Middle East", "Africa", "Global"];
  order.forEach((r, i) => {
    const yb = 722 + i * 14;
    out.push(text(rx, yb, r, S.tall, BODY));
    out.push(`<rect x="${rx + 92}" y="${yb - 8}" width="${(regions[r] || 0) * 16}" height="8" fill="${NAVY}"/>`);
    out.push(text(rx + 92 + (regions[r] || 0) * 16 + 5, yb, String(regions[r] || 0), S.tall, BODY));
  });
  out.push(text(rx, 818, "Badges nudged on land; the dot marks the exact city.", S.kpiL, MUTED));
  // ---- briefs (842-974): 2 columns x 11
  // D6: the honesty header says the window out loud; the bold-tag
  // sub-change was REVERTED (fallback) — bold tags truncated 5 briefs
  // (17, 21, 29, 32, 33) past the gate, and truncating a body to keep a
  // bold tag is worse than a regular tag. Tags stay regular; the header
  // + bold footer line below carry the honesty marking instead.
  out.push(text(MX, 858, "THE REST OF THE DAY — 22 BRIEFS · MOSTLY 4 DEC, REPORTED 5 DEC", S.mapH, NAVY));
  out.push(hline(MX, MX + CW, 864, "#999", 0.7));
  const colW = (CW - 16) / 2;
  let trunc = 0;
  const truncNums = [];
  briefs.forEach((s, i) => {
    const col = Math.floor(i / 11), row = i % 11;
    const x = MX + col * (colW + 16), y = 874 + row * 9.8;
    const lead = `${s.n}. ${s.place} — `;
    const full = lead + s.head;
    const line = oneLine(full, S.brief, colW);
    if (line !== full) { trunc++; truncNums.push(s.n); }
    const leadW = measureStr(lead, S.briefB);
    out.push(`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-family="${S.briefB.family}" font-size="${S.briefB.size}" font-weight="bold" fill="${RED}">${esc(lead)}</text>`
      + `<text x="${(x + leadW).toFixed(1)}" y="${y.toFixed(1)}" font-family="${S.brief.family}" font-size="${S.brief.size}" fill="#111111">${esc(line.slice(lead.length))}</text>`);
  });
  if (trunc > 3) throw new Error(`${trunc} briefs truncated: ${truncNums.join(",")}`);
  // ---- footer (navy, 976-1024): DATE CHECK + legend + honesty window
  out.push(`<rect x="0" y="976" width="${W}" height="48" fill="${NAVY}"/>`);
  const footLines = [
    ["DATE CHECK — ", DATE_CHECK.out],
    ["NOT YET — ", DATE_CHECK.notYet],
    ["PROOF — ", "CONFIRMED 2+ outlets · REPORTED single wire · CLAIM one side, unverified · TODAY happening today."],
    ["", DATE_CHECK.honest],
  ];
  footLines.forEach(([lab, txt], i) => {
    const y = 987 + i * 11;
    const full = lab + txt;
    const fl = wrapText(full, S.foot, MX + CW - MX);
    if (fl.length > 1) throw new Error(`footer line ${i + 1} wraps to ${fl.length} lines`);
    const labW = lab ? measureStr(lab, S.footB) : 0;
    if (lab) out.push(text(MX, y, lab, S.footB, GOLD));
    // D6: the honesty line (i===3) is bold so the 4-Dec window cannot
    // be missed (measured ~740px bold, fits the 992px line).
    out.push(text(MX + labW, y, txt, i === 3 ? S.footB : S.foot, "#ffffff"));
  });
  // D6 follow-up: the bold honesty line ends at x≈754, so the gold
  // credit had to drop " · 35 STORIES" (already in the masthead) —
  // otherwise the two collide on the y=1020 row.
  out.push(text(MX + CW, 1020, "THE WORLD IN ONE DAY · 5 DECEMBER 2026", S.footB, GOLD, "end"));
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${out.join("")}</svg>`,
    regions, fields: fields.length, tierTally, minBadge, trunc, truncNums, srcTrunc, crops,
  };
}

// ------------------------------------------------------------------ gates
function fail(msg) { console.error(`GATE FAIL: ${msg}`); process.exit(1); }
const leads = STORIES.filter((s) => s.kind === "lead");
const cards = STORIES.filter((s) => s.kind === "card");
const briefs = STORIES.filter((s) => s.kind === "brief");
if (STORIES.length !== 35) fail(`total ${STORIES.length} != 35`);
if (leads.length !== 3 || cards.length !== 10 || briefs.length !== 22)
  fail(`split ${leads.length}/${cards.length}/${briefs.length} != 3/10/22`);
STORIES.forEach((s, i) => { if (s.n !== i + 1) fail(`num gap at ${s.n}`); if (!s.src) fail(`story ${s.n} has no source`); });
for (const k of KPI) {
  const needle = k.match || k.v;
  const hit = STORIES.some((s) => `${s.head} ${s.body || ""}`.includes(needle));
  if (!hit) fail(`KPI "${k.v}" appears in no story`);
}
const EXPECT_REGIONS = { Europe: 10, "Asia-Pacific": 5, Americas: 10, "Middle East": 7, Africa: 2, Global: 1 };
const page = buildPage();
for (const [r, c] of Object.entries(EXPECT_REGIONS)) {
  if (page.regions[r] !== c) fail(`region ${r}: ${page.regions[r]} != ${c}`);
}
const regionTotal = Object.values(page.regions).reduce((a, b) => a + b, 0);
if (regionTotal !== 35) fail(`region total ${regionTotal} != 35`);
// Scene overflow report: every scene's gated objects must clear the box
// edge by >= 1px (gate() inside sceneInner already throws on any
// violation; this asserts the report itself is complete and clean).
for (const rep of SCENE_REPORT) {
  if (rep.minMargin === null || rep.minMargin < 1) fail(`scene ${rep.key}: min margin ${rep.minMargin}`);
}

const svg = page.svg;
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "page.svg"), svg);
writeFileSync(join(OUT, "scene-report.json"), JSON.stringify(SCENE_REPORT, null, 2));
writeFileSync(join(OUT, "crops.json"), JSON.stringify(page.crops, null, 2));
const png = new Resvg(svg, {
  font: FONT_OPTS,
  fitTo: { mode: "width", value: 1024 },
}).render().asPng();
writeFileSync(join(ROOT, "entry.png"), png);
const sha = createHash("sha256").update(png).digest("hex");
console.log(`entry.png ${png.length} bytes sha256 ${sha}`);
console.log(`regions ${JSON.stringify(page.regions)} fields ${page.fields} tiers ${JSON.stringify(page.tierTally)}`);
console.log(`min badge distance ${page.minBadge.toFixed(1)}px, briefs truncated ${page.trunc}${page.trunc ? ` (${page.truncNums.join(",")})` : ""}, sources truncated ${page.srcTrunc.join(",") || "none"}`);
if (page.srcTrunc.length > 2) fail(`sources truncated: ${page.srcTrunc.join(",")}`);
console.log(`scenes: ${SCENE_REPORT.map((r) => `${r.key}:${r.minMargin}px/${r.objects}obj`).join(" ")}`);
if (png.length > 1048576) fail(`entry.png ${png.length} bytes exceeds 1 MiB`);
