# Release Checklist — AXON: THE LAST ITERATION (`v1.0.0-rc.2`)

## Automated Engineering Gates (Verified 2026-11-29)
- [x] Post-RC gameplay expansion (Physics Jumping `Space`, Phase Dash `F`, Vitality Recovery `H`, 5 Recovery Stations `E`) and bright industrial sci-fi visual overhaul implemented
- [x] `npm run voice:validate:release` — **PASS** (`83 / 83 READY`, Apache-2.0, SHA256 & script revision verified; zero assets regenerated)
- [x] `npm run music:validate:release` — **PASS** (`40 / 40 READY`, original procedural score, SHA256 & loop aligned; zero assets regenerated)
- [x] `npm run typecheck` — **PASS** (`0` TypeScript errors)
- [x] `npm test` — **PASS** (`49 / 49` test files, `125 / 125` tests passing in `4.21s`; all 118 baseline tests preserved + 7 new jump/healing/visual/gate-safety suites)
- [x] `npm run build` — **PASS** (`207` modules, 3-chunk split, `sourcemap: false`, `base: './'`)
- [x] `npm run release:validate-dist` — **PASS** (`130` dist files, `47.60 MB`, `0` forbidden dev files, `docs/RELEASE_ASSET_MANIFEST.json` updated)
- [x] `npm run release:package` — **PASS** (`release/axon-the-last-iteration-v1.0.0-rc.2-web.zip` `43.11 MB`, `unzip -t` clean, `SHA256SUMS.txt` generated)
- [x] All 141 procedural Web Audio SFX verified finite, non-silent, safe-peak PCM
- [x] All 5 AETHERION Recovery Stations verified collision-free in Rapier 3D and locked during active boss battles
- [x] `GAMEPLAY_AND_VISUAL_REFINEMENT_REPORT.md`, `CHANGELOG.md`, `RELEASE_NOTES.md`, `README.md`, and all updated docs finalized

## Manual Pre-Public-Release Gates (Required Before Tagging `v1.0.0`)
- [ ] Run `npm run preview` and open `http://localhost:4173` in **Google Chrome (macOS)** and **Safari (macOS)**; confirm `0` console/network errors and clean MIME types.
- [ ] Complete full manual desktop playtest checklist in [MANUAL_PLAYTEST_GUIDE.md](./MANUAL_PLAYTEST_GUIDE.md) including `Space` jumping feel, `F` Phase Dash, `H` Vitality Recovery, `E` Recovery Stations, and bright industrial lighting across all 5 sectors.
- [ ] Record real GPU FPS, median/p95 frame time, and draw calls in [PERFORMANCE_BENCHMARKS.md](./PERFORMANCE_BENCHMARKS.md) and update [BROWSER_COMPATIBILITY_MATRIX.md](./BROWSER_COMPATIBILITY_MATRIX.md).
- [ ] Perform subjective full-mix listening verification (141 SFX + Ambience + 83 Voice Lines + 40 Adaptive Music assets + dialogue ducking headroom).
- [ ] Run `npm audit --omit=dev` on a networked workstation to verify zero high/critical production advisories.
- [ ] Confirm creator's preferred public credit name and choose/add a root `LICENSE` file if open-source distribution is desired.
- [ ] Capture actual desktop gameplay screenshots for `README.md` (optional visual showcase).
- [ ] Review and commit local changes via GitHub Desktop, push to `origin/main`, deploy preview, and authorize public production release.
