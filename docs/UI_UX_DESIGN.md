# UI & UX Design Guide — AXON: THE LAST ITERATION

## 1. Visual Language & Color Palette
| Token | Hex | Purpose |
|---|---|---|
| `--axon-bg-0` | `#070B12` | Deep architectural backdrop |
| `--axon-bg-1` | `#101925` | Primary modal & card surfaces |
| `--axon-bg-2` | `#172433` | Elevated tracks & tab controls |
| `--axon-text-primary` | `#EDF6FF` | Primary typography |
| `--axon-text-secondary` | `#A3B5C7` | Secondary telemetry & descriptions |
| `--axon-cyan` | `#48D7F2` | Diagnostic Mode, primary accents, SENTINEL |
| `--axon-amber` | `#E9AD52` | Warnings, Geometry Anchors, MASON |
| `--axon-violet` | `#A78BFA` | Dimensional anomalies, PARADOX |
| `--axon-gold` | `#F3B45B` | Critical weak points, AXON convergence |
| Clinical Emerald | `#54D4AD` | Vitality Recovery (`[H]`) & Recovery Stations (`[E]`) |

## 2. Screen Flow Architecture (`v1.0.0-rc.2`)
1. **Loading Screen (`#loading-overlay`)**: Displays real engine initialization stages (`STAGE 1/5` through `5/5`, indeterminate sweep bar until `100% READY`) with live retry control on WebGL/init errors.
2. **Title Screen (`#title-screen`)**: Procedural SVG AETHERION Core, tagline (*"Every escape has happened before."*), difficulty selection (`STORY`/`STANDARD`/`HARD`), `NEW GAME`, session-only `CONTINUE (SESSION ONLY)`, `SETTINGS`, `HOW TO PLAY`, `CREDITS`, and desktop-browser notice.
3. **Gameplay HUD (`#hud`)**:
   - **Top-Left**: Sector telemetry, difficulty badge, Consciousness Integrity (`0–100 HP`), Rendered/Diagnostic Mode pill, grounded/airborne status, and progression counters.
   - **Top-Right**: Active chapter, primary objective, optional objective count, archive discovery counter, and latest checkpoint label.
   - **Top-Center**: Status notifications and Boss HUD bar themed per Guardian (`boss-theme-sentinel`, `boss-theme-mason`, `boss-theme-paradox`, `boss-theme-axon`).
   - **Center**: Reticle (circular in Rendered Mode, rotated diamond in Diagnostic Mode, amber highlight on interactables) and `[E]` contextual prompt (priority order: Core Overload → Guardian Core → Geometry Anchor → AETHERION Recovery Station → Research Archive) positioned without overlapping subtitles.
   - **Bottom-Left**: Minimal controls reference (`WASD` Move, `SHIFT` Sprint, `SPACE` Jump, `F` Dash, `H` Heal, `LMB` Pulse, `Q` Reality, `E` Interact, `ESC` Menu).
   - **Bottom-Right**: **Vitality Recovery (`H`) card** (`3 / 3` charges, status `RECOVERY AVAILABLE` / `RECOVERING` / `RECOVERY COOLDOWN` / `NO CHARGES` / `VITALITY FULL`, channel & cooldown progress bar), RENDERER Energy Pulse (`LMB`), and Phase Dash (`F`).
   - **Bottom-Center**: Color-coded speaker subtitles (`#subtitle-panel`) with configurable opacity and size.
   - **Peripheral Screen Feedback**: Restrained `.reality-scan-fx`, `.dash-fx`, and `.damage-fx` cues avoiding harsh full-screen neon washes.
4. **Pause Menu, Research Journal, Defeat & Ending Screens**: Preserved with keyboard focus trapping, focus restoration, updated `[SPACE]`/`[F]`/`[H]` defeat tips, and clean voice cleanup on modal close.
