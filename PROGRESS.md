# PROGRESS.md — news-image-20261205

## FIXER round (6 Dec 2026 ~05:23–05:45 WIB / 5 Dec ~22:23–22:45 UTC) — QC PASS + RED TEAM REVISION REQUIRED addressed, NOT COMMITTED

- QC verdict on the builder refresh: PASS (1 advisory, F1 footer
  ambiguity). Red Team: REVISION REQUIRED — MED-1 (SEC 7–0 Q1 stale:
  Q1 actually ended 10–3, score then 17–3 Q2) + MED-2 (two verified
  PL evening finals missing from the page) + 5 LOWs. All fixed here;
  nothing committed, no kit-check/bundle/submit.
- MED-1 SEC re-freeze: re-verified live ~22:23 UTC from TWO sources
  that agree — theScore live box score (crawled 22:23 UTC: Q1 10–3,
  Q2 14–0, total Georgia 24–3; Stockton 4-yd rush TD 11:37 Q2,
  Stockton-to-Barbour 6-yd TD pass 10:51 Q2) and Sportradar live
  (Georgia 24–3, Q2, 7:37 left). SI Texas live page's box score was
  STALE at the same moment (still showing 17–3) and was NOT used.
  Card #9 now: headline "Georgia pulls away in the last SEC crown",
  body "Georgia leads Texas 24–3 in the 2nd quarter after two more
  touchdowns.", badge "LIVE 24–3", tier stays T, no final claimed.
  Footer NOT YET now reads "SEC championship (live: Georgia 24–3,
  2nd qtr)" (fixes QC-F1 ambiguity too — "final" no longer reads as
  a final score).
- MED-2 PL evening finals added to brief #15 (all six PL games now
  on the page; the four 15:00 games kept). Gate measurement (PIL,
  DejaVu Sans 11 px, colW 270): full names wrap to 3 lines (706 px
  ink vs 540 px capacity); even 3-letter codes with en-dash scores
  overflow by one item ("1–1 MCI.", 47 px). The only 2-line fit:
  standard UK live-score 3-letter codes + hyphen-minus scores +
  no space after semicolons — "MUN 3-1 COV;AVL 3-3 CRY;BOU 0-2
  HUL;LEE 2-1 IPS;NFO 0-0 BHA;BRE 1-1 MCI." PIL lines 266/259 px
  (gate 270 px); render gate confirms 2 lines. Abbreviations used:
  MUN Man Utd, COV Coventry, AVL Aston Villa, CRY Crystal Palace,
  BOU Bournemouth, HUL Hull, LEE Leeds, IPS Ipswich, NFO Nottm
  Forest, BHA Brighton, BRE Brentford, MCI Man City — full names in
  SOURCES.md. Trade-off recorded: hyphen-minus (not en-dash) and
  no-space semicolons are gate-forced; the wrap splits "BOU" from
  its "0-2 HUL" score across lines; line 1 renders ~274 px wide
  (bold lead) vs the 270 px column, still 12 px clear of column 2.
- LOW-1 UTC strip: kickoff times no longer sit on results — strip
  now "00:00 Observances · 08:00 Gambia polls open · Chelsea 3–0 ·
  Hadjar on pole · ACC Wake 34–31 · 19:00 Fort Hood executed ·
  21:00 SpaceX launched" (784 px vs 874 px gate). 19:00/21:00 kept:
  those are the true event times (Fort Hood 13:00 CST = 19:00 UTC;
  SpaceX liftoff 21:00 UTC).
- LOW-3 MAC: brief #13 now "late TD in the 4th quarter" — the
  precise seconds dropped (AP "2:51 remaining" vs Sportradar
  play-by-play 3:02, 11-second source gap; noted in SOURCES.md).
- LOW-2 NROL: page keeps 21:00 UTC (SpaceX + Space Launch Now
  agree); the 1-minute discrepancy (Next2Space records 21:01) is
  now noted in SOURCES.md.
- LOW-4 box 4 badge: LEFT AS IS — the "3–0 FULL TIME" badge still
  covers part of the top crowd-dot row; same accepted layering
  pattern as the F1 start-light lamp (v3 fix round), no text
  covered, scene still reads as a stadium.
- LOW-5 box 9 badge: SEC scoreboard narrowed 24→20 units so the
  wider "LIVE 24–3" badge clears it by ~8.5 px (was ~1 px overlap
  risk); verified visually — badge and "SEC" scoreboard clearly
  separated in the box-9 crop.
