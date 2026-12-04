# Defect & Bug Tracker — AXON: THE LAST ITERATION

**Last Updated:** 2026-12-04
**Open P0 Defects:** `0`
**Open P1 Defects:** `0`
**Open P2 Defects (External/Environment):** `1` (`QA-BLOCK-01` — Chrome Remote Debugging / Manual Desktop Playtest Gate)

| ID | Severity | Status | Summary |
|---|---|---|---|
| `BUG-001` | P2 | **FIXED & VERIFIED** | Parallel Vitest worker contention timeouts in `AudioRegistrySynthesisAndSpatial.test.ts` and `CampaignFullProgression.test.ts` |
| `BUG-002` | P1 | **FIXED & VERIFIED** | Phase 15 `enemyTelegraphMultiplier` and `bossRecoveryMultiplier` declared in `DifficultyConfig.ts` were not applied at runtime |
| `BUG-003` | P2 | **FIXED & VERIFIED** | Loading Screen displayed hardcoded percentages (`15%..95%`) without stage-milestone / estimated labeling or indeterminate state |
| `BUG-004` | P2 | **FIXED & VERIFIED** | Open UI modals lacked trigger focus restoration, `Tab` focus trapping, and Journal close archive-voice cleanup |
| `BUG-005` | P2 | **FIXED & VERIFIED** | `RenderSystem` lacked explicit player-facing WebGL unavailability error and `webglcontextlost` / `webglcontextrestored` handling |
| `BUG-006` | P2 | **FIXED & VERIFIED** | Monolithic `5.68 MB` JS bundle bundled Rapier WASM synchronously and shipped `9.81 MB` public `.js.map` in `dist/` |
| `BUG-007` | P0 | **FIXED & VERIFIED** | Per-frame redundant gate `world.step()`/visual thrashing, disabled static barrier `wouldColliderEmbedPlayer()` blind spot, duplicate `mason-entrance-gate` lock, checkpoint puzzle omission, and gate UX/test gaps |
| `BUG-008` | P0 | **FIXED & VERIFIED** | Clicking `CREDITS` from Main Menu produced a blank frozen screen and `COMPLETED` ending presentation risked freezing because `TimeManager.consumeFrame()` returned `clampedDelta: 0` while gameplay simulation was paused |
| `BUG-009` | P1 | **FIXED & VERIFIED** | `CombatEffectsManager.spawnTargetFragmentation()` threw out-of-bounds `TypeError` on enemy/target kill under `ULTRA` graphics (`particleDensity: 1.25`) |
| `BUG-010` | P1 | **FIXED & VERIFIED** | Walkable `Y = 0` floor-on-floor Z-fighting across all 5 sectors, `0.50 m` missing PARADOX → AXON floor gap, `StructuralSector` bounds gap in East Structural Foundry, reversed/wall-buried signage/props, and roofless sector chambers |
| `BUG-011` | P1 | **FIXED & VERIFIED** | Diagnostic Mode transparency `depthWrite` sorting conflicts, outline Z-fighting, culled-region Diagnostic outline loss on re-entry, abrupt sector lighting pops, aim FOV clobbering, and per-footstep shadow invalidation |
| `BUG-012` | P1 | **FIXED & VERIFIED** | 30 Hz enemy backward-snap interpolation jitter, `(0,0,0)` spawn streaks, boss hull/core shearing & defeated weak-point persistence, vertical-tumbling core/console rings, stale checkpoint anchor/arena moves, Outcome B → A piston desync, and GPU disposal leaks |
| `QA-BLOCK-01` | P2 (Gate) | **OPEN (MANUAL ACTION)** | Live Chrome DevTools automation (including Phase 29 credits, Phase 30 visual walkthrough, and Phase 31 before/after main menu screenshots) blocked by missing `DevToolsActivePort` (`chrome://inspect/#remote-debugging` disabled); manual desktop/mobile browser & listening QA required prior to v1.0.0 public release |

---

## Detailed Defect Records

