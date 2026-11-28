# AXON: THE LAST ITERATION — Technical Architecture

**Document ID:** `ARCH-002`  
**Phase:** `00 — Production Foundation`  
**Status:** Proposed Technical Specification (Pre-Implementation)  

---

## 1. Architectural Philosophy & Constraints

- **Target Runtime:** Modern desktop browsers supporting WebGL2, Pointer Lock API, and Web Audio API (`AudioContext`). `[CONFIRMED]`
- **Core Stack:** TypeScript (strict mode), Three.js, Vite bundler, Vercel static deployment. `[CONFIRMED]`
- **Dependency Minimalism:** Avoid heavy third-party physics engines, ECS bloat, or UI frameworks unless demonstrably required. `[CONFIRMED]`
- **Data-Driven Separation:** Simulation logic (player kinematics, collision, reality state, anchor state, enemy/boss FSMs, combat math) lives in deterministic TypeScript modules decoupled from Three.js mesh rendering, enabling headless unit testing in Vitest/Node. `[PROPOSED]`
- **Frame-Rate Independence:** Fixed-timestep simulation accumulator (`FIXED_DT = 1 / 60` s, clamped max frame delta `0.05` s) paired with interpolated camera/render transforms. `[PROPOSED]`

### Proposed Repository Layout
```text
src/
  core/           # Engine loop, Time, EventBus, StateMachine, ServiceContainer
  render/         # RendererSetup, SceneManager, RealityMaterialSystem, Post/FX
  player/         # PlayerController, InputManager, CameraRig, PhaseDash
  physics/        # SweptCapsule/AABB CollisionWorld, Raycaster, SpatialGrid
  world/          # LevelLoader, SectorBuilder, GeometryAnchorSystem, Triggers
  reality/        # RealityManager (RENDERED | DIAGNOSTIC), RealityAware interface
  combat/         # PulseWeapon, ProjectileSystem, DamageSystem, HitboxRegistry
  ai/             # EnemyBase, Perception, Navigation/Steering, Fragment/Warden/Stalker
  boss/           # BossFramework, PhaseController, Sentinel/Mason/Paradox/Axon configs
  campaign/       # CampaignManager, ChapterRegistry, CoreAcquisition
  narrative/      # DialogueManager, RadioQueue, ArchivalLogSystem, SubtitleController
  audio/          # AudioEngine, BusMixer (Music/SFX/Dialogue), AdaptiveMusic, Foley
  ui/             # HUD, PauseMenu, SettingsPanel, SubtitleOverlay, Title/EndScreens
  save/           # SaveManager, CheckpointSystem, StorageAdapter
  assets/         # AssetRegistry, ProceduralGeometryFactory, Texture/AudioLoader
  data/           # Typed JSON/TS definitions for levels, enemies, bosses, dialogue
```

---

## 2. Subsystem Architecture (17 Required Domains)

### 2.1 Core Game Engine `[PROPOSED]`
- **`GameEngine`:** Top-level orchestrator owning the `requestAnimationFrame` loop, fixed-step simulation ticker (`60 Hz`), pause/focus lifecycle (`pointerlockchange`, `visibilitychange`), and subsystem initialization order.
- **`TypedEventBus`:** Synchronous/queued typed pub-sub channel decoupling simulation events (`reality:changed`, `anchor:activated`, `enemy:killed`, `boss:phaseChanged`, `dialogue:play`, `player:damaged`) from UI, Audio, and Narrative listeners.
- **`GameStateMachine`:** Explicit top-level states: `BOOT` → `MAIN_MENU` → `LOADING_SECTOR` → `PLAYING` → `PAUSED` → `SECTOR_COMPLETE` / `GAME_OVER` → `CAMPAIGN_END`.

