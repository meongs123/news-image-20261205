# THE WORLD IN ONE PAGE — 5 December 2026

[![make.fun · news-image-20261205](https://make.fun/badge/news-image-20261205.svg)](https://make.fun/bounty/news-image-20261205?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)
[![rank](https://make.fun/badge/news-image-20261205/meongs123/news-image-20261205/rank.svg)](https://make.fun/bounty/news-image-20261205/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)
[![reward](https://make.fun/badge/news-image-20261205/meongs123/news-image-20261205/reward.svg)](https://make.fun/bounty/news-image-20261205?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)

**Saturday, 5 December 2026 · 35 stories · 6 regions · 13 picture stories · 9 fields**

One image that sums up 5 December 2026's world news: a Gaza stabilisation
force is coming in 30–60 days, Wall Street routs on an AI sell-off, and
Kherson left without heat as winter bites — while Gambia votes, US jobs shrink, Bitcoin
slides towards $50,000, and November becomes the first month ever above
+2°C.

## The picture

- **3 leads** — Gaza force (AP, Doha), Wall Street rout (AP), Kherson
  without heat + Putin's Donbas ultimatum (Al Jazeera live)
- **10 picture cards** — Gambia votes today; US jobs −6,000; Bitcoin
  towards $50,000; November +2.05°C; Papua riots (62 killed); RBI +50 bps
  to 6%; Yoon's sentence cut 30 → 23 years; Ethiopia merges PM and
  president; Putin in India; Bolton sentenced to 6 months
- **22 one-line briefs** — the rest of the day, numbers and UPDATE suffixes
  kept verbatim (v3 lesson: never shorten a brief by dropping a figure)
- **Region split:** Europe 5 · Asia-Pacific 7 · Americas 11 · Middle East 4 ·
  Africa 5 · Global 3 (= 35, stated in the page footer and counted from the
  story set)
- **Key numbers strip:** −1.5% S&P 500 Friday (7,297.07) · $50,330 Bitcoin,
  lowest since Aug 2024 · −6,000 US jobs in November · +2.05°C November vs
  pre-industrial · 62 killed in Papua riots — police say · 1,146,474 registered voters,
  Gambia — verbatim from the page
- **A location map** ("THE DAY ON THE MAP") with 11 pins, one per picture
  story with a land location — every pin verified on land by
  `tools/verify-pins.mjs` (point-in-polygon + min centre distance; stories
  6 Bitcoin and 7 climate are GLOBAL and get a globe legend instead of a
  pin, never a pin glued to a coast)
- **DATE CHECK footer:** items deliberately left out (Maduro "arrest" claim
  with no wire confirmation; Skripal inquiry, published 4 Dec 2025; events
  too old) plus items not yet happened (Gambia result, Hasan execution
  outcome, Chelsea–Liverpool)
- **Proof tags (tier) on every story:** O = OFFICIAL, C = CONFIRMED
  (Reuters/AP/wire), R = REPORTED (single-outlet report), L = CLAIM
  (unverified). This page: 4 OFFICIAL · 22 CONFIRMED · 9 REPORTED ·
  0 CLAIM (counted from the story set)
- **13 full illustrations**, one per picture story — detailed scene art,
  not flat geometric shapes. Heroes downsampled to 660×248, cards to
  390×114 (~2× displayed size) with Lanczos.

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
with Lanczos. Illustrations total 2,073,237 bytes (13 PNGs). No full-res
control render: the raw generations were deleted after downsampling, so
the committed 2× files are the only art.

Determinism: no network, no clock, no randomness, fixed zlib level 9.
Two renders from a clean state are byte-identical — both sha256
`0416920e7836fa43ebdfd995a7be5ce166a8cc8eb3852b11abb7de92cc1f5482`
(839,710 bytes, 1024×1024, under the 1 MiB cap). `entry.png` is pre-rendered and committed; `main.ts` only
validates it (PNG signature, 1 MiB cap, IHDR dimensions ≤ 1024, bit
depth 8 + colour type 6, an IDAT chunk present, IEND trailer) and copies
it to the output directory.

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
published or updated 5 December 2026. Research was done live on 5 Dec from
AP, Reuters, AFP/Copernicus, Élysée, NASA, IOM, CAF and the outlets listed
in SOURCES.md; nothing was invented. Three clock times appear on the page,
all 5 Dec UTC and consistent: Gambia polls 08:00–17:00 UTC and the Hasan
execution scheduled 19:00 UTC.