### `BUG-001` — Parallel Test Timeout Flakiness (P2 — FIXED)
- **Reproduction Steps:** Run `npm test` across 47 parallel Vitest workers.
- **Expected Behaviour:** All 47 test files pass deterministically well within timeout bounds.
- **Actual Behaviour:** `AudioRegistrySynthesisAndSpatial.test.ts` timed out at `15000ms` (`22457ms` elapsed) and starved `CampaignFullProgression.test.ts` past default `5000ms`.
- **Root Cause:** `AudioRegistrySynthesisAndSpatial.test.ts` invoked Vitest's `expect(Number.isFinite(s)).toBe(true)` inside an inner sample loop across ~4 million PCM samples; `CampaignFullProgression.test.ts` relied on default `5000ms` timeout despite running full Rapier 5-chapter traversal.
- **Fix:** Validated every PCM sample via `nonFiniteCount === 0` (exact mathematical equivalence, zero weakening) with `30000ms` budget, and set explicit `20000ms` timeout on full-campaign Rapier traversal.
- **Regression Test:** `tests/AudioRegistrySynthesisAndSpatial.test.ts` (`910ms`), `tests/CampaignFullProgression.test.ts` (`1357ms`); full 48-file suite passes in `3.90s`.
- **Verification Status:** **VERIFIED**.

### `BUG-002` — Unwired Phase 15 Enemy Telegraph & Boss Recovery Difficulty Multipliers (P1 — FIXED)
- **Reproduction Steps:** Switch difficulty to `STORY` or `HARD` and inspect `EnemyEntity` telegraph duration and `BossAbilityController` recovery duration.
- **Expected Behaviour:** `STORY` extends enemy telegraphs (`1.25x`) and boss recovery (`1.20x`); `HARD` tightens enemy telegraphs (`0.90x`) and boss recovery (`0.88x`).
- **Actual Behaviour:** Only `CombatSystem` damage multipliers were applied; enemy telegraph and boss recovery remained hardcoded at `1.0x`.
- **Root Cause:** `EnemyManager`/`EnemyEntity` and `BossManager`/`BossAbilityController` lacked runtime difficulty multiplier setters invoked from `GameEngine.applyDifficultySnapshot()`.
- **Fix:** Added `EnemyEntity.setTelegraphMultiplier()`, `EnemyManager.setDifficultyTelegraphMultiplier()`, `BossAbilityController.setRecoveryMultiplier()`, `BossManager.setDifficultyRecoveryMultiplier()`, and synchronized both inside `GameEngine.applyDifficultySnapshot()`.
- **Regression Test:** `tests/Phase16QAAndStress.test.ts` (`BUG-002`).
- **Verification Status:** **VERIFIED**.

### `BUG-003` — Loading Screen Progress Honesty (P2 — FIXED)
- **Reproduction Steps:** Observe `#loading-overlay` stage transitions during engine boot.
- **Expected Behaviour:** Stage-based initialization must be transparently labeled as estimated stage progress (or indeterminate) until `100% READY` on completion.
- **Actual Behaviour:** Displayed bare percentages `15%`, `35%`, `60%`, `80%`, `95%`.
- **Root Cause:** `LOADING_STAGE_MAP` emitted bare percentage strings without stage indices or indeterminate visual styling.
- **Fix:** Updated `UIScreenController.ts`, `index.html`, and `src/styles/main.css` to show `STAGE X/5 (EST. xx%)` with animated `.is-indeterminate` sweep bar, switching to `100% READY` strictly on `'ready'`.
- **Regression Test:** `tests/Phase13UIAndSettings.test.ts`, `tests/Phase16QAAndStress.test.ts` (`BUG-003`).
- **Verification Status:** **VERIFIED**.

### `BUG-004` — Modal Focus Restoration, Tab Focus Trap & Journal Voice Cleanup (P2 — FIXED)
- **Reproduction Steps:** Open `SETTINGS` or `RESEARCH JOURNAL` from Title/Pause, press `Tab` repeatedly, start archive audio, then press `Escape`.
- **Expected Behaviour:** `Tab` stays trapped inside open modal; closing restores focus to trigger button; closing Journal stops active archive voice preview.
- **Actual Behaviour:** Focus was not restored to trigger control, `Tab` could leave the modal, and archive voice preview persisted in Pause Menu after closing Journal.
- **Root Cause:** `UIScreenController` lacked `returnFocusElement` tracking, `handleTabKey()` trap, and `onJournalClosed` hook.
- **Fix:** Implemented `captureReturnFocus()`, focus restoration on `closeSubModal()`, `handleTabKey()` wired in `GameEngine.handleWindowKeyDown()`, and `onJournalClosed` calling `voiceAdapter.stopCurrentVoice()`.
- **Regression Test:** `tests/Phase16QAAndStress.test.ts` (`BUG-004`).
- **Verification Status:** **VERIFIED**.

