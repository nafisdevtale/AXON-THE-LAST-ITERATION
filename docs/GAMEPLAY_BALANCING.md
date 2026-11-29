# Gameplay Balancing Report — AXON: THE LAST ITERATION

## 1. Audited Numeric Baselines (`v1.0.0-rc.2`)
All canonical `STANDARD` combat numbers are preserved for deterministic regression stability, extended in `v1.0.0-rc.2` with calibrated physics jumping (`Space`) and suit-integrated Vitality Recovery (`H`, `3` charges, `1.0 s` channel, `5.0 s` cooldown, passive regeneration disabled) plus five sector AETHERION Recovery Stations (`E`).

| Parameter | Baseline | STORY (`0.60x` in / `1.25x` out) | STANDARD (`1.00x` / `1.00x`) | HARD (`1.35x` in / `0.90x` out) | Justification |
|---|---:|---:|---:|---:|---|
| NK-07 Max Health | `100 HP` | `100 HP` | `100 HP` | `100 HP` | Fixed integrity scale keeps HUD readable across modes |
| Vitality Recovery (`[H]`) per Charge | `35 HP` | `40 HP` | `35 HP` | `30 HP` | Intentional risk-reward healing (`1.0 s` channel, `5.0 s` cooldown, `3` charges) |
| Energy Pulse Base Damage | `25 HP` | `31 HP` | `25 HP` | `23 HP` | Accelerates story pacing on STORY; rewards precision on HARD |
| Energy Pulse Diagnostic Weak-Point | `50 HP` (`2.0x`) | `62 HP` | `50 HP` | `46 HP` | Rewards Diagnostic Mode mastery across all difficulties |
| `FRAGMENT` Attack Damage | `10 HP` | `6 HP` | `10 HP` | `14 HP` | Scales skirmish chip pressure proportionally |
| `WARDEN` Heavy Attack Damage | `25 HP` | `15 HP` | `25 HP` | `34 HP` | Preserves 3-to-4-hit survivability on HARD while forgiving on STORY |
| `GLITCH_STALKER` Attack Damage | `15 HP` | `9 HP` | `15 HP` | `20 HP` | Balances reality-switching threat |
| `SENTINEL` HP / Orb / Shockwave | `600` / `15` / `25` | `600` / `9` / `15` | `600` / `15` / `25` | `600` / `20` / `34` | First Guardian teaches anchor shield breaks cleanly |
| `MASON` HP / Orb / Burst | `800` / `18` / `22` | `800` / `11` / `13` | `800` / `18` / `22` | `800` / `24` / `30` | Escalates arena restructuring pressure |
| `PARADOX` HP / Rift | `1000` / `20` | `1000` / `12` | `1000` / `20` | `1000` / `27` | Balances dual-reality echo combat |
| `AXON` HP / Shockwave | `1600` / `22` | `1600` / `13` | `1600` / `22` | `1600` / `30` | 4-phase finale culminates with Tri-Core Sync & Core Overload |

## 2. Traversal & Healing Guardrails
- **Physics Jumping (`Space`)**: Max jump height `1.1 m` (`v_jump = 6.633 m/s` at `-20 m/s²`), `40%` air control, `7.4 m/s` horizontal air-speed cap, `100 ms` coyote time, `120 ms` jump buffer, single jump only, no fall damage. Mid-jump Phase Dash (`F`) is blocked so Jump + Dash stacking cannot skip mandatory `6.0 m`/`7.0 m` puzzle chasms or `2.8 m–4.0 m` locked barriers.
- **Vitality Recovery (`H`) & Stations (`E`)**: Passive health regeneration remains disabled. Incoming unblocked damage or activating Phase Dash (`F`) interrupts incomplete channels cleanly (`0` HP gained, charge preserved atomically). Recovery Stations lock during active Guardian battles; campaign checkpoints guarantee `>= 2` charges and Guardian checkpoints restore `3/3`.
- **Preserved Invariants**: No puzzle logic, anchor prerequisites, Guardian Core gates, or boss phase counts (`3 / 3 / 3 / 4`) are altered by difficulty or jumping.