### 2.2 Rendering and Scene Management `[PROPOSED]`
- **`RenderSystem`:** Wraps `THREE.WebGLRenderer` (`antialias: true`, `powerPreference: 'high-performance'`, capped pixel ratio `Math.min(window.devicePixelRatio, 2)` `[PROPOSED]`).
- **Dual-Layer / Dual-Material Scene Graph:** Rather than duplicating the Three.js scene tree, each world/entity renderable registers with `RealityRenderRegistry` holding paired material or visibility descriptors (`renderedMat`, `diagnosticMat`, `wireframeOverlay`, `visibilityMask`: `BOTH | RENDERED_ONLY | DIAGNOSTIC_ONLY`).
- **Camera & Viewmodel:** Main perspective camera (`FOV 75°` default, configurable `65°–95°` `[PROPOSED]`) with dynamic subtle FOV punch during Phase Dash (`Shift`) and weapon recoil offset; separate viewmodel layer or depth-cleared weapon rig to prevent wall clipping.
- **Lighting Budget:** 1 directional/key light + hemisphere fill + minimal pooled dynamic point lights (`<= 4` active `[PROPOSED]`) for pulse shots, anchors, and boss telegraphs to keep frame times predictable across integrated GPUs.

### 2.3 Player Controller `[PROPOSED]`
- **`InputManager`:** Captures Pointer Lock mouse deltas (configurable sensitivity + Y-invert), keyboard state, and discrete action buffers (`Q` reality toggle, `Shift` phase dash, `E` contextual interact, `Space` jump buffer, `LMB` fire, `Esc` pause).
- **`PlayerController`:** First-person kinematic state machine: `GROUNDED`, `AIRBORNE`, `DASHING`, `DEAD`.
  - Coyote time (`0.12 s`) and jump input buffering (`0.12 s`) for responsive platforming. `[PROPOSED]`
  - `PhaseDash`: short directional burst (`~0.18 s`, cooldown `~1.4 s` `[PROPOSED]`) granting brief damage-evasion window (`i-frames`) and air-gap momentum preservation.

### 2.4 Collision and Movement `[PROPOSED]`
- **Custom Swept Capsule + AABB World (`CollisionWorld`):**
  - Player approximated as vertical capsule (radius `0.4 m`, height `1.8 m` `[PROPOSED]`).
  - Static and moving level geometry represented as oriented/axis-aligned bounding primitives (`BoxCollider`, `SlopeRamp`) tagged with `CollisionLayer` and `RealityMask`.
  - **Slide-and-Step Solver:** Iterative swept resolution (horizontal XZ slide, vertical gravity + step-up `<= 0.35 m` `[PROPOSED]`, ground normal check).
  - **Dynamic Collider Sync:** Moving platforms driven by Geometry Anchors update their collider velocity so the player inherits horizontal/vertical platform displacement cleanly without jitter.
  - **Raycast Queries:** Shared spatial raycaster used by Energy Pulse hit detection, enemy line-of-sight checks, and contextual `E` anchor targeting.
- **Why Custom Over Third-Party Physics Engine `[PROPOSED]`:** Eliminates 1–2 MB WASM payload (Rapier) or solver tunneling/bounce quirks (Cannon-es), guarantees deterministic 60 Hz platformer feel, and keeps collision queries directly reality-mask-aware. *(Flagged as `[UNRESOLVED]` in Section 4 if complex rigid-body debris is later requested.)*

### 2.5 Environment Construction `[PROPOSED]`
- **Data-Driven Sector Schema (`SectorDefinition`):** Levels authored as structured TypeScript/JSON manifests defining:
  - Modular architectural blocks (floors, walls, pillars, barriers, chasms, cover).
  - Reality-bound structural tags (`RENDERED_ONLY`, `DIAGNOSTIC_ONLY`, `BOTH`, `ANCHOR_CONTROLLED`).
  - Named Geometry Anchors, targets, and conduit spline paths.
  - Enemy spawn waves, patrol waypoints, boss arena bounds, checkpoint volumes, archival log nodes, and narrative trigger volumes.
- **Builder Pipeline (`SectorBuilder`):** Instantiates paired `CollisionVolume` + `THREE.Mesh` (using `InstancedMesh` for repeated tiles/struts/conduits) from `SectorDefinition`, minimizing draw calls (`target < 120 draw calls` per sector `[PROPOSED]`).

