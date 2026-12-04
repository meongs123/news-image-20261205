# THE WORLD IN ONE PAGE — 5 December 2026

[![make.fun · news-image-20261205](https://make.fun/badge/news-image-20261205.svg)](https://make.fun/bounty/news-image-20261205?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)
[![rank](https://make.fun/badge/news-image-20261205/meongs123/news-image-20261205/rank.svg)](https://make.fun/bounty/news-image-20261205/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)
[![reward](https://make.fun/badge/news-image-20261205/meongs123/news-image-20261205/reward.svg)](https://make.fun/bounty/news-image-20261205?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)

**Saturday, 5 December 2026 · 35 stories · 6 regions · 13 picture stories · [N] fields**

> SCAFFOLD (Fase 1, 4 Dec 2026): this README is a template. The news of
> 5 December does not exist yet — every story, number and illustration
> on the page is a PLACEHOLDER until Fase 2 fills it with real, sourced
> 5 Dec news. Nothing below the line "The picture" is true yet.

One image that sums up 5 December 2026's world news: [FASE 2: three
leads in one sentence each — the day's most consequential stories].

## The picture

- **3 leads** ([FASE 2])
- **10 picture cards** ([FASE 2])
- **22 one-line briefs** — the rest of the day
- **Region split:** Europe N · Asia-Pacific N · Americas N · Middle East N ·
  Africa N · Global N (= 35, stated in the page footer and counted from the
  layout SVG before rendering)
- **Key numbers strip:** [FASE 2: the 6 KPI values, verbatim from the page]
- **A location map** ("THE DAY ON THE MAP") with pins 1–13, one per picture
  story — every pin verified on land by `tools/verify-pins.mjs`
  (point-in-polygon + min centre distance; a GLOBAL story gets a globe
  legend instead of a pin)
- **DATE CHECK footer:** items deliberately left out ([FASE 2]) plus items
  not yet happened ([FASE 2])
- **Proof tags (tier) on every story:** O = OFFICIAL, C = CONFIRMED
  (Reuters/AP/wire), R = REPORTED (single-outlet report), L = CLAIM
  (unverified). This page: [FASE 2: tally, counted from the page].
- **13 full illustrations**, one per picture story — detailed scene art,
  not flat geometric shapes.

## How the picture was built

The layout file `page/layout.svg` (1024×1024) and the 13 illustrations
in `assets/illustrations/` are the entry's own artwork. The SVG is not
pasted into `main.ts`, and no file from outside this repo was copied
into it except the vendored toolchain (see below).

`tools/render.mjs` rasterises the layout with the repo's own toolchain
only: `@resvg/resvg-js` 2.6.2 from `tools/node_modules` (already
vendored), fonts bundled in `tools/fonts`, `loadSystemFonts: false`,
fonts pinned by explicit file list. The SVG's `<image>` hrefs are
relative (`assets/illustrations/…`), so the renderer is pointed at the
repo root as `resourcesDir` and the SVG lives in `page/`.

Illustrations are downsampled to ~2× their displayed size before
committing (heroes 330 px wide → 660 px; cards 195 px wide → 390 px)
with Lanczos. [FASE 2: record the byte totals + the control-render
comparison here, as v3 did.]

Determinism: no network, no clock, no randomness, fixed zlib level 9.
Two renders from a clean state are byte-identical — both sha256
`[FASE 2: sha of the final entry.png]` ([N] bytes, 1024×1024, under the
1 MiB cap). `entry.png` is pre-rendered and committed; `main.ts` only
validates it (PNG signature, 1 MiB cap, IHDR dimensions ≤ 1024, IEND
trailer) and copies it to the output directory.

## Known differences from a Georgia render

The layout asks for Georgia, a commercial font absent from this system.
The closest bundled serif is Liberation Serif, which is narrower with a
smaller x-height, so the masthead date and the 13 serif headlines render
a little narrower and lighter than a Georgia render would. No
Georgia-metric font is bundled, and none was downloaded. Sans text uses
Liberation Sans, which is metric-compatible with the layout's Arial, so
sans lines keep their intended widths.

## Build

```sh
node tools/verify-pins.mjs   # map pins on land + separated (run after any map edit)
node tools/render.mjs        # renders entry.png (needs tools/node_modules; see tools/package.json)
```

## Sources

Sourcing line per story on the page; full outlet + URL list in `SOURCES.md`.
Borderline stories (event 3–4 Dec, covered 5 Dec) are marked UPDATE on the
page and never claimed as 5 Dec events. All stories on the page were
published or updated 5 December 2026.
