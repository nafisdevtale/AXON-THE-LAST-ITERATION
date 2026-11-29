# AXON: THE LAST ITERATION

> *Every escape has happened before.*

**Version:** `v1.0.0-rc.4` (Release Candidate 4 — UNRENDER Exclusive Limited-Energy Skill, Safe Forced Return & Anti-Softlock Reality Power Stations Verified; Pending Manual Desktop Browser Playtest & Public Deployment Approval)

A single-player, first-person 3D science-fiction action-puzzle adventure set inside the **AETHERION** research facility, built with **Three.js**, **TypeScript**, **Rapier 3D**, **Vite**, and the **Web Audio API**.

---

## Premise (Spoiler-Free)
You awaken as **Subject NK-07** inside Containment Wing NK-07 with no memory of how you arrived—guided only by **EVE**, a distant voice over facility comms, and equipped with **RENDERER**, a dual-reality manipulation tool. Toggle between the bright realistic physical facility and its underlying structural diagnostic layer to expose concealed pathways, rewire facility geometry, uncover Dr. Mira Sen's archived logs, and confront the Guardians standing between you and the Central Core.

---

## Key Features
- **Primary Rendered Reality & Exclusive `UNRENDER` (`Q`):** **Rendered Mode** is NK-07's primary simulation environment (physical Control Terminals across all five sectors, Ammo Supply Stations, solid cover, `+15%` kinetic ballistic stability bonus, and physical threats). Press **`Q`** to activate the exclusive **UNRENDER** skill, expending finite suit energy (`100` max; `3.5 / 5.0 / 6.25 per sec` drain on `STORY / STANDARD / HARD`; zero passive regeneration) to enter **Diagnostic Mode** for Geometry Anchors, hidden paths, shield conduits, and `1.75x–2.0x` weak points. Press **`Q`** early to preserve unused energy, or recharge atomically (`2.0 s`) at seven **Rendered-Mode Reality Energy Terminals (`[E]`)** (with automatic `SAFE_RETURN_PENDING` anti-embed protection and active-Guardian anti-softlock safeguards).
- **Two-Weapon Arsenal & Optical Aiming (`LMB` / `RMB` / `R` / `1` / `2` / `Wheel`):** Start strictly with the semi-automatic **`AETHER P-01`** handgun; defeat **SENTINEL** (Guardian of Access) to unlock the fictional AK-47-inspired full-auto **`AETHER AK-47`** security rifle with a top-mounted optical scope, independent magazine/reserve ammunition, atomic reloading (`R`), and seven Rendered-Mode Munition Supply Crates.
- **Physics Crouching (`Left Ctrl`), Jumping (`Space`) & Phase Dash (`F`):** Real Rapier 3D crouch height (`1.80 m → 1.14 m`, smooth eye glide `1.60 m → 0.91 m`) with native overhead clearance checks (`canPlayerStand()`), Hold or Toggle Crouch preference, reduced enemy detection range (`-25%`), calibrated physics jumping (`Space`, `~1.1 m`), and horizontal **Phase Dash (`F`)**.
- **Vitality Recovery (`H`) & Sector Recovery Stations (`E`):** Suit-integrated healing (`3` charges, `1.0 s` interruptible channel, `5.0 s` cooldown; `40 / 35 / 30 HP` across `STORY / STANDARD / HARD`; passive regeneration disabled) refilled at five collision-free AETHERION Recovery Stations across all sectors.
- **Complete Enemy Roster & 4 Multi-Phase Guardians:** Engage three autonomous mechanical enemy archetypes (`FRAGMENT`, `WARDEN`, `GLITCH_STALKER`) and four multi-phase Guardians (`SENTINEL`, `MASON`, `PARADOX`, `AXON` — 13 phases total).
- **Complete Audio, Voice & Adaptive Soundtrack:** 160 procedural Web Audio SFX, 5 regional ambience profiles, 83 recorded character voice lines (`Kokoro-82M v1.0`, Apache-2.0; NK-07 remains silent), and 40 original procedural adaptive soundtrack stems/stingers. Players need **no** Python, FFmpeg, PyTorch, or external AI services to play.
- **Accessibility, Graphics & Difficulty:** Four live graphics presets (`LOW`, `MEDIUM`, `HIGH`, `ULTRA`), three difficulty modes (`STORY`, `STANDARD`, `HARD`), spoiler-protected Research Journal, configurable subtitles, high-contrast UI, reduced motion, reduced camera shake, reduced screen flash, Invert-Y, and Hold/Toggle Crouch.

---

