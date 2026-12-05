// news-image-20261205 — layout renderer (Node 22).
// Rasterises page/layout.svg (1024x1024) to entry.png 1024x1024 using
// ONLY this repo's own toolchain:
//   @resvg/resvg-js 2.6.2 from tools/node_modules (already vendored)
//   fonts bundled in tools/fonts (loadSystemFonts: false, pinned files)
// No network, no clock, no randomness.
//
// Font mapping (the layout asks for Arial and Georgia; neither is
// bundled, so resvg falls through to the pinned generic families):
//   Arial / Helvetica / sans-serif -> Liberation Sans (metric-compatible
//     with Arial: same advances, so pre-wrapped lines keep their
//     intended widths; Regular + Bold + Italic all vendored here)
//   Georgia / "Times New Roman" / serif -> Liberation Serif (NOT
//     metric-compatible with Georgia: Georgia is wider with a larger
//     x-height, so serif lines render a little narrower and lighter
//     than a Georgia render would. No Georgia-metric font is bundled,
//     and none was downloaded. See README "Known differences".)
//   Any glyph missing from Liberation falls back to bundled DejaVu Sans.
//
// Image resolution: the layout's <image> hrefs are relative
// ("assets/illustrations/NN-*.png"), so resourcesDir is the repo root
// and the layout lives in page/ (its hrefs resolve against resourcesDir).
//
// QUIRK (verified on the v3 build, 4 Dec): in @resvg/resvg-js 2.6.2,
// setting resourcesDir makes resvg IGNORE fitTo and render at the
// SVG's intrinsic size (1024x1024) — absolute or relative path alike,
// even for a minimal SVG with no images. This script therefore accepts
// the size resvg actually returns: 2800 -> area-average down to 1024
// (kept for reproducibility if the quirk ever changes); 1024 ->
// encode directly. Anything else is an error.
//
// Determinism: no timestamps, no randomness, no network, fixed zlib
// level 9, filter 0 on every row. Two runs from a clean state must be
// byte-identical (sha256 printed at the end for the check).
//
// Usage (node 22):
//   node tools/render.mjs        # writes entry.png at repo root
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";

const TOOLS_DIR = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(TOOLS_DIR, "..");
const SVG_PATH = join(REPO_ROOT, "page", "layout.svg");
const OUT_PATH = join(REPO_ROOT, "entry.png");

const RENDER_W = 2800; // supersample, then area-average down to 1024
const FINAL_W = 1024;
const FINAL_H = 1024;
const MAX_BYTES = 1048576; // 1 MiB cap enforced by main.ts

// Pinned fonts only — never the host system's font set.
const FONT_FILES = [
  "LiberationSerif-Regular.ttf",
  "LiberationSerif-Bold.ttf",
  "LiberationSans-Regular.ttf",
  "LiberationSans-Bold.ttf",
  "LiberationSans-Italic.ttf",
  "DejaVuSans.ttf",
  "DejaVuSans-Bold.ttf",
].map((f) => join(TOOLS_DIR, "fonts", f));

const RESVG_OPTS = {
  fitTo: { mode: "width", value: RENDER_W },
  background: "#fdfbf7",
  resourcesDir: REPO_ROOT,
  font: {
    loadSystemFonts: false,
    fontFiles: FONT_FILES,
    serifFamily: "Liberation Serif",
    sansSerifFamily: "Liberation Sans",
    defaultFontFamily: "Liberation Sans",
  },
};

// Area-average downscale, separable horizontal then vertical pass.
// Each output pixel is the exact box average of the source pixels it
// covers, so the result depends only on the input pixels, never on
// sampling phase or rounding order.
function downscaleAreaAverage(src, srcW, srcH, dstW, dstH) {
  const scaleX = srcW / dstW;
  const scaleY = srcH / dstH;
  const tmp = new Float32Array(dstW * srcH * 4);
  for (let dx = 0; dx < dstW; dx++) {
    const x0 = dx * scaleX;
    const x1 = (dx + 1) * scaleX;
    const xa = Math.floor(x0);
    const xb = Math.ceil(x1);
    for (let y = 0; y < srcH; y++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let x = xa; x < xb; x++) {
        const w = Math.min(x + 1, x1) - Math.max(x, x0);
        const o = (y * srcW + x) * 4;
        r += src[o] * w; g += src[o + 1] * w;
        b += src[o + 2] * w; a += src[o + 3] * w;
      }
      const o = (y * dstW + dx) * 4;
      const inv = 1 / scaleX;
      tmp[o] = r * inv; tmp[o + 1] = g * inv;
      tmp[o + 2] = b * inv; tmp[o + 3] = a * inv;
    }
  }
  const out = Buffer.alloc(dstW * dstH * 4);
  for (let dy = 0; dy < dstH; dy++) {
    const y0 = dy * scaleY;
    const y1 = (dy + 1) * scaleY;
    const ya = Math.floor(y0);
    const yb = Math.ceil(y1);
    for (let dx = 0; dx < dstW; dx++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let y = ya; y < yb; y++) {
        const w = Math.min(y + 1, y1) - Math.max(y, y0);
        const o = (y * dstW + dx) * 4;
        r += tmp[o] * w; g += tmp[o + 1] * w;
        b += tmp[o + 2] * w; a += tmp[o + 3] * w;
      }
      const o = (dy * dstW + dx) * 4;
      const inv = 1 / scaleY;
      const clamp = (v) => Math.max(0, Math.min(255, Math.round(v * inv)));
      out[o] = clamp(r); out[o + 1] = clamp(g);
      out[o + 2] = clamp(b); out[o + 3] = clamp(a);
    }
  }
  return out;
}