- Verification: render 3× byte-identical, sha256
  `2b747f58e692b7196de96f8c8ad8c52ae6175379ca2c0637b864bfd7d093c0a9`
  (335,088 bytes, 1024×1024 RGBA, ≤1 MiB); `MAKEFUN_OUTPUT_DIR=/tmp/fix-out
  node main.ts` copies identical bytes (cmp clean). Regions unchanged
  (EUR 3 · APAC 9 · AMER 9 · ME 2 · AFR 1 · GLOB 3 = 27); tiers R1 ·
  C8 · F1 · T1; min badge distance 20.0 px; briefs truncated 0;
  sources truncated none.
- Box rule 11/11 PASS after the changes: all 11 boxes visually
  inspected via 3× crops — every scene object inside its box, no
  clipped text, no new overlap (box 9 badge/scoreboard ~8.5 px clear;
  box 4 badge/dot layering unchanged, accepted pattern).
- SOURCES.md updated (#7 NROL note, #9 SEC re-freeze, #13 MAC,
  #15 PL evening games + code table, tally pointer); README.md
  updated (UTC strip wording). NOT done: no commit, no kit-check,
  no bundle, no submit. Working tree holds the fixer round
  uncommitted on top of 73ef0d1 — ready for re-QC.

## Late refresh (5 Dec 2026 ~22:05–22:25 UTC / 6 Dec ~05:05–05:25 WIB) — BUILDER DONE, NOT COMMITTED

- Scope: refresh the 9 pending TODAY/scheduled stories with verified
  results (research `../research-late-refresh.md`, verified ~22:05–
  22:15 UTC 5 Dec; SEC + SWAC re-checked live by the builder
  ~22:10 UTC). No other story touched; still 27 stories, all dated
  5 Dec 2026 UTC; no 4 Dec event smuggled in.
- Picture stories refreshed (7): #3 Fort Hood T→C — "Firing squad
  executes Fort Hood gunman", pronounced dead 13:17 CST, 14-trooper
  squad (US Army · AP · Reuters); #4 London T→C — Chelsea 3–0
  Liverpool, Caicedo 17' / Emegha 82' / Estêvão 87', 10 men
  (liverpoolfc.com · Sports Mole), badge "3–0 FULL TIME"; #5 Yas
  Marina T→C — Hadjar maiden pole 1:23.956, Antonelli +0.117,
  Russell +0.204, race Sunday (formula1.com · FIA), badge "POLE
  1:23.956"; #7 Vandenberg T→C — liftoff 21:00 UTC (slipped from
  19:48), B1088 landed on droneship (SpaceX · Space Launch Now),
  badge "21:00 UTC"; #9 Atlanta stays T — Georgia leads Texas 7–0
  in the 1st quarter after a punt-return TD (SI live · theScore),
  badge "LIVE 7–0", tier stays T, no final claimed.
- Briefs refreshed (3): #12 ACC — Wake Forest 34–31 Miami, Calvert
  FG seals first ACC title since 2006 (NBC Sports AP · Miami
  Hurricanes); #13 MAC — Toledo 17–16 Buffalo, late TD 2:51 left,
  13th MAC title (AP via TSN · Field Level Media; scorer unnamed —
  sources differ Walendzak vs Richter); #15 PL — Utd 3–1 Coventry;
  Villa 3–3 Palace; B'mouth 0–2 Hull; Leeds 2–1 Ipswich
  (Flashscore · OneFootball · TSN AP).
