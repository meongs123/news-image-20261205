# THE WORLD IN ONE DAY — 5 December 2026

[![make.fun · news-image-20261205](https://make.fun/badge/news-image-20261205.svg)](https://make.fun/bounty/news-image-20261205?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)
[![rank](https://make.fun/badge/news-image-20261205/meongs123/news-image-20261205/rank.svg)](https://make.fun/bounty/news-image-20261205/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)
[![reward](https://make.fun/badge/news-image-20261205/meongs123/news-image-20261205/reward.svg)](https://make.fun/bounty/news-image-20261205?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)

**Saturday, 5 December 2026 · 35 stories · 6 regions · 13 picture stories · 13 fields**

One image that sums up 5 December 2026's world news: a US jet goes down
near the Strait of Hormuz, Bitcoin breaks below $45,000 in a day of panic,
and Papua's unrest toll climbs to 64 — while Gambia votes, Kyiv mourns,
and Gukesh keeps chasing Sindarov in the world chess final.

## The picture

- **3 leads** — US jet falls into the Gulf as Hormuz tensions spike
  (DW · The Guardian · AP); Bitcoin breaks below $45,000, down ~18%
  (Finnhub live quote · TradingView); Papua unrest toll climbs to 64
  (AP · Reuters · The Guardian)
- **10 picture cards** — Kyiv mourns 11 killed; Gambia votes; King and
  tech chiefs set out ten AI rules; Sarov nuclear-centre blast kills five;
  RBI lifts rates to 6%; America sheds 6,000 jobs; N. Korea's nuclear
  sub exterior nearly done; mystery planes rain leaflets over Havana;
  Yemen slides toward catastrophe; Gukesh trails Sindarov 5.5–3.5
- **22 one-line briefs** — the rest of the day, numbers and UPDATE /
  FORECAST / CLAIM tags kept (never shorten a brief by dropping a figure)
- **Region split:** Europe 10 · Asia-Pacific 5 · Americas 10 ·
  Middle East 7 · Africa 2 · Global 1 (= 35, stated on the page and
  counted from the story set)
- **Key numbers strip:** −18% Bitcoin in one day · 64 killed in Papua
  unrest · 11 killed, 77 hurt in Ukraine · 38,601 children deported
  since 2022 · 6,000 US jobs lost in November · 8,700 t North Korean
  nuclear submarine
- **Proof tags:** 8 CONFIRMED · 4 REPORTED · 1 TODAY · 0 CLAIM on the
  picture stories (counted from the page; the one CLAIM item, #33 Rubio,
  is a brief and carries its tag on the page)

## Layout

Six bands, following the live rank-1 entry of news-image-20261204
(bjh33396fan-hash, 99.1165%, 12–0): navy masthead with one giant serif
date → 6-stat numbers strip → hero row of 3 large cards → 5 medium →
5 small → map + briefs → navy DATE CHECK footer. Identical card anatomy
×13 (picture → red kicker → serif headline → body → WHY IT MATTERS on
heroes → source + status pill); red numbered discs 1–13 mirror red pins
on the map; serif reserved for headlines only. The 22 briefs live in
their own band so the picture cards keep large, readable type.

## Palette "Forest Ledger" (modern, not classic-newspaper dull)

Cool paper `#f6f4ec` · deep forest `#123524` · gold `#d9a441` · white
cards · burnt-orange accent `#c2401f` · ink `#1a1a1a` · body `#333333` ·
WHY IT MATTERS bg `#eef3ea` · pills: CONFIRMED emerald `#1e7a46` ·
REPORTED slate `#55677a` · CLAIM amber `#e65100` · TODAY purple
`#7b1fa2` · map ground `#dce8dd`, land `#ece5cf`. WCAG-AA verified
(forest on white 13.46:1, accent on white 5.19:1).

## How it is built

`tools/render.mjs` is a single-file monolith (Node 22): story data +
layout + 13 drawn scenes + locator map + render. It rasterises with the
repo's own vendored `@resvg/resvg-js` 2.6.2 and bundled Liberation /
DejaVu fonts — no network, no clock, no randomness. `main.ts` (repo
root, standard library only) only validates the committed `entry.png`
and copies it to the output directory.

```sh
node tools/render.mjs        # writes entry.png (1024x1024, <= 1 MiB)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Entry

- `entry.png`: 338,630 bytes, 1024×1024, RGBA PNG
- sha256: `46f8e95e136ef011e3d0483d49dd08312200c342b6fe41d13882f7a24f6fd9e9`
- Determinism: `tools/render.mjs` run 2× into the same tree →
  byte-identical (same sha256 both runs)
- Map: all 13 pin dots verified on land (point-in-polygon); numbered
  badges min 24.0 px apart, badge centres on land
- Overflow gate: every scene primitive's bbox is asserted inside its
  picture box (build fails on any overflow); each picture band is also
  clip-path clipped; all 13 boxes crop-inspected. Sky objects (the
  Aden sun, the Bitcoin coin) are drawn small — radius ≤ 6 grid units —
  and never touch a box border.

## Date honesty

Most items are 4 Dec events first reported 5 Dec in Asian time zones;
Gambia voting, the Bitcoin slide and the Cloudflare/MiniMax items are
genuinely 5 Dec. The footer states this, plus what was left out (not
5 Dec) and what had not happened yet on the morning of 5 Dec. Every
story's source is named on the page; the full list is in `SOURCES.md`.

## Known differences

- Fonts: Georgia is not bundled — Liberation Serif substitutes for
  headlines (narrower, lighter); Liberation Sans is metric-compatible
  with Arial. No font downloads.
- The map is a coarse, stylised equirectangular locator: coastlines are
  simplified, but every pin dot and badge disc is verified against the
  same outlines, so no pin sits in the sea.
- Story 1 is the Strait of Hormuz (water, not a city): its pin sits on
  Bandar Abbas (56.27°E, 27.18°N), the port city on the strait's
  northern shore — the nearest land.