// Minimal deterministic PNG writer: 8-bit RGBA, filter 0 per row,
// single IDAT, zlib level 9.
const CRC = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function pngChunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "latin1");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}
function encodePngRgba(width, height, rgba) {
  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    raw[y * (1 + width * 4)] = 0; // filter: None
    Buffer.from(rgba.buffer, rgba.byteOffset + y * width * 4, width * 4)
      .copy(raw, y * (1 + width * 4) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0; // compression, filter, interlace
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", deflateSync(raw, { level: 9 })),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

function main() {
  const svg = readFileSync(SVG_PATH, "utf8");
  // Sanity: the layout must carry the 35 story slots (3 heroes + 10
  // cards + 22 briefs) and the 6 KPI slots, all filled with real 5 Dec
  // news in the Fase 2 session — no scaffold placeholder may survive.
  const heroes = (svg.match(/id="hero-\d+"/g) || []).length;
  const cards = (svg.match(/id="card-\d+"/g) || []).length;
  const briefs = (svg.match(/id="brief-\d+"/g) || []).length;
  const kpis = (svg.match(/id="kpi-\d+"/g) || []).length;
  if (heroes !== 3 || cards !== 10 || briefs !== 22 || kpis !== 6) {
    throw new Error(
      `layout slots wrong: heroes ${heroes}/3, cards ${cards}/10, ` +
      `briefs ${briefs}/22, KPI ${kpis}/6`,
    );
  }
  for (const marker of ["PLACEHOLDER", "FASE 2", "art-slot"]) {
    if (svg.includes(marker)) {
      throw new Error(`layout still contains scaffold marker "${marker}"`);
    }
  }
  // Every picture story must have its illustration on disk; a missing
  // file would render as an empty rect instead of failing loudly.
  const images = [...svg.matchAll(/<image[^>]*href="([^"]+)"[^>]*>/g)].map((m) => m[1]);
  if (images.length !== 13) {
    throw new Error(`expected 13 illustration <image> tags, found ${images.length}`);
  }
  for (const href of images) {
    const p = join(REPO_ROOT, href);
    if (!existsSync(p)) throw new Error(`missing illustration file: ${href}`);
  }
  console.log(`layout SVG: ${svg.length} bytes, slots 3 heroes + 10 cards + 22 briefs + 6 KPI, 13 illustrations on disk`);

  const rendered = new Resvg(svg, RESVG_OPTS).render();
  let pixels;
  if (rendered.width === RENDER_W && rendered.height === RENDER_W) {
    pixels = downscaleAreaAverage(rendered.pixels, RENDER_W, RENDER_W, FINAL_W, FINAL_H);
    console.log(`rendered at ${RENDER_W}x${RENDER_W}, area-averaged down to ${FINAL_W}x${FINAL_H}`);
  } else if (rendered.width === FINAL_W && rendered.height === FINAL_H) {
    // resourcesDir quirk (see above): native 1024 render.
    pixels = Buffer.from(rendered.pixels);
    console.log(`rendered natively at ${FINAL_W}x${FINAL_H} (resourcesDir quirk)`);
  } else {
    throw new Error(`render is ${rendered.width}x${rendered.height}, expected ${RENDER_W}x${RENDER_W} or ${FINAL_W}x${FINAL_H}`);
  }
  const png = encodePngRgba(FINAL_W, FINAL_H, pixels);
  if (png.length > MAX_BYTES) {
    throw new Error(`entry.png ${png.length} bytes exceeds the 1 MiB cap (${MAX_BYTES})`);
  }
  mkdirSync(REPO_ROOT, { recursive: true });
  writeFileSync(OUT_PATH, png);
  const sha = createHash("sha256").update(png).digest("hex");
  console.log(`entry.png: ${png.length} bytes, ${FINAL_W}x${FINAL_H}, sha256 ${sha}`);
}
main();