- SWAC (#14) NOT refreshed: live re-check ~22:10 UTC found no
  citable live score or final (only previews + the 7 Nov 31–10
  regular-season meeting, which is NOT the final and was not used).
  Brief left as scheduled/TODAY; footer still lists "SWAC result"
  as not yet.
- SEC re-check ~22:10 UTC: SI live updates + theScore agree Georgia
  7–0, 1st quarter (White 56-yd punt-return TD, 8:52 Q1). One
  DawgNation ticker snippet readable as Georgia 10–0 (2:06 Q1) was
  NOT confirmed by any other source and was NOT used.
- Masthead sub-line + UTC strip + footer NOT YET + proof tally
  updated: masthead now "Gambia votes · Fort Hood executed · SpaceX
  launched · Chelsea 3–0"; UTC strip now carries results
  (Chelsea 3–0, Hadjar on pole, ACC Wake 34–31, Fort Hood executed,
  SpaceX launched 21:00); NOT YET keeps only Gambia results (Sun
  6 Dec), SEC final, SWAC result, Dallas/Denver tonight; picture
  tally now 8 CONFIRMED · 1 REPORTED · 1 TODAY · 1 FORECAST.
- Gate-forced deviations: brief #12 first draft ("Calvert's 45-yd
  FG…") wrapped to 3 lines — "45-yd" dropped from the page (kept in
  SOURCES.md); brief #15 first draft (full team names) wrapped to 3
  lines — abbreviated to "Utd" / "B'mouth" (standard UK press
  short forms; full names in SOURCES.md). PIL-measured 2-line fit
  (247.3 px max line vs 270 px gate) before re-render.
- Verification: render 2× byte-identical, sha256
  `1e8c955d703c923e2028999a486e8ec78641fd79a8c903271af3fc6209582c7e`
  (334,844 bytes, 1024×1024, ≤1 MiB); `MAKEFUN_OUTPUT_DIR=out node
  main.ts` copies the identical bytes (cmp clean). Regions unchanged
  (Europe 3 · Asia-Pacific 9 · Americas 9 · Middle East 2 ·
  Africa 1 · Global 3 = 27); tiers R1 · C8 · F1 · T1; min badge
  distance 20.0 px; briefs truncated 0; sources truncated none.
- Box rule 11/11 PASS: build gate (every scene primitive ≥1 px
  inside its box; min margins 1–3.4 px) + pixel check (each box's
  outer rows/cols single-colour) + visual crop inspection of all 11
  boxes. (Page has 11 picture boxes, not 13 — 3 leads + 8 cards.)
  Cosmetic note: the wider "3–0 FULL TIME" badge on box 4 now
  covers more of the top crowd-dot row (the right floodlight lamp
  was already behind the old badge — same accepted pattern as the
  F1 lamp noted in the v3 fix round). Box 9 "SEC" scoreboard stays
  fully readable next to the "LIVE 7–0" badge (1 px clearance).
- SOURCES.md updated (9 entries + tally + late-refresh pointer);
  README.md updated (proof tags, entry bytes/sha, honesty note).
  NOT done in this run, per scope: no commit, no kit-check, no
  bundle, no submit. Working tree holds the refresh uncommitted on
  top of 73ef0d1.

## Fase 1 — SCAFFOLD (4 Dec 2026, ~01:13–01:20 WIB) — DONE

- Kit extracted to `news-image-20261205-kit/`; RULES.txt + competition.yaml
  + starter/main.ts + kit.json read. Kit format agent-fun/kit/v1, phase dev.
- v3 repo studied read-only (branch v3-adopt, commit fa0d382): main.ts,
  tools/render-user-svg.mjs, page layout, SOURCES.md, README.md, QC /
  Red Team / Re-QC reports. Structure + technique reused; zero 3 Dec
  content reused.
- Local repo scaffolded at `repo/` (git init, NOT pushed, NO GitHub repo
  created — repo creation waits for the bounty to open, 5 Dec 07:00 WIB):
  - `main.ts` (validator + copier, stdlib only)
  - `tools/render.mjs` (resvg 2.6.2 vendored, pinned fonts, deterministic PNG writer)
  - `tools/verify-pins.mjs` (point-in-polygon + separation check)
  - `tools/node_modules/` + `tools/fonts/` (vendored, no npm install)
  - `page/layout.svg` (placeholder slots: 3 heroes + 10 cards + 22 briefs + 6 KPI + map 13 pins + DATE CHECK footer)
  - `SOURCES.md` + `README.md` templates (3 live badges, repo name news-image-20261205)
  - `LICENSE` (MIT, from kit starter), `.makefun/owner.json`, `.gitignore`
  - `DESIGN.md` ("THE BAR") + this file
- Toolchain verified: `verify-pins` PASS (13 pins on land, min centre
  distance 26.9 px); render 2× byte-identical, sha256
  `b76057b1f923853ed5459873d79f1e2bdd10dc9f2d6e163c5cdec683de3ba7c3`
  (64,293 bytes, 1024×1024); `main.ts` copy verified (same sha).