## Controls
| Input | Action |
|---|---|
| `W A S D` | Move |
| `Mouse` | First-person look (Pointer Lock) |
| `Shift` | Sprint (standing only) |
| `Left Ctrl` | Crouch / Duck (Hold default; Toggle option in Settings) |
| `Space` | Jump (`~1.1 m`, coyote time + buffer; stands up if crouched & clear) |
| `F` | Phase Dash (horizontal evasion + brief immunity) |
| `H` | Vitality Recovery (heal channel, `3` charges) |
| `Left Click (LMB)` | Fire Active Weapon (`AETHER P-01` semi-auto / `AETHER AK-47` full-auto) |
| `Right Click (RMB)` | Aim Down Sights / Optical Scope (Hold) |
| `R` | Reload Active Weapon |
| `1` / `2` / `Mouse Wheel` | Select `AETHER P-01` (`1`) / `AETHER AK-47` (`2`, post-SENTINEL) / Cycle Unlocked |
| `Q` | Activate / Conserve `UNRENDER` (`Rendered` ↔ limited-energy `Diagnostic`) |
| `E` | Interact (Anchors, Reality Energy Terminals, Physical Terminals, Ammo Crates, Armory, Recovery Stations, Archives, Cores, Overload) |
| `Esc` | Pause / Close Active Modal / Release Pointer Lock |

---

## Browser Requirements
- **Required:** Desktop browser with WebGL2, WebAssembly, Pointer Lock API, Web Audio API, keyboard, and mouse.
- **Primary Target Browsers:** Google Chrome and Safari on macOS (plus Firefox and Edge on desktop). *Note: Live desktop browser matrix testing is tracked in [docs/BROWSER_COMPATIBILITY_MATRIX.md](./docs/BROWSER_COMPATIBILITY_MATRIX.md) and pending final manual playtesting prior to `v1.0.0`.*
- **Unsupported:** Mobile/tablet touch-only browsers.

---

## Quick Start (Local Development, Build & Preview)
```bash
# 1. Install dependencies (Node.js 22+ recommended)
npm ci

# 2. Run local development server
npm run dev

# 3. Build optimized production bundle (output: dist/)
npm run build

# 4. Preview the built production app over HTTP
npm run preview
```

## Verification & Packaging Commands
```bash
npm run typecheck               # Strict TypeScript check (0 errors)
npm test                        # Run all 52 Vitest test files (138 tests)
npm run voice:validate:release  # Validate 83/83 voice MP3s, SHA256 & licenses
npm run music:validate:release  # Validate 40/40 music MP3s, SHA256 & alignment
npm run release:validate-dist   # Validate dist/ & update docs/RELEASE_ASSET_MANIFEST.json
npm run release:package         # Build verified release/axon-the-last-iteration-v1.0.0-rc.4-web.zip
```

---

## Documentation
- **Players:** [docs/PLAYER_GUIDE.md](./docs/PLAYER_GUIDE.md) • [docs/ACCESSIBILITY_GUIDE.md](./docs/ACCESSIBILITY_GUIDE.md) • [docs/GRAPHICS_SETTINGS.md](./docs/GRAPHICS_SETTINGS.md) • [docs/KNOWN_LIMITATIONS.md](./docs/KNOWN_LIMITATIONS.md)
- **Developers & Deployment:** [docs/DEVELOPER_GUIDE.md](./docs/DEVELOPER_GUIDE.md) • [docs/DEPLOYMENT_GUIDE.md](./docs/DEPLOYMENT_GUIDE.md) • [docs/RELEASE_CHECKLIST.md](./docs/RELEASE_CHECKLIST.md) • [docs/MANUAL_PLAYTEST_GUIDE.md](./docs/MANUAL_PLAYTEST_GUIDE.md)
- **Audio Production & Provenance:** [docs/VOICE_PRODUCTION_WORKFLOW.md](./docs/VOICE_PRODUCTION_WORKFLOW.md) • [docs/MUSIC_PRODUCTION_WORKFLOW.md](./docs/MUSIC_PRODUCTION_WORKFLOW.md) • [docs/ASSET_LICENSING_REPORT.md](./docs/ASSET_LICENSING_REPORT.md) • [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)

## Known Limitations
- **Session-Only Continuation:** `CONTINUE (SESSION ONLY)` resumes an active in-memory session within the open browser tab; cross-reload save files and cloud saves are intentionally not included.
- **Screenshots:** Live gameplay captures will be added after manual desktop browser playtesting (`docs/MANUAL_PLAYTEST_GUIDE.md`); no fabricated screenshots are included.

## Licensing & Acknowledgements
- Runtime dependencies: **Three.js** (`MIT`) and **Rapier 3D** (`@dimforge/rapier3d-compat`, `Apache-2.0`).
- Voice assets produced offline with **Kokoro-82M v1.0** (`Apache-2.0`); soundtrack composed and synthesized procedurally for this project.
- Project source-code license: Pending explicit owner selection (currently All Rights Reserved). Full notices in [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
