# Release Notes — AXON: THE LAST ITERATION `v1.0.0-rc.2`

> *Every escape has happened before.*

**Version:** `v1.0.0-rc.2` (Release Candidate 2 — Post-RC Gameplay Expansion & Cinematic Visual Refinement; Pending Final Manual Desktop Playtest & Public Deployment Approval)  
**Date:** `2026-11-29`

---

## What's New in `v1.0.0-rc.2`
- **Physics-Based Jumping (`Space`) & Revised Controls (`F` Phase Dash):** Introduces calibrated Rapier 3D jumping (`~1.1 m` height, `40%` air control, `100 ms` coyote time, `120 ms` jump buffering, ceiling detection, subtle landing compression, no fall damage) while moving Phase Dash cleanly to **`F`** and preventing Jump + Dash chasm/gate bypass exploits.
- **Vitality Recovery (`H`) & Five AETHERION Recovery Stations (`E`):** Adds intentional suit-integrated healing (`3` charges, `1.0 s` channel, `5.0 s` cooldown, `40 / 35 / 30 HP` across Story / Standard / Hard, interrupted cleanly by incoming damage or Phase Dash) with five physically grounded, collision-free sector Recovery Stations (locked during active Guardian encounters) and a dedicated Vitality Recovery HUD card.
- **Realistic Futuristic Industrial Sci-Fi Visual Overhaul:** Replaces dark neon-heavy lighting and repetitive floating rings with bright, physically legible architecture (`hemiLight: 1.25`, `dirLight: 1.95`, reduced fog `0.007–0.009`) and distinct sector material families (white ceramic labs in Awakening/Core, clean composite lab in Research, warm poured concrete & steel in Structural Foundry, titanium-slate with restrained violet focal accents in Dimensional Wing) — reserving dark cyan wireframes strictly for Diagnostic Mode (`Q`).
- **Refined Animations, Grounded Effects & Expanded Audio:** Redesigned ceramic/steel RENDERER viewmodel with damped jump/landing/healing springs; damped state-driven enemy, Guardian, and AXON mechanical articulation (eliminating repetitive fast spinning and erratic stalker jitter); compact localized combat impacts within the strict 32-mesh pool; toned-down peripheral CSS flashes; and **7 new procedural SFX** (141 total).

## Verified Quality Gates (`v1.0.0-rc.2`)
- **TypeScript:** `0` errors (`npm run typecheck`)
- **Automated Tests:** `49 / 49` test files, `125 / 125` tests passing (`npm test`, preserving all 118 baseline tests + 7 new jump/healing/visual/gate-safety suites)
- **Audio Production Assets (Preserved Unchanged):** `83 / 83` Kokoro-82M voice MP3s `READY` + `40 / 40` original soundtrack MP3s `READY` (strict release SHA-256 & revision verified)
- **Production Bundle (`dist/`):** `207` modules built in `482 ms`; `130` dist files (`47.60 MB`), `0` forbidden files; dynamic async Rapier WASM chunking preserved
- **Release Package (`release/`):** `axon-the-last-iteration-v1.0.0-rc.2-web.zip` (`43.11 MB`; verified SHA-256 recorded in `release/SHA256SUMS.txt`)

## Release Candidate Caveats
- **Desktop Browser Only:** Keyboard + Mouse + Pointer Lock + WebGL2 + Web Audio API required; mobile touch devices are unsupported.
- **Serve Over HTTP:** Always run the extracted package via a static HTTP server (e.g., `npx serve .` or `npm run preview`), never via `file://`.
- **Manual Playtest Gate Open:** Live Chrome/Safari visual inspection of the new bright industrial lighting, subjective audio balance, live GPU FPS profiling, and public deployment approval remain pending prior to tagging `v1.0.0` (see `docs/MANUAL_PLAYTEST_GUIDE.md`).