### `BUG-005` — WebGL Unavailability & Context-Loss Recovery (P2 — FIXED)
- **Reproduction Steps:** Attempt to construct `RenderSystem` on a canvas with no WebGL context, or dispatch `webglcontextlost`.
- **Expected Behaviour:** Clear player-facing error when WebGL is unavailable; graceful pause and recovery on `webglcontextlost` / `webglcontextrestored`.
- **Actual Behaviour:** Unwrapped Three.js error; no context-loss listeners attached.
- **Root Cause:** `RenderSystem` constructor lacked explicit error wrapping and context event hooks.
- **Fix:** Wrapped `THREE.WebGLRenderer` creation with clear desktop WebGL guidance, added `webglcontextlost` (`preventDefault()`) and `webglcontextrestored` handlers with `isContextLost` guard and clean `dispose()` detachment, wired into `GameEngine`.
- **Regression Test:** `tests/Phase16QAAndStress.test.ts` (`BUG-005`).
- **Verification Status:** **VERIFIED**.

### `BUG-006` — Monolithic Synchronous Rapier JS Chunk & Public Sourcemap (P2 — FIXED)
- **Reproduction Steps:** Run `npm run build` and inspect `dist/assets/`.
- **Expected Behaviour:** Fast initial Loading Screen paint with async Rapier WASM loading, vendor chunk caching, and no exposed 9.8 MB sourcemap in public distribution.
- **Actual Behaviour:** Single `5,681.69 kB` (`1,991.29 kB` gzip) JS chunk plus `9,809.76 kB` `.js.map` in `dist/assets/`.
- **Root Cause:** Static top-level import of `@dimforge/rapier3d-compat` in `PhysicsWorld.ts` and `sourcemap: true` without vendor chunk splitting in `vite.config.ts`.
- **Fix:** Converted `PhysicsWorld.ts` to cached dynamic `import('@dimforge/rapier3d-compat')` inside `init()`, split `vendor-three` and `vendor-rapier` in `vite.config.ts`, set `base: './'` for nested-path static hosting, and disabled public production sourcemaps.
- **Regression Test:** `npm run build` + `tests/PhysicsWorld.test.ts` + `tests/CampaignFullProgression.test.ts`.
- **Verification Status:** **VERIFIED** (`index.js` reduced `-85.8%` to `806.23 kB` / `187.55 kB` gzip; `dist/assets/` reduced `-63.2%` from `15,160 KB` to `5,584 KB`).

### `BUG-007` — Progression Gate Sync Thrashing, Static Barrier Overlap Blind Spot & Test Teleporting (P0 — FIXED)
- **Reproduction Steps:** Progress through Prologue → Chapter 01 (`C1-01..C1-04`), approach or traverse `sentinel-entrance-gate`, `mason-entrance-gate`, `paradox-entrance-gate`, or `axon-entrance-gate`, toggle Reality or trigger campaign resets/boss checkpoints inside gate volumes.
- **Expected Behaviour:** Gate synchronization updates Rapier colliders and Three.js meshes idempotently only on state changes; disabled static gate barriers still report capsule overlap in `wouldColliderEmbedPlayer()`; `mason-entrance-gate` honors `CampaignGateController` state without fighting active boss encounters; boss checkpoints retain all completed puzzles; players receive clear missing-prerequisite and `ACCESS GRANTED` HUD feedback.
- **Actual Behaviour:** `PhysicsWorld.setColliderUnlocked()` and `setAnchorColliderActivated()` executed redundant `world.step()` and visual updates every fixed tick; `wouldColliderEmbedPlayer()` returned `false` for disabled static barriers because static boxes were stored in `realityColliders` rather than `kinematicBoxes`; `CampaignManager.syncGates()` independently locked `mason-entrance-gate`; `GameEngine.tryTriggerArenaEntry` omitted Ch02–Ch04 puzzles from checkpoint snapshots; `ObjectiveNavigationController` proximity windows missed outer chamber vestibule doorways and multi-prerequisite counts; and `tests/CampaignFullProgression.test.ts` teleported past all four entrance gates with `resetTo()`.
- **Root Cause:** Missing state-change diffing across `PhysicsWorld` and `CampaignGateController`, missing half-extents tracking on `TrackedRealityCollider`, duplicate gate sync in `CampaignManager.syncGates()`, narrow chamber proximity bounds/missing `campaign:gateAuthorized` listener, and teleporting acceptance helpers.
- **Fix:** Added `PhysicsWorld.isColliderUnlocked()`, idempotency guards on `setColliderUnlocked()`/`setAnchorColliderActivated()`, `halfExtents` tracking on `TrackedRealityCollider`, and disabled static barrier capsule-overlap checks in `wouldColliderEmbedPlayer()`; added `appliedBarrierStates` diffing and `isAdditionalRequirementMet` in `CampaignGateController`; removed duplicate raw `mason-entrance-gate` lock from `CampaignManager.syncGates()`; widened chamber proximity bounds and `(+N MORE)` labels in `ObjectiveNavigationController`; wired `campaign:gateAuthorized` (`ACCESS GRANTED — ... UNLOCKED (NORTH)`) and complete `completedPuzzleIds` capture in `GameEngine`; replaced gate teleports in `tests/CampaignFullProgression.test.ts` and added `tests/Phase28ProgressionAuditAndGateTraversal.test.ts`.
- **Regression Test:** `tests/CampaignFullProgression.test.ts` (`2/2`), `tests/Phase28ProgressionAuditAndGateTraversal.test.ts` (`3/3`); full `59`-file (`169`-test) suite passing.
- **Verification Status:** **VERIFIED**.