### 2.6 Reality Switching (`RealityManager`) `[CONFIRMED / PROPOSED]`
- **Global Reality State:** `RealityMode = 'RENDERED' | 'DIAGNOSTIC'` toggled via `Q` key `[CONFIRMED]`.
- **Anti-Spam / Transition Envelope:** Short visual/audio transition sweep (`0.18 s` shader/filter interpolation `[PROPOSED]`) with brief debounce (`0.15 s` `[PROPOSED]`) so `Q` remains crisp while preventing single-frame flicker.
- **Observer & Masking Contract:**
  - Collision queries filter colliders by `(collider.realityMask & activeRealityMask) !== 0`.
  - **Safety Anti-Embed Rule `[PROPOSED]`:** If toggling back to `RENDERED` would trap the player inside a `RENDERED_ONLY` solid block, either nudge the player smoothly out along minimum penetration axis or briefly prevent solidifying that specific overlapping volume until clear (displaying a clear HUD warning).
  - `RealityRenderRegistry` swaps material states instantaneously/smoothly via shared uniforms (`uDiagnosticMix: 0..1`).

### 2.7 Anchor and Puzzle Systems `[CONFIRMED / PROPOSED]`
- **`GeometryAnchor` Entity:** World object visible/targetable primarily in `DIAGNOSTIC MODE` (faintly hinted or dormant in `RENDERED MODE` `[PROPOSED]`).
- **State Machine:** `LOCKED` → `IDLE` → `ACTIVE` → `COOLDOWN` (or `TOGGLED_A` / `TOGGLED_B` for reversible bridges/gates).
- **Controlled Targets (`AnchorTarget`):**
  - `MovingPlatform`: interpolates smoothly between `poseA` and `poseB` (easing + platform carry velocity).
  - `BarrierGate`: raises/retracts physical access barriers.
  - `PhaseBridge` / `StructuralNode`: materializes or rotates structural cover/walkways.
- **Puzzle Dependency Graph (`PuzzleGraph`):** Supports single-anchor triggers, timed sequence anchors, and multi-anchor AND-gates (used in Chapters 02–04) using one unified declarative rule schema.

### 2.8 Combat and Damage `[CONFIRMED / PROPOSED]`
- **Energy Pulse Weapon:** Primary fire (`LMB`) fires fast energy projectiles or hitscan-verified bolts (`~55 m/s` visible bolt with swept segment check `[PROPOSED]`) to preserve visual punch and dodgeable/readable enemy projectiles.
- **Damage Model (`DamagePacket`):**
  ```ts
  interface DamagePacket {
    amount: number;
    sourceId: string;
    damageType: 'PULSE' | 'ENVIRONMENTAL' | 'BOSS_HAZARD';
    realityAtImpact: RealityMode;
    hitPoint: Vec3;
    isWeakPoint: boolean;
  }
  ```
- **Weak-Point & Shield Resolution:** Hitboxes carry `realityVisibility` and `damageMultiplier` (e.g., `1.0x` hull, `2.5x` Diagnostic-exposed weak point, `0.0x` blocked by Rendered structural shield `[PROPOSED]`).
- **Player Vitals:** Health (`100 HP`) + auto-regenerating Phase Shield or discrete integrity segments + clear damage directional indicator `[PROPOSED]`.

### 2.9 Enemy AI (`EnemyBase` Framework) `[CONFIRMED / PROPOSED]`
- **Shared Extensible Framework:**
  - **`EnemyBase`:** Owns health/weak-point hitboxes, reality-state component, `PerceptionModule` (vision cone + proximity/shot alert), `SteeringModule` (waypoint patrol, strafe, separation, line-of-sight check), and `EnemyFSM` (`IDLE` → `PATROL` → `ALERT` → `ENGAGE` → `REPOSITION` → `STAGGERED` → `DEAD`).
  - **Archetype Specialization via Composition/Config:**
    - `FragmentBehavior`: Aerial hover drone; predictable strafe + telegraphed pulse burst.
    - `WardenBehavior`: Grounded armored unit; directional structural shield blocks frontal hits in Rendered Mode; weak-point emitter/backplate exposed in Diagnostic Mode.
    - `GlitchStalkerBehavior`: Dimensional hunter; toggles its own reality phase (`RENDERED` ↔ `DIAGNOSTIC`) and executes short-range spatial blink attacks with pre-blink telegraph anchors.

