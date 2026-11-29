# Changelog — AXON: THE LAST ITERATION

All notable milestones and changes are documented below.

## [1.0.0-rc.2] — 2026-11-29 (Release Candidate 2 — Gameplay Expansion & Cinematic Visual Refinement)

### Part A — Physics-Based Jumping (`Space`) & Revised Control Scheme
- Authorized and implemented calibrated Rapier 3D kinematic jumping on **`Space`** (`~1.1 m` peak height, `v_jump = 6.633 m/s` at `-20 m/s²`, `40%` air control, `7.4 m/s` horizontal air-speed cap, `100 ms` coyote time, `120 ms` jump input buffer, single jump only, ceiling collision detection, dynamic ground-snap/autostep toggling during ascent, subtle viewmodel/camera landing compression respecting `reducedMotion` / `reducedCameraShake`, no fall damage).
- Rebound **Phase Dash** cleanly to **`F`** across `InputManager`, `GameEngine`, HUD, Settings, How To Play, tutorials, and defeat hints; blocked mid-jump Phase Dash chaining so Jump + Dash cannot bypass mandatory `6.0 m`/`7.0 m` puzzle chasms or locked `2.8 m–4.0 m` gates.

### Part B — Vitality Recovery System (`H`) & AETHERION Recovery Stations (`E`)
- Added suit-integrated **Vitality Recovery** (`HealingController`) bound to **`H`** integrating directly into `HealthComponent`: `3` max charges, `1.0 s` channel, `5.0 s` cooldown, passive regeneration disabled, atomic commit on completion (`40 HP` Story / `35 HP` Standard / `30 HP` Hard), clean interruption on incoming unblocked damage or Phase Dash (`0` HP restored, charge preserved), and full checkpoint/restart integration.
- Placed **5 collision-free AETHERION Recovery Stations** (`RecoveryStationManager` + `RecoveryStationVisuals`) across Awakening exit, Research hub, Structural foundry vestibule, Dimensional wing vestibule, and Core Atrium; `[E]` interaction refills charges to `3 / 3` (prioritized below Core Overload / Guardian Core / Geometry Anchor) and locks during active Guardian encounters.
- Added Vitality Recovery HUD card (`#hud-healing-card`) and **7 new procedural Web Audio SFX** (`player.jump`, `player.land.soft`, `player.land.heavy`, `healing.start`, `healing.complete`, `healing.interrupt`, `healing.station.refill`), bringing total validated procedural SFX to **141**.

### Parts C–F — Realistic Industrial Sci-Fi Visual Overhaul & Animation Refinement
- Overhauled Rendered Mode lighting (`SceneManager`, `EnvironmentLightingRegistry`, `RenderSystem`) from dark cyan-heavy ambience to bright physically plausible industrial sci-fi illumination (`hemiLight: 1.25`, `dirLight: 1.95`, exposure `1.24`, reduced fog `0.007–0.009`), reserving dark high-contrast cyan wireframe aesthetics strictly for Diagnostic Mode (`Q`).
- Added bright procedural textures (`FacilityTextures`) and distinct sector material palettes (`FacilityMaterials`, `ModularFacilityKit`): bright white ceramic labs (Awakening/Central Core), clean light-slate laboratory composites (Research), poured industrial concrete & cast steel (Structural Foundry), and titanium-slate with restrained violet focus (Dimensional Wing).
- Removed the 4 floating rotating neon rings (`kinetic-*`), constant emissive sine-wave pulsing, neon wall belts, glowing floor laser strips, and Rendered Mode wireframe zone outlines — replacing them with grounded static overhead architectural skylight bays (`arch-bay-*`), brushed aluminium rails, and matte painted floor guides.
- Redesigned `RendererDeviceViewmodel` with ceramic/steel/brass materials and damped spring animation across idle, walk, sprint, jump, airborne, landing, healing, dash, and pulse states; refined `EnemyVisualFactory`, `SentinelVisualFactory`, `MasonVisualFactory`, `ParadoxVisualFactory`, `AxonVisualFactory`, `CombatEffectsManager` (compact impacts within existing 32-mesh pool), and toned down peripheral CSS screen flashes.

### Part G — Verification & Packaging (`v1.0.0-rc.2`)
- Added `tests/Phase18JumpHealingAndVisuals.test.ts` (7 comprehensive suites) bringing automated verification to **49/49 test files (125/125 tests)**, **0 TypeScript errors**, **207 production modules**, **83/83 voice** & **40/40 music** strict release gates passing (zero audio assets regenerated), and packaged `release/axon-the-last-iteration-v1.0.0-rc.2-web.zip` (`43.11 MB`, SHA-256 `b6bfb5ebf0a478ba53b0dab83aef1e9b41a2ac2bcec085d3f5cf33066526a17c`).

---

## [1.0.0-rc.1] — 2026-11-29 (Release Candidate 1)

### Phase 17 — Deployment, Documentation & Release Preparation
- Set release candidate version `1.0.0-rc.1` consistently across `package.json`, UI Credits, release notes, and asset manifest.
- Added relative base path (`base: './'`), `vercel.json`, GitHub Actions CI release validation workflow, `release:validate-dist`, `release:package`, `public/favicon.svg`, and `public/social-preview.svg`.

### Phase 16 — Quality Assurance & Performance Optimization
- Resolved `BUG-001` through `BUG-006`: sped up test suite `6.1x`, wired difficulty telegraph/recovery multipliers, upgraded Loading Screen stage indicators, added modal focus trapping & Research Journal audio cleanup, added WebGL context-loss recovery, and split async Rapier WASM + Three.js vendor chunks while disabling public production sourcemaps.

### Phases 00–15 — Core Engine, World, Gameplay, Narrative, Complete Audio & UI/Difficulty
- Core 60 Hz fixed-timestep engine, Three.js + Rapier 3D physics, Dual Reality (`Q`), Geometry Anchors (`E`), Phase Dash, RENDERER Energy Pulse (`LMB`), 3 mechanical enemy archetypes, 4 Guardians across 13 phases, 5 interconnected sectors, 58 narrative sequences, 10 Dr. Mira Sen Research Archives, 134 baseline procedural SFX, 83 Apache-2.0 Kokoro-82M voice recordings, 40 original procedural adaptive soundtrack stems/stingers, complete UI/Settings/Journal, and `STORY`/`STANDARD`/`HARD` difficulty modes.
