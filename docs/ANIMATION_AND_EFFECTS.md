# Animation & Visual Effects Architecture — AXON: THE LAST ITERATION

## 1. Procedural Animation Systems (`v1.0.0-rc.2`)
All animations operate strictly on visual `THREE.Object3D` transforms using damped exponential interpolation (`1 - exp(-k * dt)`) and freeze cleanly when `dt === 0` (paused) without mutating Rapier colliders, hitboxes, or AI timers:

- **RENDERER Viewmodel (`RendererDeviceViewmodel`)**:
  - Grounded white-ceramic, dark-grip, brushed-steel, and mechanical-brass silhouette with restrained emitter optics.
  - Smooth damped springs across **idle breathing**, **walk/sprint gait** (halted smoothly while airborne), **jump takeoff impulse** (`ASCENDING`), **airborne poise** (`AIRBORNE`), **weighted landing compression** (`LANDING`), **Vitality Recovery stabilization tuck + clinical emerald indicator** (`isHealing`), **Phase Dash tuck**, **Reality Shift calibration tilt**, and **Energy Pulse recoil + compact muzzle flash**.
  - Under `reducedMotion`, motion scales to `18%`; camera landing dip (`0.065 m`) disables completely under `reducedMotion` or `reducedCameraShake`.
- **Enemy State Animations (`EnemyVisualFactory`)**:
  - Grounded ceramic (`FRAGMENT`), gunmetal armor (`WARDEN`), and titanium stealth (`GLITCH_STALKER`) materials with measured mechanical articulation (constant uniform fast spinning and high-frequency glitch jitter removed).
  - `IDLE` / `PATROL`: Calm weighted poise (`±0.022 m` heavy stride on `WARDEN`, slow `0.42 rad/s` stabilizer balance).
  - `TELEGRAPH`: Damped backward brace tilt, armored shoulder hydraulic flare on `WARDEN`, and deliberate stabilizer contraction.
  - `ATTACK` / `RECOVERY` / `STAGGER`: Damped forward strike lunge, brief weighted recovery dip, and damped stagger roll.
  - `GLITCH_STALKER`: Smooth wing assembly/disassembly radial spread (`0.52 m <-> 0.88 m`) during reality phase transitions instead of erratic jitter.
- **Guardian & AXON Mechanical Articulation**:
  - `SENTINEL` (`SentinelVisualFactory`): White-ceramic octagonal hull with brushed-steel gimbal rings and damped radial shield-plate expansion during windup.
  - `MASON` (`MasonVisualFactory`): Cast industrial steel torso, heavy pneumatic shoulder heaves during windup/execute, hydraulic ochre-steel armor shutters, and slow weighted counterweights.
  - `PARADOX` (`ParadoxVisualFactory`): Machined titanium-slate prism segments smoothly contracting/expanding with dimensional alignment (`RENDERED_ALIGNED`, `DIAGNOSTIC_ALIGNED`, `CONVERGED`) and restrained violet focal core.
  - `AXON` (`AxonVisualFactory`): Monumental satin white-ceramic blades with brushed steel, brass, and titanium rings smoothly reconfiguring across all 4 phases (`THE CREATOR`, `THE ARCHITECT`, `THE UNRENDERED`, `THE LAST ITERATION` with 3 Guardian resonance satellites and `axon-convergence-halo`).

## 2. Bounded Pooled Visual Effects (`CombatEffectsManager`) & Screen Feedback
- **Strict 32-mesh preallocated pool**: 4 slimmer Energy Pulse beams, 8 compact impact bursts, 14 metallic/ceramic debris shards, and 6 localized shockwave rings (`maxScale` capped to crisp `0.9–2.1` radii instead of giant `4.2x` neon rings).
- **Outcome color coding**: Restrained pale cyan-white hit (`#A8E6F7`), warm gold weak-point crit (`#F5D678`), safety-amber shield block (`#E5A23E`), soft violet reality mismatch (`#A88EE6`).
- **Toned-down Screen FX (`src/styles/main.css`)**: `.reality-scan-fx`, `.dash-fx`, and `.damage-fx` use subtle peripheral cues rather than heavy full-screen neon washes, scaling down cleanly under `reducedScreenFlash` and `effectsQuality: 'LOW'`.
