// news-image-20261205 — entry gate for "THE WORLD IN ONE DAY", 5 Dec 2026.
//
// The broadsheet is pre-rendered and committed as entry.png (built by
// tools/render.mjs: data + layout + 13 drawn scenes + locator map,
// rasterised with the repo's own vendored @resvg/resvg-js and bundled
// fonts; no network, no clock, no randomness). This file renders
// nothing: it only proves the committed image is a well-formed PNG
// inside the make.fun limits and copies it to the output directory.
//
// Checks, in order:
//   1. PNG magic bytes (89 50 4E 47 0D 0A 1A 0A)
//   2. file size at most 1 MiB (1,048,576 bytes)
//   3. first chunk is a 13-byte IHDR
//   4. IHDR dimensions are exactly 1024 x 1024
//   5. IHDR bit depth 8 and colour type 6 (RGBA) — exactly what the
//      repo's renderer produces, so a foreign or re-encoded PNG is
//      caught instead of silently copied
//   6. the chunk list contains at least one IDAT chunk (real pixels)
//   7. file ends with an IEND chunk (the literal "IEND" 8 bytes from
//      the end)
// Any failure aborts with a message and a non-zero exit; nothing is
// copied. On success the copy is verified by size and the run is logged.
//
// Usage outside the grader's container:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ENTRY_URL = new URL("./entry.png", import.meta.url);
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const OUT_PATH = join(OUT_DIR, "entry.png");

const ONE_MIB = 1024 * 1024;

function abort(reason: string): never {
  console.error(`main.ts: entry.png rejected — ${reason}`);
  process.exit(1);
}

const png = readFileSync(ENTRY_URL);

const MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (png.length < 8 || !png.subarray(0, 8).equals(MAGIC)) {
  abort("missing PNG signature");
}
if (png.length > ONE_MIB) {
  abort(`size ${png.length} bytes exceeds the 1 MiB cap`);
}
if (png.length < 33 || png.toString("latin1", 12, 16) !== "IHDR") {
  abort("first chunk is not a 13-byte IHDR");
}
const width = png.readUInt32BE(16);
const height = png.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  abort(`dimensions ${width}x${height} are not exactly 1024x1024`);
}
const bitDepth = png[24];
const colourType = png[25];
if (bitDepth !== 8 || colourType !== 6) {
  abort(`IHDR bit depth ${bitDepth} / colour type ${colourType}, expected 8 / 6 (RGBA)`);
}
// Walk the chunk list once: at least one IDAT chunk must exist, and the
// last chunk must be IEND.
let offset = 8;
let sawIdat = false;
let sawIend = false;
while (offset + 8 <= png.length) {
  const len = png.readUInt32BE(offset);
  const type = png.toString("latin1", offset + 4, offset + 8);
  if (type === "IDAT") sawIdat = true;
  if (type === "IEND") { sawIend = true; break; }
  if (len > png.length) abort(`chunk ${type} claims ${len} bytes, file is ${png.length}`);
  offset += 12 + len;
}
if (!sawIdat) abort("no IDAT chunk (no pixel data)");
if (!sawIend) abort("missing IEND trailer");
if (png.toString("latin1", png.length - 8, png.length - 4) !== "IEND") {
  abort("file does not end with an IEND chunk");
}

mkdirSync(OUT_DIR, { recursive: true });
copyFileSync(ENTRY_URL, OUT_PATH);
const copied = statSync(OUT_PATH);
if (copied.size !== png.length) {
  abort(`copy is ${copied.size} bytes, expected ${png.length}`);
}
console.log(`entry.png (${png.length} bytes, ${width}x${height}) -> ${OUT_PATH}`);
