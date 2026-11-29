# Developer Guide — AXON: THE LAST ITERATION

**Version:** `v1.0.0-rc.1`  
**Stack:** TypeScript `7.0.2` (`strict`, `exactOptionalPropertyTypes: true`), Three.js `0.187.0`, Rapier 3D (`@dimforge/rapier3d-compat` `0.21.0`), Vite `8.4.0` (Rolldown), Vitest `5.1.2`, Web Audio API.

---

## 1. Repository Layout
```text
src/
├── main.ts                  # DOM query wiring & GameEngine bootstrap
├── core/                    # GameEngine, GameLoop (60 Hz fixed), GameStateMachine, TimeManager, TypedEventBus
├── physics/                 # PhysicsWorld (lazy-loaded Rapier 3D WASM, collision groups, KinematicCharacterController)
├── player/                  # InputManager (Pointer Lock), PlayerController (WASD/Sprint/Dash/Invert-Y)
├── abilities/               # AbilityController, PhaseDashAbility
├── reality/                 # RealityManager (atomic Q switch + embed check), RealityRenderRegistry
├── anchors/                 # GeometryAnchorManager, AnchorInteractionSystem, AnchorActionExecutor
├── puzzles/                 # PuzzleManager, CalibrationSequence01
├── combat/                  # CombatSystem (difficulty scaling), DamageSystem, EnergyPulseAbility, Health/Shield
├── enemies/                 # EnemyManager, EnemyEntity (telegraph scaling), FSM, A* Navigation, 3 behaviours, VisualFactory
├── encounters/              # EncounterManager, EncounterDefinitions
├── bosses/                  # BossManager, BossEntity, BossAbilityController (recovery scaling), ArenaReconstruction,
│                            # GuardianCoreManager, SENTINEL, MASON, PARADOX, AXON (4 phases + Core Sync + Overload)
├── world/                   # WorldLayout, WorldRegionRegistry, WorldValidation (5 interconnected sectors)
├── campaign/                # CampaignManager, Objectives, Tutorials, Gates, Checkpoints, Chapter Puzzles/Encounters
├── narrative/               # NarrativeManager, DialogueManager/Queue/History, Archives, Subtitle/Archive/Ending UI
├── audio/                   # AudioManager (single AudioContext, 6-bus AudioMixer, SpatialAudioManager, 134 SFX,
│                            # Ambience, WebAudioVoiceAdapter, VoiceAssetLoader [24MB LRU], MusicManager [96MB LRU])
├── gameplay/                # DifficultyConfig, DifficultyManager (mid-boss deferral), CampaignTelemetry (local-only)
├── render/                  # RenderSystem (WebGL context-loss & graphics scaling), SceneManager, RendererDeviceViewmodel,
│                            # CombatEffectsManager (32-mesh pool), environment/ (FacilityTextures, Materials, SectorBuilder)
└── ui/                      # UITypes, UserSettingsManager, UIScreenController (stages, modals, focus trap, Journal)
scripts/
├── voice/                   # Offline Kokoro-82M v1.0 generation & strict release validator (Node/Python)
├── music/                   # Offline procedural soundtrack renderer & strict release validator (Node/Python)
└── release/                 # validate-dist.mjs & package-release.mjs
tests/                       # 48 Vitest test suites (118 tests)
```

---

## 2. Core Engine & Async Initialization Lifecycle
1. `GameEngine` initializes synchronously with `RenderSystem` (with WebGL error & context-loss handlers), `SceneManager`, `RendererDeviceViewmodel`, `CombatEffectsManager`, `UserSettingsManager`, `DifficultyManager`, and `UIScreenController`.
2. `GameEngine.init()` progresses cleanly through five honest initialization stages:
   - `core` → `environment` (builds AETHERION Three.js facility) → `physics` (dynamically imports `vendor-rapier` chunk via `ensureRapierLoaded()` and builds Rapier colliders) → `audio` (registers 134 SFX, 83 voice metadata entries, 40 music metadata entries without pre-downloading full libraries) → `campaign` → `ready`.
3. `GameLoop` runs a bounded fixed timestep (`1/60s`, `maxFrameDelta = 0.05s`, `maxSubStepsPerFrame = 4`) paused automatically whenever `stateMachine.state !== 'PLAYING'`.

---

## 3. Build, Chunking & Release Pipeline
- **Vite (`vite.config.ts`):** Uses `base: './'`, `sourcemap: false`, and Rolldown `codeSplitting` into three primary JS chunks:
  - `assets/index-*.js` (`~806 kB` / `~188 kB` gzip)
  - `assets/vendor-three-*.js` (`~548 kB` / `~136 kB` gzip)
  - `assets/vendor-rapier-*.js` (`~4,333 kB` / `~1,669 kB` gzip — async dynamic chunk!)
- **Strict Validators:**
  - `npm run voice:validate:release`: Verifies `83/83` MP3s, SHA256 hashes, script revisions, and Apache-2.0 licenses.
  - `npm run music:validate:release`: Verifies `40/40` MP3s, SHA256 hashes, loop alignment, and original provenance.
  - `npm run release:validate-dist`: Verifies `dist/` integrity, checks for forbidden dev artifacts/workstation paths, validates all 123 audio MP3s in `dist/`, and writes `docs/RELEASE_ASSET_MANIFEST.json`.
  - `npm run release:package`: Packages `dist/` + `THIRD_PARTY_NOTICES.md` + `RELEASE_ASSET_MANIFEST.json` into `release/axon-the-last-iteration-v1.0.0-rc.1-web.zip`, verifies via `unzip -t`, and emits `release/SHA256SUMS.txt`.

---

## 4. Offline Audio Production Workflows
End-users and GitHub Actions CI **never** install Python, PyTorch, Kokoro, or FFmpeg. Offline regeneration tools live under `scripts/voice/` and `scripts/music/` and store gitignored intermediates inside `audio-production/`. See `docs/VOICE_PRODUCTION_WORKFLOW.md` and `docs/MUSIC_PRODUCTION_WORKFLOW.md`.
