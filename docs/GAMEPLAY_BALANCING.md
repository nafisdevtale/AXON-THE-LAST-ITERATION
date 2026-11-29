# Gameplay Balancing Report — AXON: THE LAST ITERATION

## 1. Audited Numeric Baselines (Pre-Phase 15 → Phase 15)
All canonical `STANDARD` baseline numbers were audited and preserved for 100% deterministic regression stability, while Phase 15 introduces bounded difficulty multipliers (`STORY` and `HARD`) applied cleanly through `CombatSystem.setDifficultyScaling()`.

| Parameter | Baseline (Pre-Phase 15) | STORY (`0.60x` in / `1.25x` out) | STANDARD (`1.00x` / `1.00x`) | HARD (`1.35x` in / `0.90x` out) | Justification |
|---|---:|---:|---:|---:|---|
| NK-07 Max Health | `100 HP` | `100 HP` | `100 HP` | `100 HP` | Fixed integrity scale keeps HUD readable across modes |
| Energy Pulse Base Damage | `25 HP` | `31 HP` | `25 HP` | `23 HP` | Accelerates story pacing on STORY; rewards precision on HARD |
| Energy Pulse Diagnostic Weak-Point | `50 HP` (`2.0x`) | `62 HP` | `50 HP` | `46 HP` | Rewards Diagnostic Mode mastery across all difficulties |
| `FRAGMENT` Attack Damage | `10 HP` | `6 HP` | `10 HP` | `14 HP` | Scales skirmish chip pressure proportionally |
| `WARDEN` Heavy Attack Damage | `25 HP` | `15 HP` | `25 HP` | `34 HP` | Preserves 3-to-4-hit survivability on HARD while forgiving on STORY |
| `GLITCH_STALKER` Attack Damage | `15 HP` | `9 HP` | `15 HP` | `20 HP` | Balances reality-switching threat |
| `SENTINEL` HP / Orb / Shockwave | `600` / `15` / `25` | `600` / `9` / `15` | `600` / `15` / `25` | `600` / `20` / `34` | First Guardian teaches anchor shield breaks cleanly |
| `MASON` HP / Orb / Burst | `800` / `18` / `22` | `800` / `11` / `13` | `800` / `18` / `22` | `800` / `24` / `30` | Escalates arena restructuring pressure |
| `PARADOX` HP / Rift | `1000` / `20` | `1000` / `12` | `1000` / `20` | `1000` / `27` | Balances dual-reality echo combat |
| `AXON` HP / Shockwave | `1600` / `22` | `1600` / `13` | `1600` / `22` | `1600` / `30` | 4-phase finale culminates with Tri-Core Sync & Core Overload |

## 2. Preserved Invariants
- No puzzle logic, anchor prerequisites, Guardian Core gates, or boss phase counts (`3 / 3 / 3 / 4`) are ever altered by difficulty.
- Phase Dash immunity frames, no-jump traversal geometry, and checkpoint safety policies remain uniform across all modes.
