# AXON: THE LAST ITERATION

> *Every escape has happened before.*

**AXON: THE LAST ITERATION** is a single-player, first-person 3D science-fiction action-puzzle adventure where reality itself is a finite tactical resource. Built entirely as a client-side browser application with TypeScript, Three.js, Rapier 3D WebAssembly physics, and synthesized/offline-mastered Web Audio, the project delivers a complete five-sector campaign from initial awakening to final facility resolution.

- **Current Version:** `v1.0.0-rc.4`
- **Repository:** https://github.com/nafisdevtale/AXON-THE-LAST-ITERATION
- **Quick Navigation:** [Live Playable Game](#live-playable-game) • [Core Loop & UNRENDER](#core-gameplay-loop) • [Domino Protocol](#special-mechanism--the-domino-protocol) • [Controls](#player-controls) • [Setup & Validation](#installation-and-local-development) • [AI Transparency](#ai-assistance--development-transparency) • [Documentation](./docs/README.md)

---

## Live Playable Game

> **Public Hosting Status:** **Pending manual Vercel deployment.**
> No live HTTPS public URL is published yet in this repository revision. Local verification builds cleanly (`npm run build`) and previews locally over HTTP (`npm run preview`). Do not open `index.html` directly over `file://`; serve `dist/` or the extracted release archive over HTTP.

---

## Competition Information

| Field | Details |
|---|---|
| **Event** | **OUT OF BOUNDS — Web Game Development Hackathon** |
| **Organizer** | Code Variant |
| **Competition Date** | 29 November 2026 |
| **Official Development Window** | 9:00 AM–9:00 PM IST (announced extension to 9:30 PM IST; treating 9:00 PM IST as conservative target) |
| **Special Mechanism Reveal** | 3:00 PM IST (`2026-11-29`) |
| **Selected Special Mechanism Path** | **Path A — THE DOMINO PROTOCOL** *(Path B is not implemented)* |
| **Implemented Mechanism Name** | **THE CAUSALITY PROTOCOL** (*"Reality remembers what you change."*) |
| **Development Repository** | https://github.com/nafisdevtale/AXON-THE-LAST-ITERATION |

---

## Story Premise (Spoiler-Free)

You awaken as **Subject NK-07** inside **Containment Wing NK-07** of the AETHERION research complex with no memory of prior iterations. Over facility communications, a calm presence identified as **EVE** guides you toward stabilization while autonomous security units enforce containment.

Equipped with **RENDERER** and the finite-energy **UNRENDER** system, you navigate bright physical research wings, uncover Dr. Mira Sen's archived logs, confront four multi-phase Guardians, and reshape structural systems that remember what you leave altered behind you.

---

## What Makes AXON Different

- **Reality as a Managed Resource:** Unlike unrestricted dimension-swapping puzzles, **Rendered Reality** is your primary baseline space while **UNRENDER** (`[Q]`) expends a finite `100`-unit capacitor with zero passive regeneration outside emergency Guardian safeguards.
- **Collision-Safe Forced Exit:** Running out of UNRENDER energy while sheltered inside Rendered-only cover enters `SAFE_RETURN_PENDING`, temporarily holding Diagnostic visibility and blocking new Diagnostic anchors until you step into clear space.
- **Persistent Physical State:** Bridges materialized, gates unlocked, and Guardian shields disabled via UNRENDER stay physically active when you return to Rendered Mode.
- **The Causality Protocol (`Path A`):** In Structural Foundry, activating power distribution triggers a multi-system chain reaction whose physical machinery, accessible routes, energy recovery, and Guardian access depend directly on prior repair decisions.

---

## Core Gameplay Loop

1. Explore each AETHERION sector in **Rendered Reality** using physical cover, supply stations, and control panels.
2. Identify blocked structures, faulted busbars, shielded wardens, or sealed conduits.
3. Activate **UNRENDER (`[Q]`)** strategically to expose Diagnostic pathways, weak points, and **Geometry Anchors (`[E]` / `[LMB]`)**.
4. Stabilize structural anchors while budgeting capacitor energy (`[Q]` early toggles preserve unused charge).
5. Return to **Rendered Reality** to operate physical hardware (`[E]`), fight physical threats, and maintain momentum.
6. Replenish expended UNRENDER energy (`2.0 s` channel) at **Reality Energy Terminals (`[E]`)** or unlock backup recovery loops under the Causality Protocol.
7. Defeat the sector Guardian across phased encounters, claim its **Guardian Core**, and advance deeper into AETHERION.

```mermaid
flowchart TD
    Explore["Explore Sector in Rendered Reality"] --> Obstacle["Encounter Structural Obstacle / Fault / Shield"]
    Obstacle --> Unrender["Activate UNRENDER [Q] (Drains Finite Energy)"]
    Unrender --> Manipulate["Inspect Faults & Activate Geometry Anchors [E]"]
    Manipulate --> Return["Return to Rendered Reality [Q] (Conserve Charge)"]
    Return --> Operate["Operate Physical Terminals & Machinery [E]"]
    Operate --> CheckEnergy{"UNRENDER Energy Low?"}
    CheckEnergy -->|Yes| Recharge["Recharge at Reality Energy Terminal [E] (2.0s)"]
    CheckEnergy -->|No| Progress["Clear Encounter / Defeat Guardian / Collect Core"]
    Recharge --> Progress
    Progress --> Advance["Advance to Next AETHERION Sector"]
```

---

## Main Gameplay Features

- **5 Interconnected Sectors:** Awakening, Research, Structural Foundry, Dimensional Research, and Central Core.
- **3 Enemy Classes & 4 Multi-Phase Guardians:** `FRAGMENT`, `WARDEN`, and `GLITCH_STALKER` units plus `SENTINEL` (3 phases), `MASON` (3 phases), `PARADOX` (3 phases), and `AXON` (4 phases) — 13 total boss phases.
- **Two-Weapon Fictional Arsenal:** Begin strictly with the semi-automatic **`AETHER P-01`** sidearm; defeat **SENTINEL** to unlock the full-auto **`AETHER AK-47`** rifle with top optical sight, `RMB` aiming, independent ammo reserves, atomic `R` reloads, and 7 Ammo Supply Crates.
- **Full Physics Movement:** Sprint (`Shift`), Rapier capsule crouching (`Left Ctrl` hold/toggle with overhead `canPlayerStand()` safety), calibrated jumping (`Space`), and horizontal **Phase Dash (`F`)**.
- **Vitality Recovery (`H`) & Sector Stations:** Suit healing (`3` charges, `1.0 s` channel, `5.0 s` cooldown; `40 / 35 / 30 HP`) replenished at 5 AETHERION Recovery Stations outside boss battles.
- **Complete Audio & Subtitles:** `160` procedural Web Audio SFX, `5` regional ambience profiles, `83` offline-generated voice lines (`NK-07` remains silent), and `40` adaptive music assets with configurable subtitles and Research Journal archives.

---

## Exclusive UNRENDER Ability

Verified directly against [`src/reality/UnrenderConfig.ts`](./src/reality/UnrenderConfig.ts), [`src/reality/UnrenderController.ts`](./src/reality/UnrenderController.ts), and [`src/gameplay/DifficultyConfig.ts`](./src/gameplay/DifficultyConfig.ts):

- **Capacity & Regen:** `100` max energy (`startingEnergy: 100`, `activationCost: 0`, `passiveRegenPerSecond: 0`).
- **Activation & Conservation:** Pressing `[Q]` toggles into `DIAGNOSTIC` Mode (`ACTIVE` -> `<=25% LOW_ENERGY` -> `<=10%` critical warning -> `0% DEPLETED`). Pressing `[Q]` early returns immediately to `RENDERED` Mode preserving exact unused charge. Rejected transitions (insufficient energy, locked, obstruction) consume `0` energy.
- **Difficulty-Scaled Drain & Minimum Safety Buffer (`2.0 s`):**
  - `STORY`: `3.5 / s` (`~28.6 s` continuous), `7.0` minimum energy required to activate.
  - `STANDARD`: `5.0 / s` (`20.0 s` continuous), `10.0` minimum energy required to activate.
  - `HARD`: `6.25 / s` (`16.0 s` continuous), `12.5` minimum energy required to activate.
- **Safe Forced Return (`SAFE_RETURN_PENDING`):** If energy reaches `0` inside a `RENDERED_ONLY` volume where returning to Rendered Mode would embed the capsule, UNRENDER holds `DIAGNOSTIC` visibility temporarily while blocking new Diagnostic anchors until clearance opens.
- **Recharge Stations:** **7 regular** `REALITY ENERGY TERMINAL` kiosks operate across all 5 sectors in Rendered Mode (`2.0 s` atomic channel -> `100%`; locked during active boss battles; cancelled cleanly by moving away, pausing, dashing, or shifting). **1 additional special-purpose station** (`EMERGENCY REALITY CAPACITOR`) unlocks inside Structural Foundry exclusively via the **Causality Protocol Outcome B** backup loop.
- **Guardian Anti-Softlock Safeguards & Persistence:** Bounded Guardian phase surges (`SENTINEL +35`, `MASON +45`, `PARADOX +60`, `AXON +60/+90/+90`) plus a `10.0 s` survival Boss Emergency Suit Capacitor (`+45` energy) prevent combat softlocks while preserving every previously stabilized bridge, unlocked door, and disabled shield after UNRENDER expires.

---

## Rendered vs. Diagnostic Reality Comparison

| Aspect | **Rendered Reality** (Primary Baseline) | **Diagnostic Reality** (`UNRENDER [Q]`) |
|---|---|---|
| **Availability** | Always active baseline environment | Limited by `100`-unit capacitor (`16–28.6 s` continuous) |
| **Visual Aesthetic** | Bright industrial sci-fi ceramics, concrete, steel | High-contrast analytical cyan/amber structural telemetry |
| **Unique Interactions** | Physical Control Terminals (`5`), Ammo Crates (`7`), Recovery Stations (`5`), Energy Terminals (`7+1`), Power Distribution Terminal | Geometry Anchors, hidden bridges/platforms, shield conduits, fractured circuit links, Diagnostic Archives |
| **Combat Role** | Solid hull kinetic bonus (`+15%` weapon damage), `RENDERED_ONLY` cover & threats | Critical weak-point exposure (`1.75x–2.0x`), shield deactivation, `DIAGNOSTIC_ONLY` anomalies |

---

# SPECIAL MECHANISM — THE DOMINO PROTOCOL

- **Selected Path:** **Path A — THE DOMINO PROTOCOL** *(Path B is intentionally omitted)*
- **Mechanism Name:** **THE CAUSALITY PROTOCOL** (*"Reality remembers what you change."*)
- **Development Timing Note:** Special mechanism implementation began at **3:47 PM IST on 29 November 2026**, after the official 3:00 PM IST reveal. Verified local Git history reflects prior baseline commit `fb94ffe` (CI fix) and integration commit `53da469`, followed by final audit refinements verified in the working tree. Pre-reveal baseline features (`UNRENDER`, weapons, crouching, campaign chapters) are explicitly distinguished and never represented as post-reveal domino inventions.

### Plain-Language Explanation
Inside Chapter 02's **Structural Foundry**, a central power-distribution terminal (`FOUNDRY POWER DISTRIBUTION TERMINAL`) responds to the exact same **`[E]` interaction** in two fundamentally different ways depending on whether NK-07 already investigated and repaired a fractured busbar fault using **UNRENDER (`[Q]`)** and **Geometry Anchor interaction (`[E]`)**:
- The terminal's status, machinery state, physical barriers, backup substation, and emergency UNRENDER terminal all respond through connected state changes — not cosmetic alerts.

### Outcome A — Stable Restoration (`CausalityController.ts`)
1. The player uses **UNRENDER (`[Q]`)** to repair the Structural Power Circuit Conduit (`[E]`) and returns to Rendered Reality.
2. The player activates **`FOUNDRY POWER DISTRIBUTION TERMINAL`** (`[E]`).
3. Power transfers cleanly into the repaired main circuit (`MAIN_RESTORED`).
4. The overhead Main Foundry transfer shuttle engages (`OPERATIONAL`) and translates into the gantry dock (`1.1 s`).
5. Once the shuttle docks, the physical main gantry shutter unlocks, opening the **Main Foundry Route**, authorizing `anchor-ch02-foundry-span` and resolving the causal restoration objective (`C2-01..C2-04` and `sentinel-core` remain mandatory for MASON's chamber gate).

### Outcome B — Circuit Isolation & Backup Recovery (`CausalityController.ts`)
1. The player activates the **exact same terminal (`[E]`)** *before* repairing the structural fault.
2. Power surges into the unresolved fault.
3. Breaker protection isolates the main grid (`ISOLATED_BACKUP`), keeping main machinery and the main gantry shutter **sealed**.
4. Available load automatically redirects into backup systems, raising the backup hydraulic piston and bringing the **Emergency Reality Capacitor** online.
5. The physical north Maintenance Hatch unlocks, opening a playable **Maintenance Route** where depleted players can recharge UNRENDER (`2.0 s`), return to repair the fault in Diagnostic Mode, and reactivate the main terminal (`[E]`) to achieve Outcome A.

### Interconnected Gameplay Systems (7 Systems)
1. **Rendered Physical Interaction:** Power Distribution Terminal targeting with Rapier wall LOS occlusion verification ([CausalityController.ts](./src/causality/CausalityController.ts)).
2. **UNRENDER & Geometry Anchors:** Fault repair originates strictly from actual Diagnostic Geometry Anchor completion ([CampaignAnchorDefinitions.ts](./src/campaign/CampaignAnchorDefinitions.ts), [AnchorInteractionSystem.ts](./src/anchors/AnchorInteractionSystem.ts)).
3. **Power Distribution State:** Centralized state variables (`circuitCondition`, `gridCondition`, `mainMachineryState`, `backupPowerState`) over [TypedEventBus.ts](./src/core/TypedEventBus.ts).
4. **Physical Machinery:** Synchronized kinematic Rapier + Three.js translation for `causality-main-shuttle` and `causality-backup-piston` ([CausalityVisualController.ts](./src/causality/CausalityVisualController.ts)).
5. **Collision & Route Accessibility:** Physical Rapier barriers (`causality-main-route-gate`, `causality-maintenance-hatch`) in [StructuralSector.ts](./src/world/sectors/StructuralSector.ts).
6. **Emergency Energy Recovery:** Sealed `unrender-causality-emergency` gated behind backup activation in [UnrenderPowerStationManager.ts](./src/reality/UnrenderPowerStationManager.ts).
7. **Campaign Progression:** Main-power anchor guard and MASON chamber gate verification in [CampaignManager.ts](./src/campaign/CampaignManager.ts) and [GameEngine.ts](./src/core/GameEngine.ts).

### Causal Flowchart

```mermaid
flowchart TD
    A["Activate [E] FOUNDRY POWER DISTRIBUTION TERMINAL<br/>(Rendered Reality)"] --> B{"Was structural circuit repaired<br/>via UNRENDER [Q] + Anchor [E]?"}
    B -->|Yes| C["Stable power transfer (MAIN_RESTORED)"]
    C --> D["Main Foundry transfer shuttle engages & docks"]
    D --> E["Main route shutter unlocks & gantry opens"]
    E --> F["Foundry anchor & MASON prerequisites advance cleanly"]

    B -->|No| G["Protection breaker isolates main bus (ISOLATED_BACKUP)"]
    G --> H["Backup power redirected & hydraulic piston rises"]
    H --> I["North maintenance hatch unlocks physically"]
    I --> J["Emergency Reality Capacitor online (0% -> 100% recharge)"]
    J --> K["Repair structural circuit with UNRENDER [Q] + Anchor [E]"]
    K --> A
```

### Competition Requirements Mapping

| Official Domino Protocol Requirement | Concrete Implementation in AXON |
|---|---|
| Minimum 3 connected gameplay systems | Connects **7** systems: Rendered terminal, UNRENDER/Anchor repair, Power state, Kinematic machinery, Rapier barriers, Emergency recharge, Campaign/Boss gates |
| One action triggers >= 3 connected consequences | Identical `[E]` terminal activation executes 5 sequential prerequisite-checked state transitions (`Outcome A` or `Outcome B`) |
| Different outcomes from the same action | `circuitCondition === 'REPAIRED'` executes **Stable Restoration**; `'FAULTY'` executes **Circuit Isolation & Backup Redirect** |
| Persistent effects on future gameplay | Outcome gates persist across `[Q]` switches, pause/resume, sector exit/re-entry, and checkpoints; New Campaign resets cleanly |
| Meaningful strategic decisions | High-energy players repair immediately for single-trip restoration; depleted/hasty players open backup maintenance recovery without deadlocks |
| Integration into existing game | Embedded directly in Chapter 02 (**Structural Foundry**) during ordinary progression |
| Preserves original game concept | Deepens the core Rendered-vs-Diagnostic identity and finite `UNRENDER` resource loop |
| Developed following 3:00 PM reveal | Reported Domino Protocol implementation started 3:47 PM IST (`2026-11-29`) after reveal |

---

## Causality Protocol Implementation & How to Experience It

Full architectural and verification details are documented in [DOMINO_PROTOCOL_IMPLEMENTATION_REPORT.md](./DOMINO_PROTOCOL_IMPLEMENTATION_REPORT.md).

- **Reaching the Arena:** Progress past **SENTINEL** into Chapter 02 and enter the **East Structural Foundry** right off the main corridor. Watch the compact contextual **Causality Protocol HUD** readout on the top-left.
- **Direct Stable Restoration (Outcome A):**
  1. Press **`[Q]`** to engage **UNRENDER** and inspect the fractured busbar pylon (`Structural Power Circuit Conduit`).
  2. Press **`[E]`** (or shoot `[LMB]`) on the glowing Geometry Anchor to repair the connection.
  3. Press **`[Q]`** to return to Rendered Mode, approach **`FOUNDRY POWER DISTRIBUTION TERMINAL`**, and press **`[E]`**.
  4. Watch the overhead transfer shuttle slide into dock, unlocking the Main Gantry shutter cleanly.
- **Circuit Isolation → Recovery → Restoration (Outcome B → A):**
  1. Walk directly to **`FOUNDRY POWER DISTRIBUTION TERMINAL`** in Rendered Mode *before* repairing the fault and press **`[E]`**.
  2. The main bus trips (`MAIN CIRCUIT ISOLATED`), keeping the Main Gantry locked while opening the **North Maintenance Hatch** and powering the **Emergency Reality Capacitor**.
  3. Enter the Maintenance Substation (`[E]` to recharge UNRENDER to `100%` over `2.0 s`), return to repair the fault using **`[Q]` + `[E]`**, and reactivate the Power Distribution Terminal (`[E]`) to restore the Main Foundry Route.

---

## Campaign Overview (Spoiler-Free)

| Section | Environment | Gameplay Emphasis |
|---|---|---|
| **Prologue — WAKE UP** | Awakening Sector | Introduction, locomotion, first UNRENDER calibration |
| **Chapter 01 — INITIALIZATION** | Research Sector | Calibration Sequence, first combat, SENTINEL access |
| **Chapter 02 — RECONSTRUCTION** | Structural Foundry | Structural repair puzzles, **The Causality Protocol**, MASON |
| **Chapter 03 — THE COLLAPSE** | Dimensional Sector | Crouch baffles, continuity timing puzzles, PARADOX |
| **Chapter 04 — THE CORE** | Central Core | Combined dual-reality & combat mastery, finale resolution |

---

## Player Controls

Verified directly against [`src/player/InputManager.ts`](./src/player/InputManager.ts), [`index.html`](./index.html), and [`src/campaign/CampaignConfig.ts`](./src/campaign/CampaignConfig.ts):

| Input | Action |
|---|---|
| `W A S D` | Move |
| `Mouse` | First-person look (Pointer Lock required) |
| `Shift` | Sprint (standing upright only) |
| `Left Ctrl` | Crouch / Duck (Hold default; optional **Toggle Crouch** in `Settings → Controls`) |
| `Space` | Jump (`~1.1 m` single jump with coyote time & buffer; attempts stand if crouched) |
| `F` | Phase Dash (horizontal evasion + brief immunity) |
| `H` | Vitality Recovery (`3` charges, `1.0 s` channel, `5.0 s` cooldown) |
| `Left Click (LMB)` | Fire Active Weapon (`AETHER P-01` semi-auto / `AETHER AK-47` full-auto) or trigger targeted Geometry Anchors |
| `Right Click (RMB)` | Optical Aim / Scope (Hold) |
| `R` | Reload Active Weapon |
| `1` / `2` / `Mouse Wheel` | Equip `AETHER P-01` (`1`) / `AETHER AK-47` (`2`, unlocked post-SENTINEL) / Cycle weapons |
| `Q` | Toggle **UNRENDER** (`Rendered` ↔ finite-energy `Diagnostic` Mode) |
| `E` | Contextual Interact (Terminals, Reality Energy Terminals, Geometry Anchors, Ammo, Recovery, Archives, Cores, Core Overload) |
| `Esc` | Pause Simulation / Close Modal / Release Pointer Lock |

---

## Technical Architecture

- **Authoritative 60 Hz Fixed Simulation (`GameLoop`, `TimeManager`):** Frame-rate-independent physics, AI, cooldowns, UNRENDER drain, and kinematic shuttle interpolation, cleanly suspended on Pause, Defeat, Loading, and Completion.
- **Typed Event Backbone (`TypedEventBus`):** Decouples simulation rules, Three.js visuals, Web Audio routing (`AudioEventRouter`), HUD telemetry, and campaign progression without bidirectional spaghetti imports.
- **Unified Physics & Raycasting (`PhysicsWorld`):** Single lazy-loaded `@dimforge/rapier3d-compat` WASM world handling player capsule collisions, crouch height transitions (`1.80 m → 1.14 m`), overhead clearance checks, weapon hitscan, and interaction LOS checks (`AnchorInteractionSystem`, `CausalityController`, `UnrenderPowerStationManager`).

---

## Technology Stack

| Layer | Technology |
|---|---|
| **Language** | TypeScript `7.0.2` (`strict`, `exactOptionalPropertyTypes: true`) |
| **3D Rendering** | Three.js `0.187.0` (WebGL2, procedural PBR CanvasTextures, pooled combat VFX) |
| **3D Physics** | Rapier 3D (`@dimforge/rapier3d-compat` `0.21.0`, WebAssembly) |
| **Build & Tooling** | Vite `8.4.0` (Rolldown bundler), Node.js `22` |
| **Testing** | Vitest `5.1.2` |
| **Audio** | Browser Web Audio API (`160` procedural SFX + `83` offline Kokoro-82M voice MP3s + `40` offline procedural music MP3s) |

---

## Repository Structure

```text
AXON-THE-LAST-ITERATION/
├── .github/workflows/       # CI strict asset, typecheck, test, build & dist checks
├── src/
│   ├── core/                # GameEngine, GameLoop, GameStateMachine, TypedEventBus
│   ├── player/              # InputManager, PlayerController
│   ├── physics/             # Rapier 3D PhysicsWorld
│   ├── abilities/           # PhaseDashAbility & ability base controller
│   ├── reality/             # RealityManager, UnrenderController, UnrenderPowerStationManager
│   ├── causality/           # CausalityTypes, CausalityConfig, CausalityController, CausalityVisualController
│   ├── anchors/             # GeometryAnchorManager, AnchorInteractionSystem, AnchorActionExecutor
│   ├── puzzles/             # PuzzleManager, CalibrationSequence01
│   ├── combat/              # CombatSystem, DamageSystem, EnergyPulseAbility, Health/Shield
│   ├── weapons/             # AETHER P-01 & AETHER AK-47, Ammo, Reload, Aim, Supply Stations
│   ├── healing/             # Vitality Recovery & Recovery Stations
│   ├── enemies/             # EnemyManager, FSM, A* Navigation, FRAGMENT/WARDEN/GLITCH_STALKER
│   ├── encounters/          # Sector combat encounters
│   ├── bosses/              # SENTINEL, MASON, PARADOX, AXON (13 phases total) & Guardian Cores
│   ├── world/               # 5 interconnected sectors, WorldRegionRegistry, PhysicalSystemsManager
│   ├── campaign/            # CampaignManager, Objectives, Tutorials, Gates, Checkpoints
│   ├── narrative/           # Dialogue, Subtitles, Archives, Ending presentation
│   ├── audio/               # Web Audio mixer, 160 SFX registry, Voice/Music LRU loaders
│   ├── gameplay/            # DifficultyConfig, DifficultyManager, CampaignTelemetry
│   ├── render/              # SceneManager, RenderSystem, Viewmodel, Environment & Kiosk visuals
│   └── ui/                  # Screen state, Tabbed Settings, Research Journal
├── public/audio/            # Validated runtime voice (83 MP3) and music (40 MP3) libraries
├── tests/                   # 53 automated Vitest test suites
├── scripts/                 # release/, voice/, and music/ validation & build CLIs
├── audio-production/        # Tracked manifests, license ledgers & composition JSON inputs (workstation weights/previews gitignored)
├── docs/                    # Organized documentation + docs/history/ archived phase reports
├── DOMINO_PROTOCOL_IMPLEMENTATION_REPORT.md
├── THIRD_PARTY_NOTICES.md
├── CHANGELOG.md
├── RELEASE_NOTES.md
├── vercel.json
└── package.json
```

---

## Installation and Local Development

```bash
# 1. Install dependencies (Node.js 22+ recommended)
npm ci

# 2. Launch local dev server (http://localhost:5173)
npm run dev
```

*(Note: End-users and CI require **no** Python, PyTorch, Kokoro, or FFmpeg to run, test, or build.)*

---

## Production Build

```bash
# Typecheck + production bundle into dist/
npm run build

# Serve the exact production build locally over HTTP (http://localhost:4173)
npm run preview
```

Latest verified bundle uses Vite (`base: './'`, `sourcemap: false`) splitting into three chunks (`index`, `vendor-three`, and dynamically imported `vendor-rapier` WebAssembly physics).

---

## Deployment

- Configured for static deployment via [`vercel.json`](./vercel.json) (`framework: vite`, `installCommand: npm ci`, `buildCommand: npm run build`, `outputDirectory: dist`), with strict Content Security Policy headers allowing `'wasm-unsafe-eval'` for Rapier physics and `blob:`/`data:` for procedural audio/textures.
- Requires zero runtime environment variables or backend databases. See [`docs/DEPLOYMENT_GUIDE.md`](./docs/DEPLOYMENT_GUIDE.md) for Vercel steps and rollback procedures.

---

## Automated Testing and Validation

```bash
npm run typecheck               # Strict TypeScript check
npm test                        # Run all 53 Vitest test files (141 tests)
npm run voice:validate:release  # Validate 83/83 voice MP3s, SHA256 & manifests
npm run music:validate:release  # Validate 40/40 music MP3s, SHA256 & alignment
npm run release:validate-dist   # Validate dist/ & update docs/RELEASE_ASSET_MANIFEST.json
npm run release:package         # Build verified release/axon-the-last-iteration-v1.0.0-rc.4-web.zip
```

All verification figures reported in `DOMINO_PROTOCOL_IMPLEMENTATION_REPORT.md` and `docs/REGRESSION_TEST_REPORT.md` are recorded from actual local runs (`53` test files / `141` tests passing, including `Tests A–K` grouped across `3` test blocks inside `tests/Phase22DominoCausalityProtocol.test.ts`). Interactive desktop browser playtesting (`Chrome` / `Safari`) remains separate and pending in [`docs/MANUAL_PLAYTEST_GUIDE.md`](./docs/MANUAL_PLAYTEST_GUIDE.md).

---

## Browser Requirements

- **Required:** Modern **desktop browser** with **WebGL2**, **WebAssembly**, **Pointer Lock API**, **Web Audio API**, hardware keyboard, and mouse.
- **Target Desktop Browsers:** Google Chrome and Safari on macOS (plus Firefox and Edge on desktop). Live interactive playtesting status is tracked honestly as `UNTESTED` in [`docs/BROWSER_COMPATIBILITY_MATRIX.md`](./docs/BROWSER_COMPATIBILITY_MATRIX.md).
- **Unsupported:** Mobile and tablet touch-only browsers (first-person Pointer Lock & simultaneous keyboard inputs are required).

---

## Accessibility Features

- Configurable speaker subtitles (`Enabled`, `STANDARD`/`LARGE` sizing, `45%–100%` backdrop opacity)
- **High-Contrast UI** mode
- **Reduced Motion** (suppresses UI transitions & HUD sweep animations)
- **Reduced Camera Shake** (including jump/land & firing recoil dampening)
- **Reduced Screen Flash** (attenuates damage & reality-shift overlays)
- **Mouse Sensitivity**, **Invert Vertical Look (Y-Axis)**, and **Hold / Toggle Crouch (`Left Ctrl`)**
- Independent 6-bus audio volume sliders (`Master`, `SFX`, `Ambience`, `Interface`, `Voice & Dialogue`, `Adaptive Music`) + Mute All
- Full details in [`docs/ACCESSIBILITY_GUIDE.md`](./docs/ACCESSIBILITY_GUIDE.md).

---

# AI ASSISTANCE & DEVELOPMENT TRANSPARENCY

Significant AI assistance was used throughout this project and is disclosed openly in accordance with competition rules:

- **ChatGPT:** Used for project planning, architectural brainstorming, implementation prompt design, debugging strategy, documentation structuring, and design review.
- **Google Antigravity (Agentic AI Coding Assistant):** Used heavily for TypeScript source authoring, Rapier physics / Three.js scene integration, automated Vitest suite creation, bug diagnosis, iterative stabilization, and repository documentation maintenance.
- **Kokoro-82M v1.0 (Local Offline Text-to-Speech):** Used offline on a workstation under `Apache-2.0` to synthesize the `83` character voice MP3 lines (`af_heart`, `bm_george`, `am_fenrir`, `am_onyx`, `bm_fable`, `bf_emma`, `af_kore`) from project dialogue scripts.
- **AI-Assisted Procedural Audio & Visuals:** Original procedural Web Audio SFX (`160` DSP definitions), offline procedural soundtrack synthesis scripts (`40` compositions rendered cleanly from JSON score sheets via `scripts/music/`), procedural PBR CanvasTextures, and UI vector assets were authored with AI coding assistance rather than manual digital studio recording or third-party asset packs.

No human contributors beyond the repository owner (`nafisdevtale`) are claimed, and no claim is made that code or assets were created without substantial AI tooling assistance.

---

## Third-Party Assets & Acknowledgements

- **Three.js (`0.187.0`)** — MIT License
- **Rapier 3D (`@dimforge/rapier3d-compat` `0.21.0`)** — Apache License 2.0
- **Kokoro-82M v1.0** — Apache License 2.0 (offline voice production model; excluded from runtime bundle)
- Full attribution, build-tool distinctions (`espeak-ng`, `ffmpeg`, `torch`), and legal scope notes are documented in [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md) and [`docs/ASSET_LICENSING_REPORT.md`](./docs/ASSET_LICENSING_REPORT.md).

---

## Known Limitations

- Desktop browser only (mobile touch unsupported).
- Session-only `CONTINUE (SESSION ONLY)` within an open tab (no cross-reload save files; settings/difficulty persist in `localStorage`).
- Must be served over HTTP/HTTPS (cannot run from `file://`).
- Live interactive Chrome/Safari browser playtest, measured FPS telemetry, genuine gameplay screenshots, networked `npm audit`, and public Vercel hosting URL remain pending final manual verification prior to `v1.0.0` release. See [`docs/KNOWN_LIMITATIONS.md`](./docs/KNOWN_LIMITATIONS.md).

---

## Documentation Index

Browse [`docs/README.md`](./docs/README.md) for categorized links across Player Guides, Design Specs, Technical Architecture, QA Reports, Deployment, Audio Provenance, and [`docs/history/README.md`](./docs/history/README.md) for archived phase reports.

---

## Contributors

- **`nafisdevtale`** — Project owner, creative direction, prompt specification, review, and competition submission lead.
- *(Built with substantial AI tooling assistance as disclosed in [AI Assistance & Development Transparency](#ai-assistance--development-transparency).)*

---

## License & Ownership Information

- **Runtime Dependencies:** Governed by their respective `MIT` (`three`) and `Apache-2.0` (`@dimforge/rapier3d-compat`) licenses.
- **Project Source Code & Assets:** No open-source `LICENSE` file has been added yet; original project source files remain **All Rights Reserved (`nafisdevtale`)** until an explicit license is chosen by the repository owner. See [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md).