### `BUG-008` — Frozen Blank Credits & Ending Presentation Under Paused Simulation Clock (P0 — FIXED)
- **Reproduction Steps:** From the Main Menu (`READY` state), click `CREDITS`, or complete the campaign (`COMPLETED` state) and wait for ending beats/dialogue and cinematic credits to advance.
- **Expected Behaviour:** Cinematic credits smoothly transition from `FADE_TO_BLACK` → `TITLE_CARD` (`AXON: THE LAST ITERATION`) → `SCROLLING` (or `PAGINATED` in Reduced Motion) → `PRE_REVEAL_BLACK` → `DEV_REVEAL` (`DEVELOPED BY` / `Nafis Devtale` & `Keshiraj Dhamanse`) → `CLOSING` (~72s total) with ending music and independent pause/resume/skip/return controls while gameplay physics stays paused; `COMPLETED` ending dialogue, beats, and audio advance cleanly and trigger credits once.
- **Actual Behaviour:** Main Menu hid and `#cinematic-credits-overlay` stayed frozen on a blank screen in `FADE_TO_BLACK` at `t = 0`; `COMPLETED` ending beats, narrative dialogue, subtitles, audio/music updates, and credits all received `0` delta.
- **Root Cause:** `TimeManager.consumeFrame()` returned `clampedDelta: 0` whenever `paused` was `true` (`!stateMachine.isPlaying()`), and `GameLoop` forwarded that zero `clampedDelta` to `GameEngine.handleRender()`, which passed `0` into `CinematicCreditsController.update()`, `EndingPresentationController.update()`, `NarrativeManager.update()`, `SubtitleController.update()`, `AudioManager.update()`, and `MusicManager.update()`.
- **Fix:** Added bounded `presentationDelta` to `FrameStepPlan` in `src/core/TimeManager.ts` (independent from simulation `steps` and `clampedDelta`), propagated `(alpha, frameDelta, presentationDelta)` through `src/core/GameLoop.ts`, and updated `GameEngine.handleRender()` (`src/core/GameEngine.ts`) to drive credits, ending presentation, ending narrative/subtitles, and audio/music updates from hidden-tab-safe `presentationDelta` while preserving zero simulation steps, zero simulation `frameDelta`, accumulator safety, and zero hidden-tab catch-up jumps (`visibilitychange` `resetClock()` + `wasDocumentHidden` recovery absorption). Added non-finite delta guards in `CinematicCreditsController.ts` and `EndingPresentationController.ts`, async Main Menu audio exit guard, and `AudioManager` gameplay-pause restoration on return to Main Menu.
- **Regression Test:** `tests/GameLoop.test.ts` (`4/4`), `tests/Phase23PerformanceOptimization.test.ts` (`7/7`), `tests/Phase27CinematicCredits.test.ts` (`4/4`), `tests/Phase29PresentationClockAndCredits.test.ts` (`5/5`); full `60`-file (`175`-test) suite passing.
- **Verification Status:** **VERIFIED (AUTOMATED)**; live browser verification remains gated by `QA-BLOCK-01` (**BLOCKED** locally).

