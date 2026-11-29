# Animation & Visual Effects Architecture — AXON: THE LAST ITERATION

## 1. Procedural Animation Systems
All animations operate strictly on visual `THREE.Object3D` transforms without mutating Rapier physics colliders, hitboxes, or AI timing logic:
- **RENDERER Viewmodel (`RendererDeviceViewmodel`)**: Idle breathing, walk/sprint bob, Phase Dash roll/pull-back, Reality Switch micro-calibration tilt, spring-damped pulse recoil, and `chargeRatio` emissive modulation. Under `reducedMotion`, sway and roll amplitudes scale to `15%`.
- **Enemy State Animations (`EnemyVisualFactory`)**:
  - `IDLE` / `PATROL`: Smooth vertical hover/stride oscillation and baseline ring rotation.
  - `DETECT`: Heightened emissive intensity and accelerated stabilizer spin.
  - `CHASE`: Forward tactical pitch lean (`+0.14 rad`) and boosted stride cadence (`1.55x`).
  - `TELEGRAPH`: Backward charge pull (`-0.12 rad`), ring radial expansion (`+22%`), `WARDEN` shoulder armor flare, and `GLITCH_STALKER` high-frequency phase micro-jitter.
  - `ATTACK`: Forward strike lunge (`+0.24 rad`) and peak rotational torque.
  - `RECOVERY`: Slight vertical dip (`-0.10 m`), contracted stabilizer ring (`0.88x`), and slowed rotation for clear counter-attack readability.
  - `STAGGER`: Rapid damped lateral oscillation (`±0.20 rad`).
- **AXON 4-Phase Visual Evolution (`AxonVisualFactory`)**:
  1. **Phase 1 — THE CREATOR**: Closed symmetrical cyan housing (`radius = 1.05`).
  2. **Phase 2 — THE ARCHITECT**: Expanded amber-trimmed wing formation (`radius = 1.52`) + mid gyro-ring activation.
  3. **Phase 3 — THE UNRENDERED**: Fragmented vertical oscillating wings (`radius = 1.72`) + violet inner dimensional ring.
  4. **Phase 4 — THE LAST ITERATION**: Full spread (`radius = 1.85`), 3 orbiting Guardian resonance satellites, and luminous golden-cyan `axon-convergence-halo`.

## 2. Bounded Pooled Visual Effects (`CombatEffectsManager`)
- **Zero per-shot allocations**: Pre-allocates 4 Energy Pulse beams, 8 impact bursts, 14 fragmentation shards, and 6 shockwave/anchor rings (32 bounded pool meshes total).
- **Outcome color coding**: Normal hit (`#5AEAFF`), weak-point critical (`#FFE066` + `3.8x` ring), shield blocked (`#FFA726`), reality mismatch (`#A78BFA`), anchor materialization (`#48D7F2` / `#F3B45B` / `#A78BFA`).
- **Graphics & Accessibility Scaling**: `particleDensity` scales active fragmentation shard count; `effectsQuality: 'LOW'` disables secondary rings; `reducedScreenFlash` attenuates peak opacity to `60%`.
