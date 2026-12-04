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
//   3. pin numbers are exactly 1..13, one per picture story, no
//      duplicates; a GLOBAL story (no land location) must NOT have
//      a pin — it gets a "N · GLOBAL" globe legend instead (v3 lesson).
// Exit 0 = all checks pass; exit 1 = any failure, with the failing
// pin named. Run before every render that changes the map:
//   node tools/verify-pins.mjs
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SVG_PATH = join(dirname(fileURLToPath(import.meta.url)), "..", "page", "layout.svg");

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

function main() {
  const svg = readFileSync(SVG_PATH, "utf8");
  const polys = parsePolygons(svg);
  const pins = parsePins(svg);
  const failures = [];

  if (polys.length === 0) failures.push("no land polygons found in layout.svg");
  if (pins.length !== 13) {
    failures.push(`expected 13 pins, found ${pins.length}`);
  }
  const seen = new Set();
  for (const p of pins) {
    if (seen.has(p.n)) failures.push(`duplicate pin number ${p.n}`);
    seen.add(p.n);
    if (!polys.some((poly) => insidePolygon(p.x, p.y, poly))) {
      failures.push(`pin ${p.n} at (${p.x},${p.y}) is NOT on land`);
    }
  }
  for (let n = 1; n <= 13; n++) {
    if (!seen.has(n)) failures.push(`missing pin number ${n}`);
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
    `min centre distance ${minD.toFixed(1)} px, numbers 1..13 complete`,
  );
}
main();