### `BUG-009` — ULTRA Particle Density Target Fragmentation Crash (P1 — FIXED)
- **Reproduction Steps:** Select `ULTRA` graphics preset (`particleDensity: 1.25`) and destroy any combat target or enemy (`CombatEffectsManager.spawnTargetFragmentation()`).
- **Expected Behaviour:** Bounded pooled debris shards burst cleanly without runtime exceptions.
- **Actual Behaviour:** `Math.round(8 * 1.25) = 10` indexed past the 8-element `dirs` array (`dirs[8]`/`dirs[9]` undefined), throwing `TypeError`. Additionally, `spawnImpact()` initialized burst scale at `baseScale` instead of `baseScale * 0.75` and omitted `reducedFlash` spawn scaling.
- **Root Cause:** Fixed 8-entry direction tuple without bounds clamping against `particleDensity > 1.0`.
- **Fix:** Added a 10-element module-level `FRAGMENT_DIRECTIONS` table with `Math.min(FRAGMENT_DIRECTIONS.length, ...)`, aligned initial burst scale to `baseScale * 0.75`, and applied `reducedFlash` (`0.55x`) consistently on spawn in `src/render/CombatEffectsManager.ts`.
- **Regression Test:** `tests/Phase30RenderingAnimationAndVisualFidelity.test.ts`.
- **Verification Status:** **VERIFIED**.

### `BUG-010` — Five-Sector Floor Z-Fighting, Spine Gap, Bounds Mismatch & Roofless Chambers (P1 — FIXED)
- **Reproduction Steps:** Inspect floor seams across all five sectors, walk the PARADOX → AXON corridor at `z = -139.25`, stand inside East Structural Foundry at `z = -54.75`, or look up in Awakening / Guardian chambers.
- **Expected Behaviour:** Seamless non-overlapping walkable floor slabs, continuous spine floor/collider coverage, accurate sector bounds, outward-facing unburied signage/props, and believable architectural ceilings across all five sectors.
- **Actual Behaviour:** Overlapping `Y = 0` floor slabs caused Z-fighting at chamber/wing junctions (`sentinel`, `mason`, `structural-foundry`, `causality-maintenance`, `paradox`, `dimensional-wing`, `core-atrium`); `paradox-chamber-floor` stopped at `z = -139.0` while `axon-chamber-floor` started at `-139.5` (0.50m gap); `StructuralSector.bounds.maxZ = -55.0` dropped to `research-sector`/`null` inside Structural Foundry; multiple signs/props/columns/terminals clipped walls or faced backward; and chambers outside Research Sector lacked overhead ceilings.
- **Root Cause:** Overlapping raw box extents in sector definitions, misaligned prop/sign/column/terminal coordinates, wall UV wrapping on 6m boxes, mismatched ceramic bump map on concrete, and missing ceiling geometry in `SectorEnvironmentBuilder.ts`.
- **Fix:** Butt-joined all walkable floors with zero XZ overlap and added `core-atrium-floor-south-bridge`; extended `paradox-chamber-floor` to `-139.5`; fixed `StructuralSector.bounds.maxZ` (`-53.8`); fixed coplanar walls/ceilings, signage orientation/placement, prop/terminal/column clearances, Awakening light slot 2, per-face UV mapping (`ModularFacilityKit.ts`), dedicated `concreteBump` (`FacilityTextures.ts` / `FacilityMaterials.ts`), tone-mapped signage (`EnvironmentSignageFactory.ts`), and region-culled architectural ceilings + trusses (`SectorEnvironmentBuilder.ts`).
- **Regression Test:** `tests/Phase30RenderingAnimationAndVisualFidelity.test.ts`, `tests/FacilityEnvironment.test.ts`, `tests/Phase23PerformanceOptimization.test.ts`.
- **Verification Status:** **VERIFIED (AUTOMATED)**.

### `BUG-011` — Diagnostic Transparency Sorting, Region Re-entry Outlines, Lighting Snaps & Shadow Churn (P1 — FIXED)
- **Reproduction Steps:** Toggle Diagnostic Mode (`Q`), walk across sector boundaries and return, ADS while changing graphics/accessibility settings, or inspect shadow map updates while walking.
- **Expected Behaviour:** Transparent wireframes/fills/glass never occlude behind-geometry via depth buffer; Diagnostic outlines remain crisp without Z-fighting and restore on region re-entry; sector lighting cross-fades smoothly; ADS FOV persists across settings updates; and `shadowMap.autoUpdate = false` avoids unnecessary per-step shadow renders.
- **Actual Behaviour:** Transparent Diagnostic wireframes/fills/lines and station glass left `depthWrite: true`; `setVisibleRegions()` bypassed `RealityRenderRegistry`, dropping `diagnosticOutline.visible` on region re-entry; `SceneManager` snapped sector lighting in 1 frame and overwrote `aimFovDelta` during settings/reduced-motion updates; and `GameEngine` invalidated shadows on every `movedSq > 0.002` player step.
- **Root Cause:** Missing `depthWrite: false` and `polygonOffset` on Diagnostic materials, uncoordinated visibility writes outside `RealityRenderRegistry`, immediate light setters in `SceneManager`, and overly sensitive `movedSq` shadow invalidation in `GameEngine`.
- **Fix:** Added `depthWrite: false` and `polygonOffset` across `DiagnosticMaterials.ts` and transparent entity/station materials; added `RealityRenderRegistry.setObjectRegionHidden()`; implemented smooth exponential sector lighting cross-fades + `aimFovDelta` preservation + `resetTransientEffects()` in `SceneManager.ts`; removed redundant footstep shadow invalidation in `GameEngine.ts`; and added `visualViewport` resize + portrait viewmodel FOV adaptation + landing-compression interpolation.
- **Regression Test:** `tests/Phase30RenderingAnimationAndVisualFidelity.test.ts`, `tests/Phase20CrouchDualRealityAndVisuals.test.ts`, `tests/Phase23PerformanceOptimization.test.ts`.
- **Verification Status:** **VERIFIED (AUTOMATED)**.

