// news-image-20261205 — map pin verifier (Node 22, stdlib only).
// Reads page/layout.svg, extracts the continent polygons
// (<polygon class="land" points="...">) and the map pins
// (<circle class="pin" cx cy r data-n="N">), and checks:
//   1. every pin centre lies INSIDE a land polygon (ray-casting
//      point-in-polygon) — a pin in the sea is a reject;
//   2. no two pin centres are closer than 2*r + 3 px (pins must read
//      as separate dots at the 300 px judging view — v2/v3 lesson:
//      Europe + US clusters overlapped at r=4.5, fixed at r=3.5
//      with min centre distance 10.8 px);
//   3. pin numbers are exactly the picture stories that have a land
//      location. This edition has 13 picture stories but only 11 pins:
//      stories 6 (Bitcoin) and 7 (climate) are GLOBAL and must NOT
//      have a pin — each gets a "N · GLOBAL" globe legend in the map
//      panel instead (v3 lesson: never glue a pin to a coast for a
//      story with no single location). The verifier therefore expects
//      pins 1-5 and 8-13, and requires the two legend lines to exist.
//   4. longitude order (LON_ORDER): for listed pin pairs the x-order
//      must match the longitude order (east pin further right), so a
//      geographically inverted pair fails even though it sits on land.
// Exit 0 = all checks pass; exit 1 = any failure, with the failing
// pin named. Run before every render that changes the map:
//   node tools/verify-pins.mjs
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SVG_PATH = join(dirname(fileURLToPath(import.meta.url)), "..", "page", "layout.svg");

// Picture stories with a land location (and therefore a pin).
const PINNED = [1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 13];
// Picture stories with no single location: globe legend, never a pin.
const GLOBAL = [6, 7];

function parsePolygons(svg) {
  const polys = [];
  const re = /<polygon[^>]*class="land"[^>]*points="([^"]+)"[^>]*>/g;
  let m;
  while ((m = re.exec(svg)) !== null) {
    const pts = m[1].trim().split(/\s+/).map((pair) => {
      const [x, y] = pair.split(",").map(Number);
      return [x, y];
    });
    polys.push(pts);
  }
  return polys;
}

function parsePins(svg) {
  const pins = [];
  const re = /<circle[^>]*class="pin"[^>]*>/g;
  let m;
  while ((m = re.exec(svg)) !== null) {
    const tag = m[0];
    const get = (attr) => {
      const hit = tag.match(new RegExp(`${attr}="([^"]+)"`));
      return hit ? hit[1] : null;
    };
    pins.push({
      n: Number(get("data-n")),
      x: Number(get("cx")),
      y: Number(get("cy")),
      r: Number(get("r")),
    });
  }
  return pins;
}

// Ray-casting point-in-polygon (even-odd rule).
function insidePolygon(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

// Longitude-order checks (Red Team F7.1/F7.2/F7.3): the verifier only
// checks containment in the hand-drawn polygons, which cannot catch a
// pin drawn on the wrong side of its neighbour. For pins on the same
// landmass the x-order must match the longitude order — a pin further
// east (higher longitude) must sit further right (higher x).
// Each entry: [west pin, west longitude, east pin, east longitude].
const LON_ORDER = [
  [5, -77.0, 13, -76.9], // Washington DC west of Greenbelt MD
  [13, -76.9, 2, -74.0], // Greenbelt MD west of New York
  [9, 72.9, 12, 77.2], // Mumbai west of New Delhi
  [1, 35.5, 11, 38.7], // Gaza west of Addis Ababa
];

function main() {
  const svg = readFileSync(SVG_PATH, "utf8");
  const polys = parsePolygons(svg);
  const pins = parsePins(svg);
  const failures = [];

  if (polys.length === 0) failures.push("no land polygons found in layout.svg");
  if (pins.length !== PINNED.length) {
    failures.push(`expected ${PINNED.length} pins, found ${pins.length}`);
  }
  const seen = new Set();
  for (const p of pins) {
    if (seen.has(p.n)) failures.push(`duplicate pin number ${p.n}`);
    seen.add(p.n);
    if (GLOBAL.includes(p.n)) {
      failures.push(`pin ${p.n} must NOT exist — story ${p.n} is GLOBAL (globe legend only)`);
    }
    if (!PINNED.includes(p.n)) {
      failures.push(`unexpected pin number ${p.n} (expected pins ${PINNED.join(", ")})`);
    }
    if (!polys.some((poly) => insidePolygon(p.x, p.y, poly))) {
      failures.push(`pin ${p.n} at (${p.x},${p.y}) is NOT on land`);
    }
  }
  for (const n of PINNED) {
    if (!seen.has(n)) failures.push(`missing pin number ${n}`);
  }
  // Every GLOBAL story needs its globe legend in the map panel.
  for (const n of GLOBAL) {
    if (!svg.includes(`${n} · GLOBAL`)) {
      failures.push(`missing globe legend "${n} · GLOBAL" for story ${n}`);
    }
  }
  // Longitude order: x must rise with longitude for each listed pair.
  const byNum = new Map(pins.map((p) => [p.n, p]));
  for (const [wNum, wLon, eNum, eLon] of LON_ORDER) {
    const wPin = byNum.get(wNum);
    const ePin = byNum.get(eNum);
    if (!wPin || !ePin) {
      failures.push(`longitude-order pair ${wNum}/${eNum}: pin missing`);
      continue;
    }
    if (!(wPin.x < ePin.x)) {
      failures.push(
        `longitude order inverted: pin ${wNum} (${wLon}°) at x=${wPin.x} is NOT west of ` +
          `pin ${eNum} (${eLon}°) at x=${ePin.x}`,
      );
    }
  }
  // Pairwise separation: centres at least 2*r + 3 px apart.
  for (let i = 0; i < pins.length; i++) {
    for (let j = i + 1; j < pins.length; j++) {
      const a = pins[i], b = pins[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const min = a.r + b.r + 3;
      if (d < min) {
        failures.push(
          `pins ${a.n} and ${b.n} too close: centre distance ${d.toFixed(1)} px < ${min} px`,
        );
      }
    }
  }

  if (failures.length > 0) {
    console.error(`verify-pins: FAIL (${failures.length})`);
    for (const f of failures) console.error(`  - ${f}`);
    process.exit(1);
  }
  let minD = Infinity;
  for (let i = 0; i < pins.length; i++) {
    for (let j = i + 1; j < pins.length; j++) {
      minD = Math.min(minD, Math.hypot(pins[i].x - pins[j].x, pins[i].y - pins[j].y));
    }
  }
  console.log(
    `verify-pins: PASS — ${pins.length} pins on land, ` +
    `min centre distance ${minD.toFixed(1)} px, numbers ${PINNED.join(", ")} complete, ` +
    `GLOBAL legends ${GLOBAL.join(", ")} present`,
  );
}
main();