### 2.10 Boss AI (Reusable Boss Framework) `[CONFIRMED / PROPOSED]`
- **`BossController`:** Reusable multi-phase state machine driven by a typed `BossDefinition`:
  - **Phases (`BossPhaseConfig[]`):** Triggered by HP thresholds (e.g., 100%→65%→30% for 3-phase Guardians; 4 distinct phases for `AXON`).
  - **Attack Pattern Scheduler:** Weighted/sequenced attack deck (`AttackPattern`) with explicit `telegraphDuration`, `activeDuration`, `recoveryDuration`, `requiredRealityCounter`, and `arenaAnchorHooks`.
  - **Vulnerability Windows:** Shields/invulnerability gates broken only by Diagnostic weak points, arena Geometry Anchors, or countering reality-state mechanics.
  - **Encounter Hooks:** Emits phase dialogue cues, arena lighting shifts, and music intensity transitions via `TypedEventBus`.

### 2.11 Campaign Progression `[CONFIRMED / PROPOSED]`
- **`CampaignState`:** Tracks current chapter (`PROLOGUE`, `CH01_SENTINEL`, `CH02_MASON`, `CH03_PARADOX`, `CH04_AXON`), acquired Guardian Cores (`ACCESS`, `FORM`, `CONTINUITY`), discovered Mira Sen archival logs, and completion flags.
- **`SectorTransitionManager`:** Handles seamless end-of-sector Core Acquisition sequence → next chapter load (or ending sequence in Competition Build / Chapter 04).

### 2.12 Story and Dialogue `[CONFIRMED / PROPOSED]`
- **`DialogueDirector`:** Priority-queued transmission scheduler preventing overlapping lines:
  - Priority tiers: `CRITICAL_STORY` > `BOSS_PHASE` > `EVE_RADIO` > `ARCHIVAL_LOG` > `COMBAT_BARK`.
  - Drives both audio clip/synthesis playback and synchronized `SubtitleController` cues with speaker tag (`EVE`, `AXON`, `SENTINEL`, `MASON`, `PARADOX`, `DR. MIRA SEN`), emotion/relationship metadata, and timed display duration.
- **`NarrativeTriggerSystem`:** Spatial trigger boxes, puzzle-completion hooks, and inspectable archival terminals (`E` to play Dr. Mira Sen recordings).

### 2.13 Audio (`AudioEngine`) `[CONFIRMED / PROPOSED]`
- **Pure Web Audio API Graph:**
  - `MasterGain` → separated sub-buses: `MusicBus`, `SfxBus`, `DialogueBus` (each mapped to `0.0–1.0` independent user sliders persisted in settings).
  - **Reality Filter Node:** Biquad filter / subtle resonance node modulated by `uDiagnosticMix` so switching to Diagnostic Mode audibly shifts world timbre (`[PROPOSED]`).
  - **Spatialized SFX:** `PannerNode` (HRTF/equalpower) for enemy drones, pulse impacts, anchor hums, and boss telegraphs.
  - **Adaptive Music Controller:** Multi-stem or procedural layered synth/percussion state (`AMBIENT` → `EXPLORATION` → `TENSION` → `COMBAT` → `BOSS_PHASE_N`) crossfading on `TypedEventBus` combat/boss events.

### 2.14 User Interface `[PROPOSED]`
- **Lightweight DOM/CSS Overlay Layer** over full-viewport WebGL canvas (zero React/framework overhead required; crisp, responsive HTML/CSS HUD controller `[PROPOSED]`):
  - **HUD:** Minimalist reticle (morphs subtly between Rendered/Diagnostic modes), Integrity/Health bar, Phase Dash readiness pip, Reality Mode indicator (`RENDERED` / `DIAGNOSTIC [Q]`), contextual `[E] Interact` prompt, Boss Health + Phase bar, Radio Caller badge (`EVE` / `DR. MIRA SEN` / `AXON`).
  - **Subtitle Bar:** High-contrast bottom-center readable box (`max 2 lines`, speaker color coding, optional background opacity).
  - **Menus:** Title Screen, Pause Menu (`Resume`, `Restart Checkpoint`, `Restart Sector`, `Audio Sliders`, `Controls/Sensitivity`, `Return to Menu`), End-of-Slice / Victory Summary Screen.