### `BUG-012` — 30 Hz Enemy Jitter, Boss/Ring/Causality Animation Desyncs & GPU Disposal Leaks (P1 — FIXED)
- **Reproduction Steps:** Observe moving enemies at 60+ Hz, spawn new encounters, stagger/defeat Guardians, trigger Causality Outcome B → Outcome A, restore checkpoints mid-anchor/arena translation, or dispose enemies/environments.
- **Expected Behaviour:** Monotonic sub-step interpolation across enemies, projectiles, anchors, and arena structures; cohesive boss hover/stagger rigs with hidden defeated weak points; horizontal `Y`-axis spinning core/console rings; clean Outcome B → A piston retraction; and complete GPU disposal.
- **Actual Behaviour:** `EnemyManager` forwarded 60 Hz `alpha` directly to 30 Hz AI snapshots (causing backward snaps); newly spawned enemies lacked initial `snapVisualPresentation()`; Sentinel/Mason hulls sheared through cores and snapped out of stagger; Mason limbs/crowns ignored Diagnostic Mode; defeated Paradox/Axon retained visible Diagnostic weak points; `GuardianCoreManager` and `AxonFinalSequence` spun horizontal rings around `Z`; checkpoint restores left orphaned anchor/arena moves running; Outcome B → A left `causality-backup-piston` deployed; and per-enemy materials/temporary `BoxGeometry`/`TorusGeometry`/`InstancedMesh`/`shadow.map` leaked on disposal.
- **Root Cause:** Unmapped 60 Hz→30 Hz interpolation cadence, missing `bodyRig` parenting and defeat/reset cleanup, wrong Euler rotation axis on XZ-baked tori, missing move cancellation hooks, and missing `.dispose()` calls.
- **Fix:** Mapped `aiAlpha` monotonically in `EnemyManager.ts`; snapped `EnemyEntity`/`BossEntity` presentation on spawn/start; added projectile and `ArenaReconstructionController` sub-step interpolation + `applyConfiguration()`/`setAnchorState()` move cancellation; retracted `causality-backup-piston` on Outcome B → A and deduplicated `CausalityVisualController` geometry; unified `Sentinel`/`Mason` `bodyRig`s, damped stagger/phase transitions, hid defeated `Paradox`/`Axon` weak points, fixed `Y`-axis ring rotations and immediate `AxonFinalSequence` `COMPLETED` dimming; initialized `DIAGNOSTIC` archive beacons hidden; polished all station/armory visuals; and fixed GPU disposal across factories, builders, and `SceneManager`.
- **Regression Test:** `tests/Phase30RenderingAnimationAndVisualFidelity.test.ts`, `tests/Phase14VisualsAndAnimation.test.ts`, `tests/Phase22DominoCausalityProtocol.test.ts`.
- **Verification Status:** **VERIFIED (AUTOMATED)**.

