# AXON: THE LAST ITERATION — Development Roadmap

**Document ID:** `ROAD-010`  
**Phase:** `00 — Production Foundation`  
**Status:** Proposed Phased Execution Plan  

---

## 1. Two-Track Delivery Strategy

This roadmap cleanly separates:
1. **Track A — Competition Sprint (12 Hours):** Delivers the self-contained vertical slice defined in [COMPETITION_BUILD_SCOPE.md](./COMPETITION_BUILD_SCOPE.md) on top of production-clean architecture.
2. **Track B — Full Campaign Expansion (Post-Competition Phases):** Scales the validated engine across Prologue + Chapters 01–04, all three enemy families, all four bosses, archival logs, and polish.

*(All phases below are planning blueprints; zero implementation has started in Phase 00.)*

---

## 2. Phase Overview

| Phase | Name | Primary Objective | Exit Gate |
| :--- | :--- | :--- | :--- |
| **Phase 00** | **Production Foundation** *(Current)* | Complete 14-document production blueprint & scope alignment | User sign-off on Phase 00 docs `[ACTIVE]` |
| **Phase 01** | **Engine Skeleton & Movement Greybox** | Vite/TS/Three.js boot, fixed loop, Pointer Lock FPS controller, swept collision | Playable greybox room at stable 60 FPS |
| **Phase 02** | **Dual-Reality, Anchors & Combat Core** | `Q` Reality toggle, Diagnostic shaders, Geometry Anchors, Energy Pulse, Phase Dash | Working traversal puzzle + shooting targets |
| **Phase 03** | **AI, SENTINEL Boss & Audio/Narrative Loop** | `EnemyBase` + Fragments, `BossController` + SENTINEL, Web Audio bus, EVE radio + subtitles | Full Sector 01 playable start-to-finish |
| **Phase 04** | **Competition Polish, QA & Vercel Release** | HUD/menus, audio sliders, checkpoint safety, Playwright/Vitest checks, Vercel deploy | **12-Hour Competition Build Complete** |
| **Phase 05** | **Full Campaign Systems Expansion** | Wardens, Glitch Stalkers, Multi-Anchor/Continuity puzzle primitives, Save/Chapter state | All 3 enemy archetypes + puzzle primitives tested |
| **Phase 06** | **Prologue & Chapters 01–04 Production** | Full Prologue, Ch.01 (`SENTINEL`), Ch.02 (`MASON`), Ch.03 (`PARADOX`), Ch.04 (`AXON` 4-phase) | Complete 5-part campaign playable end-to-end |
| **Phase 07** | **Final Audio, Narrative & Performance Pass** | Full VO/Dr. Mira Sen archive polish, adaptive music stems, browser matrix QA, final release | Gold Campaign Build deployed on Vercel |

---

## 3. Recommended Phase 01 Implementation Tasks (Immediate Next Step)

Once Phase 00 is approved, Phase 01 should execute strictly in this dependency order:
1. **Project Scaffolding:** Initialize `package.json`, `tsconfig.json` (strict), Vite config, ESLint/Vitest setup, and `src/` folder skeleton matching [TECHNICAL_ARCHITECTURE.md](./TECHNICAL_ARCHITECTURE.md).
2. **Core Engine & Loop:** Implement `TypedEventBus`, `GameEngine` fixed-timestep (`60 Hz`) loop, and `GameStateMachine` (`BOOT`, `MAIN_MENU`, `PLAYING`, `PAUSED`).
3. **Renderer & Greybox Test Chamber:** Set up `THREE.WebGLRenderer`, resize handling, lighting rig, and an initial procedural greybox room with platforms, steps, and gaps.
4. **Input & First-Person Controller:** Implement Pointer Lock management, `WASD`, `Space` (coyote time + jump buffer), `Shift` Phase Dash skeleton, and mouse look.
5. **Custom Swept Capsule Collision:** Implement `CollisionWorld` (AABB + step-up + slope/wall sliding) and write Vitest unit tests for collision resolution before building levels on top of it.

---

## 4. Competition Sprint Sequencing (12-Hour Execution Map)

If executing Phases 01–04 inside a dedicated 12-hour competition window `[PROPOSED]`:

| Time Block | Milestone Focus | Key Deliverables |
| :--- | :--- | :--- |
| **Hours 0–2.5** | Foundation + Movement | Vite/TS/Three.js setup, Fixed Loop, Swept Capsule Collision, crisp FPS movement + Phase Dash |
| **Hours 2.5–5.0** | Reality + Anchors + Pulse | `Q` RealityManager, Rendered/Diagnostic materials, Geometry Anchor bridge puzzle, Energy Pulse weapon |
| **Hours 5.0–7.5** | Enemy AI + SENTINEL Boss | `EnemyBase` + `Fragments`, `BossController` + 3-phase `SENTINEL` with Diagnostic anchor shield break |
| **Hours 7.5–9.5** | Sector 01 Assembly + Narrative/Audio | Full 5-zone Sector 01 layout, Checkpoints, Web Audio 3-bus engine, EVE/SENTINEL radio + subtitles |
| **Hours 9.5–11.0** | UI, Settings & End Loop | Title screen, Pause + Music/SFX/Dialogue sliders, Access Core ending screen, Play Again reset |
| **Hours 11.0–12.0** | Playtest, Bugfix & Vercel Deploy | End-to-end playthrough QA, edge-case fixes (anti-embed, pointer lock), production build & Vercel deploy |

---

## 5. Production Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
| :--- | :--- | :--- | :--- |
| **Collision Tunneling / Platform Jitter** | Medium | High | Fixed `60 Hz` step, swept capsule resolution, unit-tested moving-platform delta carry |
| **Pointer Lock & Browser Focus Quirks** | High | Medium | Explicit `pointerlockchange` pause handling + clear "Click to Resume" overlay across Chrome/Firefox/Safari |
| **Diagnostic Mode Visual Clutter** | Medium | Medium | Contrast-tuned palette (dark matte void + crisp cyan structures + amber anchors) tested early on dark rooms |
| **Scope Creep in 12-Hour Sprint** | High | High | Enforce [COMPETITION_BUILD_SCOPE.md](./COMPETITION_BUILD_SCOPE.md) hard cut-line: 1 sector, 1 puzzle, Fragments, SENTINEL only |
| **Web Audio Autoplay Blocking** | High | Low | Unlock `AudioContext` strictly inside the `START` button click handler with graceful subtitle fallback |
