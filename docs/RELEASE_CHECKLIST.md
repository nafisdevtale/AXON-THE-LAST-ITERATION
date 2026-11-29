# Release Checklist — AXON: THE LAST ITERATION (`v1.0.0-rc.1`)

## Automated Engineering Gates (Verified 2026-11-29)
- [x] Local vs. remote Git reconciliation completed (authoritative local tree preserved; no forced pulls/reverts)
- [x] `npm run voice:validate:release` — **PASS** (`83 / 83 READY`, Apache-2.0, SHA256 & script revision verified)
- [x] `npm run music:validate:release` — **PASS** (`40 / 40 READY`, original procedural score, SHA256 & loop aligned)
- [x] `npm run typecheck` — **PASS** (`0` TypeScript errors)
- [x] `npm test` — **PASS** (`48 / 48` test files, `118 / 118` tests passing in `3.90s`)
- [x] `npm run build` — **PASS** (`203` modules, 3-chunk split, `sourcemap: false`, `base: './'`)
- [x] `npm run release:validate-dist` — **PASS** (`130` dist files, `47.57 MB`, `0` forbidden dev files, `docs/RELEASE_ASSET_MANIFEST.json` updated)
- [x] `npm run release:package` — **PASS** (`release/axon-the-last-iteration-v1.0.0-rc.1-web.zip` `43.10 MB`, `unzip -t` clean, `SHA256SUMS.txt` generated)
- [x] Security source scan — **PASS** (`0` `innerHTML`/`eval`/hardcoded paths/secrets/external telemetry calls)
- [x] All confirmed P0 and P1 defects resolved (`0` open P0, `0` open P1)
- [x] `THIRD_PARTY_NOTICES.md`, `docs/ASSET_LICENSING_REPORT.md`, `CHANGELOG.md`, `RELEASE_NOTES.md`, `README.md`, `vercel.json`, and `.github/workflows/ci-release-validation.yml` created

## Manual Pre-Public-Release Gates (Required Before Tagging `v1.0.0`)
- [ ] Run `npm run preview` and open `http://localhost:4173` in **Google Chrome (macOS)** and **Safari (macOS)**; confirm `0` console/network errors and clean MIME types.
- [ ] Complete full manual desktop playtest checklist in [MANUAL_PLAYTEST_GUIDE.md](./MANUAL_PLAYTEST_GUIDE.md) across `STORY`/`STANDARD`/`HARD` and `LOW`/`MEDIUM`/`HIGH`/`ULTRA`.
- [ ] Record real GPU FPS, median/p95 frame time, and draw calls in [PERFORMANCE_BENCHMARKS.md](./PERFORMANCE_BENCHMARKS.md) and update [BROWSER_COMPATIBILITY_MATRIX.md](./BROWSER_COMPATIBILITY_MATRIX.md).
- [ ] Perform subjective full-mix listening verification (SFX + Ambience + 83 Voice Lines + 40 Adaptive Music assets + dialogue ducking headroom).
- [ ] Run `npm audit --omit=dev` on a networked workstation to verify zero high/critical production advisories in `three` or `@dimforge/rapier3d-compat`.
- [ ] Confirm creator's preferred public credit name and choose/add a root `LICENSE` file if open-source distribution is desired.
- [ ] Capture actual desktop gameplay screenshots for `README.md` (optional visual showcase).
- [ ] Review and commit local changes via GitHub Desktop, push to `origin/main`, deploy preview, and authorize public production release.