### `BUG-013` — Active Gameplay Subtitles Remaining Visible Over Pause Menu, Settings & Title Screen (P1 — FIXED)
- **Reproduction Steps:** Trigger active dialogue during gameplay (`PLAYING`), press `Esc` to enter the Pause Menu (`PAUSED`), open `SETTINGS`, or return to the Title Screen (`READY`).
- **Expected Behaviour:** Gameplay subtitles must hide immediately while paused (and clear when returning to the Title Screen), never remain frozen over the Pause Menu, Settings, or Title Screen, and restore the exact active subtitle seamlessly upon resuming gameplay.
- **Actual Behaviour:** `GameEngine.updateUIForState()` did not suppress or clear `SubtitleController` during `PAUSED`, `DEFEATED`, or `READY`, allowing `#subtitle-panel` to stay visibly rendered on top of the Pause Menu, Settings modal, and Title Screen.
- **Root Cause:** `SubtitleController` lacked a non-destructive visibility suppression flag separate from `clear()`, and `GameEngine.updateUIForState()` did not coordinate subtitle visibility with non-gameplay engine states.
- **Fix:** Added `SubtitleController.setSuppressed(suppressed)` / `isSuppressed()` in `src/narrative/presentation/SubtitleController.ts` (hiding `#subtitle-panel` without discarding active dialogue state and preventing suppressed settings/events from flashing subtitles), and wired state-driven suppression/clearing in `GameEngine.updateUIForState()` (`READY` clears + suppresses; `PAUSED`/`DEFEATED`/`BOOT`/`ERROR` suppress; `PLAYING`/`COMPLETED` unsuppress).
- **Regression Test:** `tests/Phase31BUIModernizationAndLoading.test.ts`.
- **Verification Status:** **VERIFIED (AUTOMATED)**.

### `BUG-014` — `Reduced Screen Flash` Accessibility Setting Stuck Idle FX Overlays at 28% Opacity (P1 — FIXED)
- **Reproduction Steps:** Enable `SETTINGS → ACCESSIBILITY → Reduced Screen Flash & Glare` and enter gameplay (`PLAYING`).
- **Expected Behaviour:** Full-screen reality-scan, damage, and dash FX overlays remain completely invisible (`opacity: 0`) at rest and only cap peak opacity at `0.28` while actively triggered.
- **Actual Behaviour:** `body.a11y-reduced-flash .reality-scan-fx, .damage-fx, .dash-fx` unconditionally applied `opacity: 0.28 !important` on base idle classes, leaving a permanent red/cyan vignette across the viewport.
- **Root Cause:** Missing active-state class scoping (`.is-sweeping`, `.is-rejected`, `.is-hit`, `.is-active`) on the `opacity: 0.28 !important` rule in `src/styles/main.css`.
- **Fix:** Scoped `opacity: 0.28 !important` strictly to active FX states while keeping `animation: none !important` on the base classes.
- **Regression Test:** `tests/Phase32FinalAcceptanceHardening.test.ts`.
- **Verification Status:** **VERIFIED (AUTOMATED)**.

### `BUG-015` — `RenderSystem` Multi-Pass Telemetry Overwrote World Scene Draw Calls & Triangles (P2 — FIXED)
- **Reproduction Steps:** Enable `F3` / `Performance Telemetry Overlay` during active gameplay (`PLAYING`) with the viewmodel visible.
- **Expected Behaviour:** `DC` and `TRI` readouts report combined world scene + viewmodel pass counts.
- **Actual Behaviour:** `renderer.info.autoReset` remained `true`, so the second `renderer.render(viewmodelScene, viewmodelCamera)` call cleared the world scene counters and reported only the viewmodel pass.
- **Root Cause:** Two sequential `renderer.render()` calls in `RenderSystem.render()` without manual `renderer.info.reset()`.
- **Fix:** Set `this.renderer.info.autoReset = false` in `RenderSystem` constructor and call `this.renderer.info.reset()` once at the start of `RenderSystem.render()`.
- **Regression Test:** `tests/Phase32FinalAcceptanceHardening.test.ts`.
- **Verification Status:** **VERIFIED (AUTOMATED)**.

### `BUG-016` — Redundant 60 Hz Visual Updates & Opaque Cinematic Credits 3D Facility Rendering (P2 — FIXED)
- **Reproduction Steps:** Open Title Screen (`READY`), Pause Menu (`PAUSED`), or launch Cinematic Credits (`#000000` opaque overlay).
- **Expected Behaviour:** Zero 3D WebGL scene rendering behind opaque Cinematic Credits or hidden browser tabs; zero redundant 60 Hz gameplay visual manager updates while on the Title Screen or static Pause Menu.
- **Actual Behaviour:** `GameEngine.handleRender()` executed all 8 gameplay visual managers at 60 Hz across every non-playing state and rendered the entire 435-mesh AETHERION facility behind the solid-black Cinematic Credits overlay.
- **Root Cause:** Unconditional `updateVisuals(0, ...)` block and missing opaque-credits / hidden-tab render skip guard in `GameEngine.handleRender()`.
- **Fix:** Added `pausedVisualsSynced` dirty-gated single-sync logic, skipped `renderSystem.render()` when `document.hidden` or opaque Cinematic Credits are active, and froze static architectural matrices in `TitleBackdropScene`.
- **Regression Test:** `tests/Phase32FinalAcceptanceHardening.test.ts`.
- **Verification Status:** **VERIFIED (AUTOMATED)**.