### 2.15 Save and Checkpoint System `[PROPOSED]`
- **Checkpoints (`CheckpointSystem`):** Triggered automatically at sector entry, post-puzzle completion, and pre-boss threshold.
- **Checkpoint Snapshot:** Stores `sectorId`, `checkpointId`, player spawn transform, `realityMode`, solved `anchorStates`, unlocked `miraLogs`, and acquired `guardianCores` (respawning at checkpoint restores full HP and resets non-boss room encounter state cleanly).
- **Persistence Adapter:** `localStorage` primary adapter for settings + campaign/checkpoint JSON (`v1` schema with version migration guard).

### 2.16 Asset Management `[PROPOSED]`
- **`AssetRegistry`:** Central manifest mapping logical IDs (`mat.concrete`, `sfx.pulse_fire`, `vo.eve_intro_01`) to procedural generators or static `/public/assets/` URLs.
- **Zero-Bloat Strategy:** Core architectural geometry, Diagnostic wireframes, reticle/HUD icons, and baseline sci-fi synth SFX can be generated procedurally or compiled into lightweight assets so initial bundle size stays fast on Vercel CDN (`target < 5 MB` initial payload for Competition Build `[PROPOSED]`).

### 2.17 Testing and Deployment `[CONFIRMED / PROPOSED]`
- **Unit & Simulation Tests (`Vitest`):** Headless tests for collision solver, reality-mask filtering, anchor puzzle graphs, damage/weak-point multipliers, enemy FSM transitions, boss phase triggers, and save serialization.
- **Playwright E2E / Smoke Checks:** Canvas initialization, WebGL context check, pointer lock + `Q` toggle + `ESC` pause + audio slider state verification.
- **Deployment (`Vercel`):** Standard Vite static build (`vite build` → `dist/`), immutable asset caching headers, SPA fallback if needed, zero server-side runtime dependencies.

---

## 3. Cross-System Event Flow Example: Anchor-Assisted Boss Vulnerability

1. Player presses `Q` → `InputManager` notifies `RealityManager` → switches to `DIAGNOSTIC`.
2. `TypedEventBus` emits `reality:changed('DIAGNOSTIC')`.
3. `RealityRenderRegistry` switches materials to wireframe/telemetry; `AudioEngine` sweeps `RealityFilter`; `HUD` updates mode badge.
4. Player spots `GeometryAnchor` in boss arena → fires Energy Pulse (`LMB`) or presses `E` → `AnchorSystem` transitions anchor to `ACTIVE`.
5. `BossController` (`SENTINEL`) receives `anchor:activated`, interrupts barrier shield, enters `STAGGERED` vulnerability window, emits `dialogue:play('EVE_SENTINEL_EXPOSED')`.
6. Player scores `2.5x` weak-point hits → HP crosses Phase 2 threshold → `BossController` transitions phase and updates `AdaptiveMusic`.

---

## 4. Unresolved Technical Decisions

1. **`[UNRESOLVED]` Custom Swept Capsule Solver vs. Lightweight Physics Library:** Custom solver is strongly recommended for deterministic FPS platforming and bundle speed, but must be validated in Phase 01 prototype against sloped ramps and moving platforms.
2. **`[UNRESOLVED]` Post-Processing Pipeline Cost:** Whether Diagnostic Mode uses a dedicated screen-space post-processing pass (scanlines + edge Sobel/bloom via `EffectComposer`) or pure per-material custom GLSL shaders to guarantee 60 FPS on lower-end laptops. *(Material shaders are cheaper and simpler; post-processing looks richer if budgeted carefully.)*
3. **`[UNRESOLVED]` Audio Asset Strategy (Procedural Web Audio vs. Pre-rendered OGG/MP3):** Hybrid approach proposed (procedural synth for UI/pulses/ambience + compressed audio files for VO/music stems), pending voice recording plan.
4. **`[UNRESOLVED]` Save Storage Limit (`localStorage` vs. `IndexedDB`):** `localStorage` is sufficient for JSON checkpoints/settings; `IndexedDB` only needed if caching large procedural textures or replay telemetry.
