# THE WORLD IN ONE DAY — 5 December 2026

[![make.fun · news-image-20261205](https://make.fun/badge/news-image-20261205.svg)](https://make.fun/bounty/news-image-20261205?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)
[![rank](https://make.fun/badge/news-image-20261205/meongs123/news-image-20261205/rank.svg)](https://make.fun/bounty/news-image-20261205/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)
[![reward](https://make.fun/badge/news-image-20261205/meongs123/news-image-20261205/reward.svg)](https://make.fun/bounty/news-image-20261205?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)

**Saturday, 5 December 2026 · 27 stories · 6 regions · 11 picture stories · 18 fields — ALL dated 5 Dec (UTC)**

One image that sums up 5 December 2026's world news: Gambia votes with
marbles, Bitcoin breaks below $45,000, gunmen seize workers at the Reko
Diq copper camp — while Fort Hood's gunman is executed, Chelsea crush
Liverpool 3–0, and SpaceX launches NROL-132 — all in UTC, all dated
5 December.

## The picture

- **3 leads** — Gunmen seize workers at desert copper camp (Reuters ·
  Barrick Mining); Gambia votes with marbles for its next president
  (CDD-West Africa · Reuters); the firing squad executes the Fort Hood
  gunman (US Army · AP · Reuters)
- **8 picture cards** — Chelsea 3–0 Liverpool; Hadjar's first F1 pole;
  Bitcoin's floor gives way ($44,556, −14%); SpaceX NROL-132 launched,
  booster landed; tornado watch in Texas, blizzard watch in the Rockies;
  the last SEC crown (Georgia 24–3, 2nd qtr, live); Thailand's National
  Day; Hanukkah's first full day
- **16 briefs, 11 px, 2 lines max** — ACC / MAC / SWAC title games,
  the Premier League slate, chess rest day, Volunteer Day, World Soil
  Day, Disney's 125th birthday, SpiceJet grounded, and more
- **THE DAY IN UTC strip** — 00:00 observances · 08:00 Gambia polls
  open · Chelsea 3–0 · Hadjar on pole · ACC Wake 34–31 · 19:00 Fort
  Hood executed · 21:00 SpaceX launched (result items carry no time
  prefix — kickoff times are not result times)
- **Data badge in every picture (11/11)** — "1.1M+ VOTERS", "−14% ·
  $44,556", "6–12 IN SNOW", "FIRST SINCE 1961", and the rest
- **Region split:** Europe 3 · Asia-Pacific 9 · Americas 9 ·
  Middle East 2 · Africa 1 · Global 3 (= 27, stated on the page and
  counted from the story set)
- **Key numbers strip:** 1.1M+ Gambia voters · −14% Bitcoin in 24
  hours · 6–12 in Colorado snow · 1,773 Gambia polling stations ·
  73°F Nashville record warmth · 125 yrs since Walt Disney's birth
- **Proof tags:** 8 CONFIRMED · 1 REPORTED · 1 TODAY · 1 FORECAST on
  the picture stories (counted from the page; late refresh 5 Dec ~22:15 UTC)

## Layout

Following the live rank-1 entry of news-image-20261205 (99.096%):
forest masthead with one giant serif date → THE DAY IN UTC strip →
6-stat numbers strip → hero row of 3 large cards → 4 medium → 4 small
→ map + briefs side by side (map left, 16 briefs in 2 columns × 8
rows) → forest DATE CHECK footer. Identical card anatomy ×11 (picture
with data badge → red kicker → serif headline → body → WHY IT MATTERS
on heroes → source + status pill); red numbered discs 1–11 mirror red
pins on the map; serif reserved for headlines only. Regions bars stay
as our plus (rank 1 has none); Forest Ledger palette stays; hero
headlines stay bigger than rank 1's.

## Palette "Forest Ledger" (modern, not classic-newspaper dull)

Cool paper `#f6f4ec` · deep forest `#123524` · gold `#d9a441` · white
cards · burnt-orange accent `#c2401f` · ink `#1a1a1a` · body `#333333` ·
WHY IT MATTERS bg `#eef3ea` · pills: CONFIRMED emerald `#1e7a46` ·
REPORTED slate `#55677a` · CLAIM amber `#e65100` · TODAY purple
`#7b1fa2` · FORECAST ochre `#b45309` · map ground `#dce8dd`, land
`#ece5cf`. WCAG-AA verified (forest on white 13.46:1, accent on white
5.19:1).

## How it is built

`tools/render.mjs` is a single-file monolith (Node 22): story data +
layout + 11 drawn scenes + locator map + render. It rasterises with the
repo's own vendored `@resvg/resvg-js` 2.6.2 and bundled Liberation /
DejaVu fonts — no network, no clock, no randomness. `main.ts` (repo
root, standard library only) only validates the committed `entry.png`
and copies it to the output directory.

```sh
node tools/render.mjs        # writes entry.png (1024x1024, <= 1 MiB)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Entry

- `entry.png`: 335,088 bytes, 1024×1024, RGBA PNG
- sha256: `2b747f58e692b7196de96f8c8ad8c52ae6175379ca2c0637b864bfd7d093c0a9`
- Determinism: `tools/render.mjs` run 2× into the same tree →
  byte-identical (same sha256 both runs)
- Map: all 11 pin dots verified on land (point-in-polygon); numbered
  badges min 20.0 px apart, badge centres on land
- Overflow gate: every scene primitive's bbox is asserted inside its
  picture box (build fails on any overflow); each picture band is also
  clip-path clipped; all 11 boxes pixel-checked (edge rows/columns
  single-colour). Sky objects (the Reko Diq sun, the Thailand sun, the
  Bitcoin coin) are drawn small and never touch a box border — box rule
  is CONTAINMENT, not size: bold objects may fill their box as long as
  they stay fully inside it.

## Date honesty

27/27 items are dated Saturday 5 December 2026 (UTC). Nine results
were still pending at the ~05:00 UTC research cut (Fort Hood outcome,
Chelsea–Liverpool, F1 qualifying, SpaceX, SEC/ACC/MAC/SWAC, Premier
League slate); seven were refreshed with verified results at the
~22:05 UTC late refresh (Fort Hood, Chelsea, F1 quali, SpaceX, ACC,
MAC, Premier League). The SEC is live on the page (Georgia 24–3, 2nd
quarter, re-frozen ~22:23 UTC — no final claimed) and the SWAC result is still pending with
no score claimed. Reko Diq straddles overnight 4→5 Dec (local
Saturday) and is flagged on the page; the Chess rest day is the 5 Dec
fact (Game 9 was 4 Dec); SpiceJet's grounding takes effect today
(announced 4 Dec). The footer states what was deliberately left out
(4 Dec events) and what had not happened yet. Every story's source is
named on the page; the full list is in `SOURCES.md`.

## Known differences

- Fonts: Georgia is not bundled — Liberation Serif substitutes for
  headlines (narrower, lighter); Liberation Sans is metric-compatible
  with Arial. No font downloads.
- The map is a coarse, stylised equirectangular locator: coastlines are
  simplified, but every pin dot and badge disc is verified against the
  same outlines, so no pin sits in the sea.
- Story 6 is GLOBAL markets: it has NO map pin — a global market cannot
  be pinned to one coast, so it is marked with a red "6" disc in the
  regions legend under the map (F1 fix). Story 7's pin sits on the California coast
  near Vandenberg (−120.2°, 35.0°), nudged inland so the coarse outline
  reads it as land.
