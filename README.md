<div align="center">

<img src="public/social-preview.svg" alt="AXON: THE LAST ITERATION — Every escape has happened before" width="100%">

# AXON: THE LAST ITERATION

**Every escape has happened before.**

A story-driven, first-person 3D science-fiction action-puzzle adventure for the web.

[![Play AXON](https://img.shields.io/badge/PLAY_AXON-Launch_Game-d89b42?style=for-the-badge&logo=vercel&logoColor=white)](https://axon-the-last-iteration-one.vercel.app/)
[![Release validation](https://github.com/nafisdevtale/AXON-THE-LAST-ITERATION/actions/workflows/ci-release-validation.yml/badge.svg?branch=main)](https://github.com/nafisdevtale/AXON-THE-LAST-ITERATION/actions/workflows/ci-release-validation.yml)

![Release candidate](https://img.shields.io/badge/release-v1.0.0--rc.4-64748b)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-222222?logo=threedotjs&logoColor=white)
![Web](https://img.shields.io/badge/platform-desktop_%26_touch-64748b)

[Play](#play) · [Game mechanics](#game-mechanics) · [Causality Protocol](#the-causality-protocol) · [Architecture](#engineering-architecture) · [Development](#local-development) · [Documentation](#documentation)

</div>

---

## Competition achievement

<details open>
<summary><strong>🏆 9th Position — OUT OF BOUNDS Game Development Hackathon</strong></summary>

**Team:** Team Xspark  
**Awarded to:** Nafis Devtale  
**Organizer:** Code Variant  
**Date:** 29 November 2026

AXON: THE LAST ITERATION secured **9th position** at OUT OF BOUNDS, a Game Development Hackathon organized by Code Variant. The recognition is awarded to Nafis Devtale of Team Xspark.

</details>

---

## Enter AETHERION

You wake up inside a research facility you cannot remember entering. A damaged AI named EVE guides you through its corridors. Behind the physical world lies the hidden architecture of a simulation — and the facility remembers what you change.

As **NK-07**, you must explore five interconnected sectors, uncover the truth behind the experiment and learn to manipulate reality itself. Escape is not simply a matter of finding a door.

| 5 interconnected sectors | 4 guardians | 13 guardian phases |
| :---: | :---: | :---: |
| 83 voiced recordings | 40 adaptive music assets | 160 procedural sound definitions |

## Play

**[Launch AXON in your browser](https://axon-the-last-iteration-one.vercel.app/)**

No installation, account, backend or runtime AI service is required. A modern WebGL2/WebAssembly-capable browser is required; sound uses Web Audio. Choose Story, Standard or Hard and select New Game. Follow objective guidance and environmental signage.

| Desktop | Touchscreen |
| --- | --- |
| Keyboard and mouse, Pointer Lock | Multi-touch joystick and look area |
| Customizable primary/secondary bindings | Editable portrait and landscape control layouts |
| Recommended for the first playthrough | Landscape recommended; physical-device QA pending |

Settings persist locally. Continue restores an active in-memory session; refreshing or closing the page resets campaign progress.

[Player guide](docs/PLAYER_GUIDE.md) · [Accessibility](docs/ACCESSIBILITY_GUIDE.md) · [Browser compatibility](docs/BROWSER_COMPATIBILITY_MATRIX.md)

## Game mechanics

- **UNRENDER:** Temporarily expose Diagnostic Reality using a finite energy reserve. Recover energy at dedicated stations.
- **Geometry Anchors:** Repair, materialize and reshape structures; completed transformations affect the physical world.
- **Causality:** The order of actions changes machinery, accessible routes and subsequent objectives.
- **Exploration:** Dynamic objective navigation, contextual gate feedback, optional archives and environmental storytelling.
- **Guardians:** Four multi-phase encounters test mastery of the game's systems.
- **Presentation:** Original adaptive music, voiced dialogue, cinematic loading and title screens, compact subtitles and movie-style end credits.

| Reality | Purpose |
| --- | --- |
| **RENDERED** | Explore physical architecture, operate machinery and recover resources. |
| **DIAGNOSTIC** | Reveal hidden structures and interact with Geometry Anchors. |

UNRENDER starts with 100 energy units. Full-charge duration is approximately 28.6 seconds on Story, 20 on Standard and 16 on Hard. There is no ordinary passive regeneration; regular recovery terminals recharge in two seconds. Safe-return logic protects the player from overlapping solid geometry.

## The Causality Protocol

> **Reality remembers what you change.**

In the Structural Foundry, activating the power terminal has different consequences depending on whether the hidden structural circuit has been repaired.

```mermaid
flowchart TD
    A["Activate power terminal"] --> B{"Circuit repaired?"}
    B -->|Yes| C["Main power restored"]
    C --> D["Transfer shuttle docks"]
    D --> E["Main route unlocks"]
    E --> F["Progression objective resolves"]
    B -->|No| G["Faulty circuit isolated"]
    G --> H["Backup machinery activates"]
    H --> I["Maintenance route opens"]
    I --> J["Emergency recharge available"]
    J --> K["Recover energy and repair circuit"]
    K --> A
```

Seven interconnected gameplay systems carry consequences across reality changes and checkpoint recovery. Both branches preserve mandatory progression rules. The original special mechanism implements Domino Protocol Path A.

[Implementation report](DOMINO_PROTOCOL_IMPLEMENTATION_REPORT.md) · [Controller](src/causality/CausalityController.ts) · [Regression tests](tests/Phase22DominoCausalityProtocol.test.ts)

## Campaign

| Chapter | Sector | Focus |
| --- | --- | --- |
| 00 — Wake Up | Awakening | Discovery and first reality interactions |
| 01 — Initialization | Research | Calibration and access |
| 02 — Reconstruction | Structural Foundry | Causal restoration |
| 03 — The Collapse | Dimensional | Continuity and spatial anomalies |
| 04 — The Core | Central Core | Combined mastery and finale |

The canonical ending flows into cinematic credits with an original soundtrack and an equal-prominence developer reveal. Credits can also be replayed from the title screen.

## Controls and accessibility

| Default input | Action | Default input | Action |
| --- | --- | --- | --- |
| WASD | Move | Mouse | Look |
| Space | Jump | Shift | Sprint |
| Left Ctrl | Crouch | F | Phase Dash |
| Q | UNRENDER | E | Interact |
| H | Vitality recovery | Esc | Pause |
| Left click | Primary action | Right click | Aim |
| R | Reload | 1 / 2 / wheel | Switch equipment |

Use **Settings → Controls** to customize bindings and touch layouts. The interface supports Minimal, Detailed and Immersive HUDs, adjustable subtitle size/opacity, high contrast, reduced motion, reduced camera shake and reduced screen flash. The How to Play screen reflects configured bindings.

## Engineering architecture

A single authoritative simulation supports desktop and touch input. The fixed-step gameplay clock is independent of presentation timing, so menus, ending dialogue and credits can progress while gameplay is paused.

```mermaid
flowchart TD
    I["Unified input"] --> G["Game engine · 60 Hz simulation"]
    G --> P["Rapier / WASM physics"]
    G --> R["Reality, anchors and causality"]
    G --> C["Campaign, objectives and checkpoints"]
    R --> P
    C --> P
    G --> E["Typed event bus"]
    R --> E
    C --> E
    E --> V["Three.js presentation"]
    E --> A["Web Audio"]
    E --> U["Responsive UI / narrative"]
    T["Independent presentation clock"] --> V
    T --> U
```

| Layer | Technology |
| --- | --- |
| Core | TypeScript, typed events, state machines |
| Graphics | Three.js, WebGL, procedural geometry and materials |
| Physics | Rapier 3D / WebAssembly |
| Audio | Web Audio API; original procedural music and effects; offline Kokoro-82M voice production |
| UI | HTML, CSS, Pointer Events, Pointer Lock, localStorage |
| Toolchain | Node.js 22, npm, Vite, Vitest, GitHub Actions, Vercel |

Adaptive quality, regional visibility culling, frame interpolation, pooled effects, static matrix optimization and inactive-render skipping manage the frame budget. **F3** or the Performance Telemetry Overlay setting displays measured runtime statistics. A 60 FPS desktop target is not a verified cross-device benchmark.

### Repository layout

```text
src/                  Runtime source, organized by domain
  core/               Engine, state machine, clocks and typed events
  player/             Movement, camera and input
  physics/            Collision and spatial queries
  reality/ anchors/   Dual reality and structural transformations
  campaign/ causality/ Objectives, gates, checkpoints and consequences
  world/ puzzles/     Sector geometry and puzzle logic
  render/ performance/ Scenes, visual effects and adaptive quality
  narrative/ audio/   Dialogue, subtitles, music and credits
  ui/ styles/         Menus, HUD, settings and design system
public/               Runtime assets served by Vite
tests/                Automated regression and integration tests
scripts/              Release validation and offline asset tooling
audio-production/     Production sources, previews and provenance
docs/                 Player and developer documentation
  history/            Historical milestone records
.github/workflows/    Continuous integration
```

[Architecture](docs/TECHNICAL_ARCHITECTURE.md) · [UI design system](docs/UI_DESIGN_SYSTEM.md) · [Repository maintenance guide](CONTRIBUTING.md)

## Local development

Requires Node.js 22, npm and Git.

```bash
git clone https://github.com/nafisdevtale/AXON-THE-LAST-ITERATION.git
cd AXON-THE-LAST-ITERATION
npm ci
npm run dev
```

Open the URL printed by Vite (normally port 5173). To preview a production build:

```bash
npm run build
npm run preview
```

Serve over HTTP or HTTPS, not `file://`. Offline voice model weights and Python are not needed to play or build the game.

## Release quality

Current release candidate: **v1.0.0-rc.4**. The [Phase 32 CI baseline](https://github.com/nafisdevtale/AXON-THE-LAST-ITERATION/actions/runs/47337202724) (4 December 2026, [e90d57a](https://github.com/nafisdevtale/AXON-THE-LAST-ITERATION/commit/e90d57abe1639db6d3d0f46326776fe7fac62776)) recorded:

| Check | Result |
| --- | --- |
| Automated tests | 192 passed / 64 files |
| TypeScript | 0 errors |
| Distribution | 244 modules; 130 files; 47.98 MB |
| Audio integrity | 83/83 voice and 40/40 music assets SHA-256 verified |
| Release package | 43.19 MB; 0 forbidden distribution files |

The Phase 32 report also records a local dependency audit with zero vulnerabilities at the time of testing. These are dated results, not permanent guarantees.

```bash
npm run typecheck
npm test
npm run voice:validate:release
npm run music:validate:release
npm run build
npm run release:validate-dist
npm run release:package
```

CI validates the clean install and release build. Vercel serves `dist/` from `main`; no runtime environment variables are required. Manual visual acceptance, physical mobile testing, full campaign playtesting and hardware FPS profiling remain outstanding before stable v1.0.0 promotion.

[Final acceptance report](docs/FINAL_ACCEPTANCE_REPORT.md) · [Deployment guide](docs/DEPLOYMENT_GUIDE.md) · [Known limitations](docs/KNOWN_LIMITATIONS.md)

## Documentation

| Start here | Reference |
| --- | --- |
| Playing | [Player guide](docs/PLAYER_GUIDE.md), [accessibility](docs/ACCESSIBILITY_GUIDE.md) |
| Design | [Game design document](docs/GAME_DESIGN_DOCUMENT.md), [mechanics](docs/GAMEPLAY_MECHANICS.md), [Causality report](DOMINO_PROTOCOL_IMPLEMENTATION_REPORT.md) |
| Engineering | [Architecture](docs/TECHNICAL_ARCHITECTURE.md), [developer guide](docs/DEVELOPER_GUIDE.md), [contributing](CONTRIBUTING.md) |
| Quality | [Final acceptance](docs/FINAL_ACCEPTANCE_REPORT.md), [regression report](docs/REGRESSION_TEST_REPORT.md), [bug tracker](docs/BUG_TRACKER.md) |
| Audio & provenance | [Soundtrack](docs/ORIGINAL_SOUNDTRACK.md), [third-party notices](THIRD_PARTY_NOTICES.md) |
| Releases | [Changelog](CHANGELOG.md), [release notes](RELEASE_NOTES.md) |

**[Complete documentation index](docs/README.md)** · [Historical records](docs/history/README.md)

## Credits and transparency

**Developed by Nafis Devtale and Keshiraj Dhamanse.**

ChatGPT supported concept, architecture, implementation prompts, debugging strategy and documentation. Google Antigravity supported source implementation, integration, testing and maintenance. Kokoro-82M v1.0 generated character voices offline. Procedural music, sound and visuals were developed using AI-assisted workflows. Gameplay does not require an external generative AI API.

Third-party components retain their own licenses: Three.js (MIT), Rapier 3D (Apache 2.0) and offline Kokoro-82M (Apache 2.0). The original project source and assets have no selected open-source license; public repository access is not an open-source license. See [third-party notices](THIRD_PARTY_NOTICES.md) and [asset licensing](docs/ASSET_LICENSING_REPORT.md).

---

<div align="center">

**Reality remembers what you change.**

[PLAY AXON](https://axon-the-last-iteration-one.vercel.app/)

</div>
