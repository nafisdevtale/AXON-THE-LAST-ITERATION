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

## 2. Screen Flow Architecture
1. **Loading Screen (`#loading-overlay`)**: Displays real engine initialization stages (`core` 15% → `physics` 35% → `environment` 60% → `audio` 80% → `campaign` 95% → `ready` 100%) and offers a live retry control if initialization throws.
2. **Title Screen (`#title-screen`)**: Features procedural SVG AETHERION Core geometry, tagline (*"Every escape has happened before."*), difficulty selection, `NEW GAME`, session-only `CONTINUE (SESSION ONLY)` (hidden until a session has started; never claims persistent cross-reload saves), `SETTINGS`, `HOW TO PLAY`, `CREDITS`, and an honest desktop-browser-required notice (no fake `EXIT GAME` button).
3. **Gameplay HUD (`#hud`)**:
   - **Top-Left**: Sector telemetry, difficulty badge, Consciousness Integrity bar, Rendered/Diagnostic Mode pill, grounded state, and progression counters.
   - **Top-Right**: Active chapter, primary objective, optional objective count, archive discovery counter, and latest checkpoint label.
   - **Top-Center**: Status notifications and Boss HUD bar themed dynamically per Guardian (`boss-theme-sentinel`, `boss-theme-mason`, `boss-theme-paradox`, `boss-theme-axon`).
   - **Center**: Reticle (circular in Rendered Mode, rotated diamond in Diagnostic Mode, amber highlight on interactable anchors) and `[E]` contextual prompt positioned below reticle without overlapping subtitles.
   - **Bottom-Right**: RENDERER Energy Pulse readiness and Phase Dash cooldown.
   - **Bottom-Center**: Color-coded speaker subtitles (`#subtitle-panel`) with configurable opacity and size.
4. **Pause Menu (`#pause-screen`)**: `RESUME`, `RESTART FROM CHECKPOINT` (confirmation-guarded), `RESEARCH JOURNAL`, `SETTINGS`, `HOW TO PLAY`, and `RETURN TO TITLE` (confirmation-guarded).
5. **Research Journal (`#journal-modal`)**: Strictly spoiler-protected across four tabs:
   - `ARCHIVES`: Reuses `ArchivePresentationController` for discovered Dr. Mira Sen entries and voice log playback.
   - `RECORDS`: Populated strictly from `DialogueHistory` of lines heard during the current session.
   - `CORES`: Displays acquired vs. sealed status for the three Guardian Cores.
   - `CHAPTER`: Displays only the active chapter and current objective.
6. **Defeat & Ending Screens**: Defeat overlay displays context-sensitive tactical hints tailored to the active Guardian or general combat, checkpoint restart, and return-to-title; Ending overlay transitions cleanly through canonical finale beats and credits.
