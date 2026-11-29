# Changelog — AXON: THE LAST ITERATION

All notable milestones and changes are documented below.

## [1.0.0-rc.1] — 2026-11-29 (Release Candidate 1)

### Phase 17 — Deployment, Documentation & Release Preparation
- Set release candidate version `1.0.0-rc.1` consistently across `package.json`, UI Credits, release notes, and asset manifest.
- Added relative base path (`base: './'`) for portable static hosting across root and nested URLs.
- Added static deployment configuration (`vercel.json`) with immutable asset caching and WebGL/WASM/WebAudio/PointerLock-compatible security headers.
- Added GitHub Actions validation workflow (`.github/workflows/ci-release-validation.yml`) checking strict voice/music gates, typecheck, full tests, Vite build, and distribution validation without requiring offline Python/Kokoro/FFmpeg weights.
- Added distribution validator (`npm run release:validate-dist`) generating `docs/RELEASE_ASSET_MANIFEST.json`, and reproducible release archiver (`npm run release:package`) generating `release/axon-the-last-iteration-v1.0.0-rc.1-web.zip` and `release/SHA256SUMS.txt`.
- Added procedural brand favicon (`public/favicon.svg`) and social preview graphic (`public/social-preview.svg`).
- Finalized `README.md`, `THIRD_PARTY_NOTICES.md`, `docs/PLAYER_GUIDE.md`, `docs/DEVELOPER_GUIDE.md`, `docs/DEPLOYMENT_GUIDE.md`, `docs/RELEASE_CHECKLIST.md`, `docs/ASSET_LICENSING_REPORT.md`, and `docs/KNOWN_LIMITATIONS.md`.

### Phase 16 — Quality Assurance & Performance Optimization
- **BUG-001 (Fixed):** Eliminated 4M inner-loop `expect()` contention in `AudioRegistrySynthesisAndSpatial.test.ts` (retaining 100% per-sample validation) and set explicit `20000ms` budget on full Rapier campaign traversal; total test suite sped up `6.1x` (`23.82s` → `3.90s`, `48/48` files, `118/118` tests).
- **BUG-002 (Fixed):** Wired `enemyTelegraphMultiplier` (`EnemyManager`/`EnemyEntity`) and `bossRecoveryMultiplier` (`BossManager`/`BossAbilityController`) into runtime gameplay across `STORY`, `STANDARD`, and `HARD`.
- **BUG-003 (Fixed):** Updated Loading Screen to honest stage milestone progress (`STAGE X/5 (EST. xx%)`) with indeterminate sweep bar until `100% READY`.
- **BUG-004 (Fixed):** Added modal focus restoration, `Tab`/`Shift+Tab` modal focus trapping, and automatic Research Journal archive-voice cleanup on modal close.
- **BUG-005 (Fixed):** Added player-facing WebGL unavailability error and `webglcontextlost`/`webglcontextrestored` handling in `RenderSystem` & `GameEngine`.
- **BUG-006 (Fixed):** Converted `@dimforge/rapier3d-compat` to async dynamic import inside `PhysicsWorld.init()`, split `vendor-three` and `vendor-rapier` chunks, and disabled public production sourcemaps (`index.js` reduced `-85.8%` to `806.23 kB` / `187.55 kB` gzip; `dist/assets/` reduced `-63.2%`).
- Added 10-cycle lifecycle stress tests (`tests/Phase16QAAndStress.test.ts`).

### Phases 13–15 — UI/UX, Visual Polish, Full Campaign Content & Difficulty
- Implemented Cinematic Title Screen, Stage Loading Screen, Pause Menu, Unified Tabbed Settings (`AUDIO`/`GRAPHICS`/`CONTROLS`/`ACCESSIBILITY`), Spoiler-Protected Research Journal, Boss-Themed HUD, and Defeat hints.
- Upgraded procedural PBR textures (`wallPanelRoughness`), animated sector kinetic landmarks, RENDERER viewmodel (`reducedMotion`, `chargeRatio`), 9-state enemy animations, AXON Phase 4 Convergence Halo, and 32-mesh pooled combat/anchor VFX.
- Added `STORY`, `STANDARD`, and `HARD` difficulty modes with safe mid-boss change deferral and local-only `CampaignTelemetry`.

### Phases 00–12 — Core Engine, World, Gameplay, Narrative & Complete Audio
- Core 60 Hz fixed-timestep engine, Three.js + Rapier 3D physics, Dual Reality (`Q`), Geometry Anchors (`E`), Phase Dash (`Space`), RENDERER Energy Pulse (`LMB`), 3 mechanical enemy archetypes, 4 Guardians across 13 phases, 5 interconnected sectors, 58 narrative sequences, 10 Dr. Mira Sen Research Archives, 134 procedural SFX, 83 Apache-2.0 Kokoro-82M voice recordings, and 40 original procedural adaptive soundtrack stems/stingers.