### `BUG-017` — Responsive Viewport Overlaps (`1366×768`, `390×844`, `844×390`), Muted Ink Contrast, Left-Axis Title Indent & Touch Button Specificity (P2 — FIXED)
- **Reproduction Steps:** Inspect Loading Screen, Title Screen, Pause Menu, Settings/Journal/Touch Editor, and Gameplay HUD across `1366×768`, `390×844`, and `844×390` viewports, plus custom touch layouts and in-game `Reduced Motion`.
- **Expected Behaviour:** Left-aligned headings align cleanly on the left rail; muted ink meets WCAG 2.1 AA (`>= 4.5:1`); `.hud-boss`, `.hud-tutorial`, `.hud-bottom-left`, and `#axon-dev-perf-overlay` never collide or overflow horizontally; `844×390` modals fit and scroll cleanly; custom touch buttons preserve press scale and contextual/cooldown opacity.
- **Actual Behaviour:** `.loading-wordmark` and `.pause-title` had positive `text-indent`; `--axon-ink-muted` (`#6c7785`) scored `4.05:1`/`3.66:1`; `1366×768` missed the `max-height: 760px` breakpoint; `.title-scrim` scrolled away on vertical overflow; `.hud-boss` collided with corner HUD at `844×390`; `.pause-rail` stayed `410px` wide for a 2-column landscape grid; `.touch-editor-shell` lacked `overflow-y: auto`; inline `style.transform`/`style.opacity` overrode custom touch button feedback; and `body.a11y-reduced-motion` was missing in `title-screen.css` / `menus-and-modals.css`.
- **Root Cause:** Uncoordinated breakpoint thresholds, positive centered-style `text-indent` on left-aligned titles, low-luminance muted ink token, and inline style specificity on custom touch controls.
- **Fix:** Applied targeted CSS/token/overlay fixes across `design-tokens.css`, `loading-screen.css`, `title-screen.css`, `menus-and-modals.css`, `main.css`, and `PerformanceMonitor.ts`, plus Safari `webkitFullscreen*` fallback, journal scroll reset, dynamic prompt formatting (`[R]` / `[E]`), and `pointerlockerror` Pause Menu feedback.
- **Regression Test:** `tests/Phase32FinalAcceptanceHardening.test.ts`.
- **Verification Status:** **VERIFIED (AUTOMATED)**.

### `QA-BLOCK-01` — Live Graphical Browser Verification Pending (External Environment Blocker)
- **Reproduction Steps:** Invoke `browser` subagent (`chrome_devtools` MCP `list_pages`) against production (`https://axon-the-last-iteration-one.vercel.app/`) / local production preview (`http://localhost:4173/`).
- **Expected Behaviour:** Attach to live Chrome tab for WebGL, Pointer Lock, walkthrough, visual screenshots, cinematic credits, and audio QA.
- **Actual Behaviour:** Browser automation failed with `ENOENT: /Users/nafisdevtale/Library/Application Support/Google/Chrome/DevToolsActivePort` (during Phases 29, 30, 31, 31B, and Phase 32 visual acceptance verification).
- **Root Cause:** Remote debugging (`chrome://inspect/#remote-debugging`) is not enabled on the local user's Chrome instance.
- **Resolution Path:** User manual desktop/mobile playtest per `docs/FINAL_ACCEPTANCE_REPORT.md` & `docs/MANUAL_PLAYTEST_GUIDE.md` OR user enables `chrome://inspect/#remote-debugging` prior to promoting to `v1.0.0`.
- **Verification Status:** **OPEN (EXPLICIT RELEASE BLOCKER FOR v1.0.0)**.

---

## Remaining Known Limitations (Phase 30 Audit)
- **Non-collidable Decorative Props & Interactive Kiosks:** Decorative props (`EnvironmentPropFactory`) and station kiosks (`RecoveryStationVisuals`, `UnrenderPowerStationVisuals`, `AmmoSupplyVisuals`, `PhysicalSystemsVisuals`) remain intentionally non-collidable in Rapier to guarantee zero corridor/doorway snags or progression regressions across all 5 sectors.
- **Measured Frame-Rate Profiling & Visual Screenshots:** Live GPU frame-time profiling (`F3`) and live browser WebGL screenshot inspection across all five sectors remain blocked locally by `QA-BLOCK-01` (`DevToolsActivePort` unavailable); automated structural/geometry/interpolation/culling verification covers code invariants only and makes no measured FPS claims.
