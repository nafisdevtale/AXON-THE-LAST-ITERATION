# Release Notes — AXON: THE LAST ITERATION `v1.0.0-rc.1`

> *Every escape has happened before.*

**Version:** `v1.0.0-rc.1` (Release Candidate 1 — Pending Final Manual Desktop Playtest & Public Deployment Approval)  
**Date:** `2026-11-29`

---

## Highlights
- **Complete Single-Player Campaign:** Play continuously from Containment Wing NK-07 through Prologue and Chapters 01–04 across five interconnected sectors of the AETHERION research facility.
- **Dual Reality Manipulation (`Q`) & Geometry Anchors (`E`):** Toggle instantaneously between Rendered PBR Mode and Diagnostic Mode to uncover concealed routes, manipulate structures, shatter shields, and exploit weak points.
- **Four Multi-Phase Guardians (13 Phases Total):** Confront `SENTINEL`, `MASON`, `PARADOX`, and `AXON`, collect all three Guardian Cores, and experience the canonical ending and credits.
- **Complete Audio Production:** 134 procedural spatial SFX, 5 regional ambience profiles, 83 character voice recordings (`Kokoro-82M v1.0`, Apache-2.0; NK-07 remains silent), and 40 original procedural adaptive soundtrack assets (`13` themes + `6` stingers).
- **Polished UI, Graphics, Accessibility & Difficulty:** Four live graphics presets (`LOW`/`MEDIUM`/`HIGH`/`ULTRA`), three difficulty modes (`STORY`/`STANDARD`/`HARD`) with safe mid-boss deferral, spoiler-protected Research Journal, high-contrast/reduced-motion/reduced-flash controls, and configurable subtitles.

## Key Phase 16 Fixes & Optimizations Included in `v1.0.0-rc.1`
- Reduced initial pre-Rapier gzipped JavaScript payload by **83.8%** (`1,991.29 kB` → `323.43 kB` gzip) by dynamically loading Rapier 3D WASM during Stage 3/5 initialization and splitting `vendor-three` and `vendor-rapier` chunks.
- Removed `9.81 MB` public production sourcemaps from `dist/`, shrinking `dist/assets/` by **63.2%**.
- Wired `enemyTelegraphMultiplier` and `bossRecoveryMultiplier` cleanly into runtime enemy and boss controllers.
- Upgraded Loading Screen to honest stage milestone progress (`STAGE X/5 (EST. xx%)`) + indeterminate indicator until `100% READY`.
- Added modal focus restoration, `Tab` focus trapping, Research Journal audio stop on close, and WebGL context-loss recovery.
- Verified `48 / 48` test files (`118 / 118` tests), `0` TypeScript errors, `83 / 83` voice assets `READY`, and `40 / 40` music assets `READY`.

## Important Release Candidate Caveats
- **Desktop Browser Only:** Keyboard + Mouse + Pointer Lock + WebGL2 + Web Audio API are required; mobile touch devices are unsupported.
- **Serve Over HTTP:** Open the extracted web release via a static HTTP server (e.g., `npx serve .` or `npm run preview`), never via `file://`, so ES modules, WASM, and local MP3 fetches load cleanly.
- **Manual Playtest Gate Open:** Live Chrome/Safari graphical walkthrough, runtime GPU FPS profiling, subjective audio mix approval, and public deployment authorization remain required before tagging `v1.0.0`.
