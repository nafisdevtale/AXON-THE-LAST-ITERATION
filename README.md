<div align="center">

<img src="public/social-preview.svg" alt="AXON: THE LAST ITERATION — Every escape has happened before" width="100%">

# AXON: THE LAST ITERATION

**Reality is not a place. It is a resource.**

A first-person, story-driven 3D science-fiction action-puzzle adventure, built for the web.

[![Play AXON](https://img.shields.io/badge/PLAY_AXON-Launch_Game-1596a5?style=for-the-badge&logo=vercel&logoColor=white)](https://axon-the-last-iteration-one.vercel.app/)

[![Release validation](https://github.com/nafisdevtale/AXON-THE-LAST-ITERATION/actions/workflows/ci-release-validation.yml/badge.svg?branch=main)](https://github.com/nafisdevtale/AXON-THE-LAST-ITERATION/actions/workflows/ci-release-validation.yml)
![Release](https://img.shields.io/badge/release-v1.0.0--rc.4-467b91)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-222222?logo=threedotjs&logoColor=white)
![Platform](https://img.shields.io/badge/web-desktop_%26_touch-467b91)

[Play](#play-axon) · [Mechanics](#gameplay-mechanics) · [Causality](#the-causality-protocol) · [Controls](#controls-and-accessibility) · [Architecture](#engineering-architecture) · [Development](#local-development) · [Docs](#documentation)

</div>

---

## Welcome to AETHERION

You wake up inside a research facility you cannot remember entering. A damaged artificial intelligence named EVE guides you through its corridors, but the world around you is not quite what it seems.

You are **NK-07**. Behind the physical architecture lies a second reality: the hidden structure of the simulation itself. Reveal it, repair it, reshape it. As the facility responds to your decisions, the question changes from how to escape to what escape really means.

AXON blends exploration, environmental puzzles, sci-fi action and an original narrative into one continuous adventure. Every transformation has a purpose, and every resource matters.

> *Every escape has happened before.*

| **5** interconnected sectors | **4** guardians | **13** guardian phases |
| :---: | :---: | :---: |
| **83** voiced dialogue recordings | **40** adaptive music assets | **160** procedural sound definitions |

## Play AXON

**[Launch the game →](https://axon-the-last-iteration-one.vercel.app/)**

No installation, player account, backend server or runtime API key is required.

- **Desktop:** keyboard and mouse, customizable bindings and adjustable camera sensitivity.
- **Phone and tablet:** multi-touch movement, camera controls and an editable touch layout. Landscape is recommended.
- Choose **Story**, **Standard** or **Hard** difficulty and select **New Game**.
- Follow the objective arrow and contextual hints to navigate the facility.

A modern browser with WebGL2, WebAssembly and Web Audio support is required. Desktop input uses Pointer Lock. Mobile support is implemented; physical-device compatibility and sustained frame rates still require manual verification.

## Gameplay mechanics

| System | Player experience |
| --- | --- |
| **UNRENDER** | Temporarily expose the hidden simulation using finite energy. |
| **Geometry Anchors** | Repair structures, unlock routes and transform the environment. |
| **Causality Protocol** | Trigger persistent consequences based on the current state of the world. |
| **Exploration** | Follow dynamic objectives, discover archives and uncover AETHERION's past. |
| **Guardians** | Overcome four multi-phase encounters through mastery of the game's mechanics. |
| **Resource management** | Balance energy, vitality and equipment resources throughout the journey. |
| **Cinematic storytelling** | Voiced dialogue, adaptive music, a canonical finale and movie-style end credits. |

### Two realities, one world

| RENDERED — physical reality | DIAGNOSTIC — hidden reality |
| --- | --- |
| Primary environment for exploration | Temporary access through UNRENDER |
| Physical machinery and terminals | Geometry Anchors and hidden structures |
| Resource recovery stations | Concealed archives and simulation anomalies |
| Physical routes and barriers | Spatial transformation and structural repair |

UNRENDER starts with 100 energy units. Returning early preserves unused charge; ordinary passive regeneration is disabled. Seven regular Reality Energy Terminals, a Foundry emergency capacitor and guardian-specific safeguards support recovery.

| Difficulty | Full-charge UNRENDER duration |
| --- | ---: |
| Story | ~28.6 seconds |
| Standard | 20 seconds |
| Hard | 16 seconds |

Regular energy terminals recharge in two seconds. Collision-safe return logic prevents forced reality transitions from embedding the player in solid geometry. Completed anchor transformations persist when UNRENDER ends.

```mermaid
flowchart LR
    A["Explore"] --> B["Discover an obstacle"]
    B --> C["UNRENDER"]
    C --> D["Repair or reshape"]
    D --> E["Return to physical reality"]
    E --> F["Operate machinery"]
    F --> G["Recover and progress"]
    G --> A
```

## The Causality Protocol

> **Reality remembers what you change.**

In Chapter 02 — **RECONSTRUCTION**, a damaged structural circuit connects the hidden simulation to the Foundry's physical power network. Activating the same power-distribution terminal leads to different outcomes depending on whether that circuit has been repaired.

| Stable Restoration | Circuit Isolation |
| --- | --- |
| Repair the hidden circuit before activating the terminal. | Activate the terminal while the circuit is faulty. |
| Main power transfers to the restored circuit. | The faulty main circuit is isolated. |
| The transfer shuttle engages and docks. | Backup machinery receives power. |
| The main route unlocks after docking. | Maintenance access and emergency recharge become available. |
| Continue through the existing progression objectives. | Recover energy, repair the circuit and retry the terminal. |

```mermaid
flowchart TD
    A["Activate Foundry power terminal"] --> B{"Circuit repaired?"}
    B -->|Yes| C["Main power restored"]
    C --> D["Transfer shuttle docks"]
    D --> E["Main route unlocks"]
    E --> F["Restoration objective resolves"]
    B -->|No| G["Faulty circuit isolated"]
    G --> H["Backup power redirected"]
    H --> I["Maintenance route opens"]
    I --> J["Emergency recharge available"]
    J --> K["Recover and repair circuit"]
    K --> A
```

The **Domino Protocol (Path A)** connects seven gameplay systems: interaction, reality and anchors, power distribution, machinery, collision and route accessibility, energy recovery, and campaign progression. Both outcomes have persistent effects across reality changes and checkpoint recovery; neither bypasses established progression requirements. Path B is not implemented.

[Mechanism implementation report](DOMINO_PROTOCOL_IMPLEMENTATION_REPORT.md) · [Causality controller](src/causality/CausalityController.ts) · [Integration tests](tests/Phase22DominoCausalityProtocol.test.ts)

## The journey

| Chapter | Sector | Focus |
| --- | --- | --- |
| **00 — WAKE UP** | Awakening Sector | Discovery and first reality interactions |
| **01 — INITIALIZATION** | Research Sector | Calibration and Guardian of Access |
| **02 — RECONSTRUCTION** | Structural Foundry | Causal restoration and Guardian of Form |
| **03 — THE COLLAPSE** | Dimensional Sector | Continuity puzzles and spatial anomalies |
| **04 — THE CORE** | Central Core | Combined system mastery and the finale |

Dynamic navigation selects the active mandatory objective and provides a destination, distance and direction. Environmental signage and contextual locked-gate feedback help players find the next accessible route.

The finale transitions into a cinematic credits sequence with the original soundtrack, a final developer reveal and reduced-motion support. Credits can also be replayed from the title screen.

## Controls and accessibility

### Desktop — default bindings

| Input | Action | Input | Action |
| --- | --- | --- | --- |
| `W A S D` | Move | Mouse | Look |
| `Space` | Jump | `Shift` | Sprint |
| `Left Ctrl` | Crouch | `F` | Phase Dash |
| `Q` | UNRENDER / return | `E` | Interact |
| `H` | Vitality Recovery | `Esc` | Pause |
| Left click | Primary action | Right click | Aim |
| `R` | Reload | `1` / `2` / wheel | Switch equipment |

**Settings → Controls** provides customizable keyboard and mouse bindings, primary/secondary slots, conflict resolution and resets. Prompts and tutorials reflect configured bindings.

### Phones and tablets

Use the movement joystick and drag the look area to rotate the camera. Dedicated touch controls provide the core gameplay actions, contextual interaction, UNRENDER and pause; the expandable **MORE** tray holds secondary actions.

**Settings → Controls → Customize Touch Controls** provides draggable buttons, size and opacity adjustment, independent portrait and landscape layouts, handedness options and layout reset.

### Make the experience your own

- Minimal (default), Detailed and Immersive HUD modes.
- Compact bottom-centered subtitles with adjustable size, opacity and speaker-name visibility.
- High-contrast interface, reduced motion, reduced camera shake and reduced screen flash.
- Independent audio volumes, graphics presets and input sensitivity.
- Settings persist locally; campaign continuation is session-only.

[Player guide](docs/PLAYER_GUIDE.md) · [Accessibility guide](docs/ACCESSIBILITY_GUIDE.md) · [UI/UX design](docs/UI_UX_DESIGN.md)

## Engineering architecture

AXON is a static client-side game. One authoritative simulation supports both desktop and touch input. Typed interfaces, domain-specific controllers and a typed event bus separate gameplay, physics, presentation and audio.

```mermaid
flowchart TD
    D["Keyboard and mouse"] --> I["Unified input"]
    T["Touch input"] --> I
    I --> G["Game engine — fixed-step simulation"]
    G --> P["Rapier physics / spatial queries"]
    G --> R["Reality and Geometry Anchors"]
    G --> C["Causality / puzzles / campaign"]
    R --> P
    C --> P
    G --> E["Typed event bus"]
    R --> E
    C --> E
    E --> V["Three.js rendering"]
    E --> A["Web Audio"]
    E --> U["Responsive HUD / menus / credits"]
```

| Layer | Technology |
| --- | --- |
| Core logic | TypeScript, modular systems, typed events and state machines |
| Rendering | Three.js, WebGL, procedural environments and materials |
| Physics | Rapier 3D, WebAssembly |
| Audio | Web Audio API, procedural sound, adaptive music, offline Kokoro-82M voice production |
| Input and UI | HTML5, CSS3, Pointer Events, Pointer Lock, localStorage |
| Build and testing | Node.js 22, npm, Vite, Vitest |
| Delivery | Git, GitHub Actions, Vercel |

### Performance design

The engine separates its 60 Hz fixed-step simulation from rendering and maintains an independent bounded wall-clock presentation delta (`presentationDelta`) for menus, ending beats, and cinematic credits while gameplay remains paused. Frame interpolation, adaptive graphics (`AUTO`), mobile pixel-ratio limits, regional visibility culling, pooled lighting, frozen static matrices, opaque-credits WebGL render skipping, and bounded audio/effect caches manage runtime frame time. Rapier loads dynamically during stage 3 of the 5-stage cinematic boot sequence.

The optional **F3** desktop overlay or **Performance Telemetry Overlay** setting provides live runtime telemetry (accumulating world and viewmodel draw calls accurately). The rendering target is 60 FPS on capable desktop hardware, not a fabricated or cross-device-certified benchmark.

[Technical architecture](docs/TECHNICAL_ARCHITECTURE.md) · [Performance report](docs/PERFORMANCE_OPTIMIZATION_REPORT.md) · [Graphics settings](docs/GRAPHICS_SETTINGS.md) · [UI design system](docs/UI_DESIGN_SYSTEM.md)

### Repository map

```text
AXON-THE-LAST-ITERATION/
├── src/
│   ├── core/          # Engine, fixed-step & presentation clocks, events
│   ├── player/        # Movement and unified desktop/touch input
│   ├── physics/       # Rapier integration and safe-return clearance
│   ├── reality/       # UNRENDER and reality states
│   ├── anchors/       # Geometry transformations
│   ├── causality/     # Persistent causal mechanisms (Domino Protocol)
│   ├── campaign/      # Objectives, dynamic navigation, gates and checkpoints
│   ├── world/         # Five interconnected sectors and signage
│   ├── render/        # Facility scene, TitleBackdropScene, viewmodels and VFX
│   ├── performance/   # Adaptive quality and frame telemetry
│   ├── audio/         # Procedural SFX, voice playback and adaptive music
│   ├── narrative/     # Dialogue, compact subtitles and cinematic credits
│   ├── ui/            # HUD, menus, settings, journal and touch layout editor
│   └── styles/        # Modular industrial design tokens and screen stylesheets
├── public/            # Runtime assets (83 voice MP3s, 40 music MP3s)
├── tests/             # Automated regression coverage (64 suites, 192 tests)
├── scripts/           # Validation, packaging and asset tools
├── audio-production/  # Offline production and provenance
├── docs/              # Guides, architecture, acceptance and release records
└── .github/workflows/ # Continuous integration (Node 24 Actions runtime)
```

## Local development

**Prerequisites:** Node.js 22, npm, Git and a supported browser.

```bash
git clone https://github.com/nafisdevtale/AXON-THE-LAST-ITERATION.git
cd AXON-THE-LAST-ITERATION
npm ci
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`).

For a production preview:

```bash
npm run build
npm run preview
```

Open the printed preview URL (normally `http://localhost:4173`). Serve the game over HTTP or HTTPS, not `file://`. Python and offline voice-model weights are not needed to build or play the game.

## Release quality and maintenance

**Release candidate:** `v1.0.0-rc.4`

### Recent engineering milestones (Phases 28–32)

- **Phase 28 — Campaign Progression Audit & Gate Safety:** Added idempotent gate state diffing, disabled-barrier overlap clearance across reality transitions and boss checkpoints, multi-prerequisite objective wayfinding, and Rapier collision-resolved full-campaign gate traversal tests.
- **Phase 29 — Independent Presentation Clock & Credits Reliability:** Separated bounded `presentationDelta` from paused fixed-step simulation timing (`TimeManager` / `GameLoop`) with hidden-tab delta absorption, ensuring smooth Main Menu and post-finale Cinematic Credits progression without advancing gameplay ticks.
- **Phase 30 — Rendering, Geometry & Procedural Animation Overhaul:** Eliminated floor/corridor Z-fighting across all five sectors, added region-culled ceilings and overhead trusses, fixed transparent `depthWrite: false` sorting and smooth lighting cross-fades, mapped 60 Hz → 30 Hz enemy/projectile/machinery interpolation cleanly, unified articulated Guardian rigs, and fixed GPU resource disposal.
- **Phases 31 & 31B — Industrial UI/UX Modernization & Cinematic Boot:** Introduced a unified graphite/milled-steel/amber design token system (`src/styles/design-tokens.css`), lightweight 3D Containment Atrium title backdrop (`TitleBackdropScene`), full-screen 5-stage architectural loading sequence (`loading-screen.css`), left-rail Pause Menu with gameplay subtitle suppression, two-column Settings and Research Journal workspaces (`menus-and-modals.css`), and structured How to Play with live configured keycaps.
- **Phase 32 — Final Visual Acceptance & Release Hardening:** Fixed the Reduced Screen Flash idle-overlay opacity leak, WCAG AA muted-ink contrast, loading/pause title typography alignment, laptop (`1366×768`) and mobile landscape (`844×390`) HUD/modal overlaps, custom touch-button press/contextual styling, multi-pass `RenderSystem` draw-call telemetry accuracy, opaque-credits WebGL render skipping, Safari `webkitFullscreen` fallback, pointer-lock cooldown feedback, and GitHub Actions Node 24 runtime upgrades (`actions/checkout@v6`, `actions/setup-node@v6`).

### Verified Phase 32 quality gates (4 December 2026)

| Quality gate | Verified result |
| --- | --- |
| Automated tests | `192` passed across `64` test files |
| TypeScript | `0` errors (`tsc --noEmit`) |
| Dependency security audit | `0` vulnerabilities (`npm audit`) |
| Voice assets | `83/83` SHA-256 checksum validated |
| Music assets | `40/40` SHA-256 checksum validated |
| Production build | `244` modules; `130` distribution files |
| Distribution (`dist/`) | `47.98 MB`; `0` forbidden files |
| Release archive | `43.19 MB`; SHA-256 checksums verified |

The live CI badge tracks subsequent workflow results. Automated gates verify simulation, rendering invariants, UI logic, assets, and packaging, and do not substitute for live browser visual sign-off (see [Final Acceptance Report](docs/FINAL_ACCEPTANCE_REPORT.md)).

Reproduce the release checks:

```bash
npm run typecheck
npm test
npm run voice:validate:release
npm run music:validate:release
npm run build
npm run release:validate-dist
npm run release:package
```

The [CI workflow](.github/workflows/ci-release-validation.yml) validates a clean installation. Static deployment uses [vercel.json](vercel.json) and the `dist/` output. See the [deployment guide](docs/DEPLOYMENT_GUIDE.md) for hosting and rollback.

**Maintenance scope:** keep shared input and simulation contracts intact, add regression tests for behavior changes, validate runtime assets, and update the changelog and relevant guides alongside implementation changes.

**Known limitations:** live browser visual screenshot sign-off (`DevToolsActivePort` unavailable locally), desktop GPU frame-rate profiling, and physical Android/iOS device playtesting remain pending manual execution; campaign continuation is session-only (does not survive a page reload); and an original-source open-source license selection remains outstanding. See [known limitations](docs/KNOWN_LIMITATIONS.md), [browser compatibility](docs/BROWSER_COMPATIBILITY_MATRIX.md), and the [final acceptance report](docs/FINAL_ACCEPTANCE_REPORT.md).

## Documentation

| Area | References |
| --- | --- |
| Start playing | [Player guide](docs/PLAYER_GUIDE.md) · [Accessibility](docs/ACCESSIBILITY_GUIDE.md) |
| World and design | [Game design](docs/GAME_DESIGN_DOCUMENT.md) · [Mechanics](docs/GAMEPLAY_MECHANICS.md) · [Level design](docs/LEVEL_DESIGN.md) |
| Causality | [Domino Protocol report](DOMINO_PROTOCOL_IMPLEMENTATION_REPORT.md) |
| Engineering | [Architecture](docs/TECHNICAL_ARCHITECTURE.md) · [Developer guide](docs/DEVELOPER_GUIDE.md) · [UI design system](docs/UI_DESIGN_SYSTEM.md) |
| Cross-platform UX | [Optimization report](docs/CROSS_PLATFORM_UX_OPTIMIZATION_REPORT.md) · [UI/UX design](docs/UI_UX_DESIGN.md) |
| Audio | [Audio design](docs/AUDIO_DESIGN.md) · [Original soundtrack](docs/ORIGINAL_SOUNDTRACK.md) |
| QA and delivery | [Final acceptance report](docs/FINAL_ACCEPTANCE_REPORT.md) · [Regression report](docs/REGRESSION_TEST_REPORT.md) · [Manual playtest](docs/MANUAL_PLAYTEST_GUIDE.md) · [Deployment](docs/DEPLOYMENT_GUIDE.md) |
| History | [Changelog](CHANGELOG.md) · [Release notes](RELEASE_NOTES.md) · [Historical reports](docs/history/README.md) |

[Browse the complete documentation index](docs/README.md).

## Credits and development transparency

**Developed by Nafis Devtale and Keshiraj Dhamanse.**

AXON was developed with substantial AI assistance. ChatGPT supported concept development, architectural planning, implementation prompts, debugging strategy and documentation review. Google Antigravity supported source implementation, automated tests, iteration and repository maintenance. Kokoro-82M v1.0 generated character voice recordings offline. Procedural audio and visuals also used AI-assisted code and workflows.

The original runtime recordings and music are included; offline model weights and developer previews are excluded from the runtime distribution.

Third-party components retain their respective licenses, including Three.js (MIT), Rapier 3D (Apache 2.0) and the offline Kokoro-82M model (Apache 2.0). The original project source and assets do not yet have a selected open-source license. Public repository access does not itself grant an open-source license.

[Third-party notices](THIRD_PARTY_NOTICES.md) · [Asset licensing report](docs/ASSET_LICENSING_REPORT.md)

---

<div align="center">

**AXON: THE LAST ITERATION**

*Reality remembers what you change.*

[Play AXON](https://axon-the-last-iteration-one.vercel.app/) · [Return to top](#axon-the-last-iteration)

</div>
