# PROGRESS.md — news-image-20261205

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

## Fase 2 — BUILD (starts 5 Dec 07:00 WIB, when the bounty opens)

- [ ] Research real 5 Dec news from live sources (see RESEARCH-PLAN.md)
- [ ] Fill all 35 story slots + 6 KPI + DATE CHECK + SOURCES.md
- [ ] 13 illustrations (scene art, ~2× downsampled) into assets/illustrations/
- [ ] verify-pins → render → 300 px legibility check → entry ≤ 1 MiB
- [ ] QC → Red Team → Fixer → Re-QC (independent, repo untouched by reviewers)
- [ ] Kit check on the final commit → bundle → report to parent for submit
- [ ] Submit ONLY on fresh user approval, with pre-submit disclosure

## Status

SCAFFOLD COMPLETE. No 5 Dec news exists yet (today is 4 Dec) — nothing
has been invented, no repo created on GitHub, no submit attempted.
Ready for Fase 2 at bounty open.
