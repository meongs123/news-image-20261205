# DESIGN.md — news-image-20261205: THE BAR

## The entry

One image, 1024×1024, ≤ 1 MiB, that sums up Saturday 5 December 2026's
world news so a viewer who missed the day can tell what happened from
the image alone. Judge: z-ai/glm-5.3-flash, pairwise, no news feed, no
day told — it judges by what the image itself shows. Criteria, in
order: (1) one day's news, names that day; (2) selection + breadth
across regions and fields; (3) reads — each story clear from its
picture + short labels, nothing self-contradictory, implausible or
known-false; (4) faithful — as reported, no hype, no speculation as
fact; (5) craft — one clear composition, cleanly drawn, legible at
about 300 px across, no smears, artefacts or garbled text.

## THE BAR (standing, from the winners recipe + v3 lessons)

- **35 stories, no filler:** 3 leads + 10 picture cards + 22 briefs.
  Region split counted from the set, stated in the footer (v3: 6+10+6+4+5+4).
  Every story dated 5 Dec (event or first report, any timezone);
  borderline 3–4 Dec events marked UPDATE, never claimed as 5 Dec.
- **Numbers stay in:** briefs are never shortened by dropping a figure,
  a percentage, or an UPDATE suffix (v3 lesson — 8 briefs lost material
  numbers and had to be restored by Fixer; brief #14 even changed meaning).
- **6 KPI, verbatim:** the key-numbers strip carries the day's six
  sharpest figures, exactly as sourced, and the README repeats them
  verbatim — checked by QC against the page.
- **Illustrations are scene art, not geometry:** 13 detailed,
  layered, textured illustrations (one per picture story), downsampled
  to ~2× displayed size. Plain geometric game art is permanently banned.
  At 300 px the picture must still read: masthead date, 6 KPI values,
  13 headlines, 13 pins as separate dots.
- **Map pins on land, separated:** every pin centre inside a land
  polygon (verified by `tools/verify-pins.mjs`, point-in-polygon),
  min centre distance ≥ 2r + 3 px at r = 3.5 (v3 fix: 10.8 px). A GLOBAL
  story gets a "N · GLOBAL" globe legend, never a pin glued to a coast
  (v3 lesson — pin 3 sat on West Africa). Europe + US clusters spread,
  checked on the 300 px downscale.
- **DATE CHECK footer:** what was deliberately left out (wrong-date
  events, unverified/dropped stories, not-yet-happened events) is stated
  on the page. SOURCES.md must agree with the page word for word
  (v3 lesson — SOURCES #27 claimed an UPDATE mark the page lacked).
- **Proof tags honest:** O/C/R/L per story from source strength;
  default REPORTED when in doubt; nothing inflated to OFFICIAL/CONFIRMED.
  Tally counted from the page, stated in the footer.
- **Fonts:** Georgia → Liberation Serif (narrower/lighter — disclosed,
  never claimed "near-identical" without qualification); Arial →
  Liberation Sans (metric-compatible). No font downloads. Gelasio probe
  is OPTIONAL in Fase 2, only if width + OFL licence both verify.
- **Determinism:** no network/clock/randomness; fixed zlib level 9;
  render 2× byte-identical before any submit claim. `main.ts` is a
  validator + copier (stdlib only), never a renderer.
- **Kit gate first:** kit check runs on the final commit BEFORE any
  submit decision. thinking_reproduces ≥ 30% authored / ≤ 40% unwritten
  is a hard gate — the Fase 2 session must author its lines in its own
  post-opening session (see PHASE2-HANDOFF.md); do not paste scaffold
  lines in and call them authored, and do not re-type kit/v3 lines.
- **Disclosure before submit:** known defects + their judging cost are
  stated to the user BEFORE submit is executed. No submit without fresh
  user approval. Force_Last: the last submission before the deadline
  is the final entry — never re-submit without fresh approval.

## Layout (v3 structure, reused)

Masthead 0–100 (navy, serif date 36 px) · KPI strip 100–141 (6 boxes) ·
heroes 141–375 (3 leads, art 320×150) · cards rows 1–2 (10 cards, art
192×64) · map + briefs 632–800 · footer 812–1024 (DATE CHECK + tallies).
Paper background #fdfbf7, navy #142238, red accent #9d2f2a, gold #e8c86e.

## v2 rebuild note (5 Dec ~09:00–10:00 WIB)

The Fase 2 template approach (page/layout.svg + 13 illustration PNGs in
assets/) is SUPERSEDED by the v2 monolith: `tools/render.mjs` now holds
data + layout + 13 drawn scenes + map in one file, and the illustrations
are drawn in code (no image assets). The standing rules above still
apply — especially: every illustration object fits fully inside its
picture box (hard gate in render.mjs + per-box crop inspection), and
the rank-1 layout rules (6-band skeleton, identical card anatomy,
status pills, serif for headlines only) now govern the layout.

## v3 rebuild note (5 Dec ~12:00–13:00 WIB) — rank-1 format

User decision 5 Dec ~11:53 WIB: follow the rank-1 format — 27 stories,
all 5 Dec, UTC. v3 rebuilds render.mjs on top of 8b53325: 3 leads + 4
middle + 4 bottom picture cards (11) + 16 briefs; THE DAY IN UTC strip
under the masthead; a data badge inside EVERY picture (11/11); map +
briefs side by side (map 420 wide, briefs 2 cols × 8 rows at 11 px);
DATE CHECK footer with an explicit left-out list (headline items on the
page, full ~50-item list in SOURCES.md) + proof tags. Kept as our plus:
Regions bars (re-tallied 3/9/9/2/1/3), Forest Ledger palette, bigger
hero headlines, richer scenes. Box rule = CONTAINMENT, not size: hero
objects may be bold and fill their box; the inset/clipPath gates are
never weakened. Bitcoin re-quoted live at build time ($44,556 at
04:58 UTC, −14%). Nine results pending at the 05:00 UTC research cut
are framed as "today / scheduled", never as results.