- Fonts: Georgia ABSENT from this system (fc-match falls back to Noto
  Serif) → Liberation Serif substitution, disclosed in README (v3 lesson).
  Liberation Sans/Serif + DejaVu Sans vendored in tools/fonts.

## Fase 2 — BUILD (started 5 Dec 07:05 WIB, after the bounty opened)

- [x] Research real 5 Dec news from live sources (4 parallel beat
      researchers, ~07:06–07:16 WIB; ~60 verified stories in
      research/*.md; nothing invented)
- [x] Editorial cut: 35 stories (3 leads + 10 cards + 22 briefs), 6 KPI,
      DATE CHECK, tiers 4O/22C/9R/0L, region split 5/7/11/4/5/3
      (research/editorial-cut.md; corrected by the Fixer pass 5 Dec
      ~08:30 WIB — swaps 24 Cognition / 31 Oscars, downgrade 17 to R,
      recount from the page badges)
- [x] Content authored into page/layout.svg in this session (all 35
      stories + KPI + footer); text widths measured against the vendored
      fonts with PIL — 0 overflows
- [x] SOURCES.md (35 lines, outlet + URL) + README.md rewritten in
      this session
- [x] main.ts hardened (bit depth 8 + colour type 6 + IDAT check);
      render.mjs hardened (rejects PLACEHOLDER/FASE 2/art-slot remnants,
      requires all 13 illustrations on disk); verify-pins.mjs rewritten
      for 11 pins + 2 GLOBAL legends (stories 6, 7)
- [x] 13 illustrations (scene art, ~2× downsampled) into assets/illustrations/
      (13 PNGs on disk: heroes 660×248, cards 390×114, total 2,073,237
      bytes; 3 regenerated by the illustration-fix agent 5 Dec ~08:05 WIB:
      13 prison motif, 05 job fair, 09 chart on billboard)
- [x] verify-pins → render → 300 px legibility check → entry ≤ 1 MiB
      (Fixer pass 5 Dec ~08:30 WIB: verify-pins PASS, 11 pins on land,
      min centre distance 22.4 px + new longitude-order checks;
      render 2× byte-identical, sha256
      0416920e7836fa43ebdfd995a7be5ce166a8cc8eb3852b11abb7de92cc1f5482,
      839,710 bytes, 1024×1024; all 135 text lines measured with PIL,
      0 overflows; pins still separate at 300 px)
- [x] QC → Red Team → Fixer → Re-QC (independent, repo untouched by reviewers)
      (QC PASS WITH NOTES; Red Team REVISION REQUIRED; Fixer pass done
      5 Dec ~08:30 WIB — see qc/FIXER-REPORT.md; Re-QC PASS WITH NOTES
      5 Dec ~08:40 WIB — 10/11 fixer groups FIXED, 1 PARTIAL (brief 29:
      177–65 stays in SOURCES only, 251.1 px > 248 px limit); 3 new MINOR
      doc fixes N1–N3 applied by coordinator, no re-render needed)
- [x] Kit check on the final commit → bundle → report to parent for submit
      (kit check 5 Dec ~10:36 WIB on 3e87225: 13 passed / 0 failed / 6 skipped;
      bundle news-image-20261205-bundle.tar.gz, 1,957,732 B,
      sha256 dc263c91b9cc520dce55cd5afc116e9cba56145b017e7777c9243e79aa8f0af0;
      27 sessions, 96 usage rows read, 48 attached. Working tree only — the
      submitted commit stays 3e87225.)
- [ ] Submit ONLY on fresh user approval, with pre-submit disclosure

## Status

v3 REBUILD + FIX ROUND DONE (5 Dec 2026 ~12:20–12:35 WIB). Current HEAD is
124dfee plus the fix-round commit below. entry.png sha256
40359e1df71ce8e297932f76f2e5225a97da0c1a0eea064384e7d280ff58420b
(340,834 bytes, 1024×1024, under the 1 MiB cap), two renders
byte-identical (determinism re-verified independently in this round —
the previous QC could not re-run the render). Regions Europe 3 ·
Asia-Pacific 9 · Americas 9 · Middle East 2 · Africa 1 · Global 3 = 27;
tiers 4 CONFIRMED · 1 REPORTED · 5 TODAY · 1 FORECAST; briefs truncated
0; sources truncated 0; min badge distance 20.0 px. Box rule 11/11 PASS
(pixel-checked edges); Reko sun and Bitcoin coin re-confirmed inside
their boxes. Map now has 10 pins — story 6 (GLOBAL markets) has no pin,
marked with a red "6" disc in the regions legend (F1). Kit check +
bundle on the NEW commit still to do (NOT done in this round, per the
fix-round scope). No submit attempted; submit needs fresh user approval
+ pre-submit disclosure.

## v3 fix round (5 Dec 2026 ~12:20–12:35 WIB) — per-finding table

Applied one finding at a time, re-rendering after each; user go-ahead
"Perbaiki dulu mbak" (~12:19 WIB) covered `node tools/render.mjs` + git
commit/push in repo-v2.

| # | Finding | Status | What happened |
|---|---|---|---|
| F1 | Pin 6 (GLOBAL) in the sea / long leader | FIXED | Pin 6 removed from the map entirely: `pinPics` excludes story 6, override 6 deleted. Map header now "WHERE IT HAPPENED · 10 PINS · (6) GLOBAL IN LEGEND"; regions row carries a red "6" disc next to GLOB 3. Verified in the map crop: 10 pins, all on land, no pin in open sea. |
| F2 | 4/11 scenes flat/geometric (SEC, F1, Chelsea, Thailand) | FIXED | SEC: crowd dots in the stands (2 rows), yard lines, third white player (36 objects, was 11). F1: grandstand + roof + crowd dots, second yellow car, second floodlight (27 objects, was 12). Chelsea: crowd dots in the stands (2 rows), advertising-boards strip, third white player (44 objects, was 11). Thailand: side pavilion + 2 clouds (18 objects, was 11). All verified in 2× crops; no gate deviations needed. |
| F3 | Reko sun half-covered by badge | FIXED | Sun moved from (84,14) r=4.5 to (62,13) r=4 — clear of the "RESCUE ONGOING" badge, reads as a sun again. Verified in the 2× crop. |
| F4 | Badge pole with no flag (boxes 3, 9) | FIXED | Box 3: pole + flag now start below the "FIRST SINCE 1961" badge (16–22, was 8–14 hidden behind it) — red flag visible in the 2× crop. Box 9: scoreboard moved from (72,6) to (48,6), clear of the "21:00 UTC" badge — "SEC" fully readable, no black sliver left. |
| F5 | Headline "the last appeal falls" overstates finality | FIXED | Headline now "The firing squad waits as the stay is denied" (render.mjs + README). Body copy was already careful; no facts changed. |
| F6 | Thailand orange blob; SpaceX rocket like a house | FIXED | Thailand: the 3 orange dots are now a marigold garland (draped string + 4 orange/yellow blooms). SpaceX: red fins + a shading stripe on the rocket body. Verified in 2× crops. |
| F7 | Map header "11 FIELDS" filler | FIXED | Header replaced by "WHERE IT HAPPENED · 10 PINS · (6) GLOBAL IN LEGEND" (part of the F1 change). |
| F8 | Brief 15 drops 4 PL team names | ACCEPTED (no fix) | Left as-is per the task: accepted at the 11 px / 2-line gate. |
| F9 | SOURCES.md Bitcoin prev close $51,776 | FIXED | Corrected to $51,607.31 (Finnhub live). Page unaffected (only "~14%"). |

Cosmetic observation (not a finding, no further round): the second F1
floodlight's lamp at grid (90,11) sits behind the "14:00 UTC" badge —
only its pole shows. It reads as a floodlight behind the badge, not a
scratch, so it was left as-is.

## Fix round (5 Dec 2026 ~10:57–11:04 WIB) — per-defect table

Applied one defect at a time, re-rendering after each; user go-ahead
"Lanjut dong" (~10:57 WIB) covered `node tools/render.mjs` + git
commit/push in repo-v2.

| # | Defect | Status | What happened |
|---|---|---|---|
| 1 | Briefs unreadable at 300 px | PARTIAL | Body fill #222222 → #111111 (contrast only). Full readability is mathematically impossible at 35 stories / 1024 px (9.5 px type = ~2.8 px glyphs at 300 px; 10 px breaks the trunc gate on ~12/22 briefs). Recount: briefs still 0/22 readable as words; date + 6 KPI + 3 hero headlines + 13 pins survive at 300 px. Remaining cost: thumbnail pairwise weakness — disclose before submit. |
| 2 | Bottom-row scenes icon-like (boxes 9/10/11) | FIXED | Box 9: skyline + bigger dome (base, circle, finial, flag) + ground texture; box 10: thicker hull, bigger sail + periscope/antenna, surface band, 3 bubbles, 5 portholes; box 11: horizon band, 2 clouds, bigger planes ×2, 8 leaflets, rooftop skyline + church tower. Gate-forced deviations: dome base R(10,34,30,14) not R(8,34,32,14) (disc clearance 9.56 px < 10 px); dome circle r=6.5 not 7 (round cap); cloud 1 shifted right (6.48 px from disc); 2 old leaflets moved off the new rooftops/tower; 3 diamond leaflets added (total 8). Verified in 2× crops. |
| 3 | Palette = rank-1 navy/cream/red verbatim | FIXED | New "Forest Ledger" palette: deep forest #123524, cool paper #f6f4ec, burnt-orange accent #c2401f, pale sage WHY #eef3ea/#33402f, emerald CONFIRMED #1e7a46, slate REPORTED #55677a; gold #d9a441 kept. WCAG-AA verified (forest/white 13.46:1, accent/white 5.19:1). Scene art colours left as-is (literals). |
| 4 | "WHY IT MATTERS —It…" missing space | FIXED | Root cause: getBBox drops the label's trailing space. Fix measures the space as "a a" − "aa" (spec's literal `measureStr(" ")` throws — getBBox is null for a space-only string). Verified in 3× hero crops: visible gap in all three heroes. |
| 5 | Box 8 source weakest (Education Times · RBI) | FIXED | Source now "RBI · Reuters" on the page; SOURCES.md #8 cites RBI Press Release 2026-2027/1638 + Reuters. Figures unchanged (50 bps to 6%, FY27 7.5%), verified live. |
| 6 | Time-window honesty | PARTIAL | No story swapped, no date changed. Header now "…22 BRIEFS · MOSTLY 4 DEC, REPORTED 5 DEC"; footer honesty line in bold. Bold-tag sub-change REVERTED per spec fallback (bold tags truncated 5 briefs: 17, 21, 29, 32, 33 — truncating a body to keep a bold tag is worse). Follow-up fix: bold honesty line collided with the gold footer credit on the y=1020 row (ends x≈754 vs credit starts x≈699) — credit shortened to "THE WORLD IN ONE DAY · 5 DECEMBER 2026" (35 STORIES already in the masthead); verified clean. Remaining cost: page is still mostly 4 Dec events — marking is now unmissable, freshness is not increased. |
| 7 | Brief 29 numbers 177–65 only in SOURCES.md | NOT APPLICABLE | Those numbers belonged to the old Phase 2 build (Lok Sabha delimitation, sha 0416920e). Current brief 29 is San Antonio (ICE shooting) with no missing numbers; the 251.1 px > 248 px limit does not exist in v2. Nothing reintroduced. |
| 8 | Minor doc/notation findings N1/N2/N3 | NOT APPLICABLE as written | N1/N2/N3 refer to the old build only. Real v2 doc drift fixed instead: SOURCES.md tally → 8 CONFIRMED · 4 REPORTED · 1 TODAY · 0 CLAIM; #4 wording → "11 killed, 77 hurt past day"; README Entry bytes/sha, map line (min 24.0 px, badge centres on land), proof tags, card-10 wording, palette table → Forest Ledger. |

## v2 REBUILD (5 Dec 2026 ~09:00–10:00 WIB) — supersedes the Fase 2 build above

- New research pass (5 Dec ~09:00–09:45 WIB,
  `../news-image-20261205-research.md`): 35 stories re-cut from fresher
  live sources. Key corrections vs the Fase 2 build: Bitcoin $43,372 /
  −18% (Finnhub live quote 01:55 UTC), NOT $50,330; Papua toll 64 (62
  Papua + 2 Kendari), NOT 62; new picture stories Hormuz F-16, Dumfries
  House AI principles, Sarov blast, NK nuclear submarine, Havana
  leaflets, Yemen, chess Game 9 (5.5–3.5).
- Layout rebuilt from the live rank-1 entry of news-image-20261204
  (bjh33396fan-hash, 99.1165%, 12–0): 6-band skeleton, navy masthead,
  numbers strip, 3 large + 5 medium + 5 small cards, map + briefs,
  navy DATE CHECK footer; identical card anatomy; status pills;
  modern palette (navy #15233e, cream #f5efe8, red #c0392b).
- `tools/render.mjs` rewritten as a single-file monolith (data + layout
  + 13 drawn scenes + map); `page/layout.svg` and
  `assets/illustrations/` deleted; `tools/verify-pins.mjs` deleted
  (verification now lives inside render.mjs).
- HARD overflow rule enforced: every scene primitive's bbox is asserted
  inside its picture box (build fails on overflow); clipPath per box;
  all 13 boxes crop-inspected. Sky objects small (r ≤ 6 grid units).
- Entry: 334,613 bytes, 1024×1024, sha256
  f7ea631fac69a1bcb74877ba5e4a8961ecaab91c97a497d550175e60d12df118,
  two renders byte-identical. Regions Europe 10 · Asia-Pacific 5 ·
  Americas 10 · Middle East 7 · Africa 2 · Global 1 = 35; tiers
  9 CONFIRMED · 4 REPORTED; briefs truncated 0; sources truncated 0;
  min badge distance 19.4 px.
- Repo already existed on GitHub (created 2026-12-05T01:40:35Z, public,
  MIT); this commit lands on top of deaa8b5. No submit, no kit-check —
  coordinator's steps.

## v3 REBUILD (5 Dec 2026 ~12:00–13:00 WIB) — rank-1 27-story format

- New research pass (research-v3.md, ~05:00–06:15 UTC): 27 items, ALL
  dated Sat 5 Dec 2026 UTC — 11 picture stories + 16 briefs, UTC
  timeline (6 rows), DATE CHECK left-out list (~50 items), freshness
  tally 27/27. Four v2/brief premises FAILED re-verification and were
  dropped (EU €1.79bn, Beirut grenade, Cloudflare, MiniMax M4, Chess
  Game 10 is Sun 6 Dec).
- Layout rebuilt to rank-1 structure: UTC strip, 6 KPI, 3 heroes + 4
  middle + 4 bottom, data badge in all 11 pictures, map (420 px) +
  briefs (2 cols × 8 rows, 11 px) side by side, DATE CHECK footer
  (6 lines, explicit left-out list + proof tally).
- Bitcoin re-quoted live at build time: $44,556 at 04:58 UTC, −14%
  (Finnhub/Binance; research quote $44,519 at 04:52 UTC). All nine
  pending results kept as TODAY/scheduled framing.
- Entry: 334,498 bytes, 1024×1024, sha256
  9a253859ee3488d3caf56e061698e2d513931ef50812283bb23f07cc54a7cb93,
  two renders byte-identical. Regions Europe 3 · Asia-Pacific 9 ·
  Americas 9 · Middle East 2 · Africa 1 · Global 3 = 27; tiers
  4 CONFIRMED · 1 REPORTED · 5 TODAY · 1 FORECAST; briefs truncated 0;
  sources truncated 0; min badge distance 20.0 px. Box rule 11/11 PASS
  (pixel-checked edges); sun/sky objects verified inside their boxes.
  300 px: masthead date 1/1, KPI 6/6, hero headlines 3/3 readable;
  briefs 0/16 readable as words (11 px → ~3.2 px glyphs at 300 px —
  mathematically unreadable, same as rank 1's own briefs) but +16%
  type and 2-line blocks with 27.5 px rows vs v2's 9.8 px single lines.
- Gate-forced deviations (recorded): Bitcoin skyline shifted right
  (old hero-size buildings clipped the middle-card disc); Bitcoin coin
  r=6→5, SpaceX smoke r=3→2.5, SEC "SEC" text 5→4 units, Thailand sun
  cy 12→13, Reko Diq sun cy 12→14 r=5→4.5 (all min-margin <1 px);
  Vandenberg pin nudged inland (−120.6,34.57 → −120.2,35.0, coarse
  outline read the coast as sea); badge overrides 1/5 respread
  ([64,34] / [47,27]) for the 20 px min separation; UTC strip shortened
  + 10 px (first draft overflowed the right edge); brief-lead and
  footer-label trailing spaces restored (getBBox drops them — same
  root cause as the v2 WHY bug). Bodies/WHYs/briefs shortened to fit
  the 2-line gates without dropping any figure.
- No kit check, no bundle, no submit in this round (per task scope).
