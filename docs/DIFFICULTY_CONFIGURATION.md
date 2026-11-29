# Difficulty Configuration Reference — AXON: THE LAST ITERATION

## 1. Difficulty Profiles (`src/gameplay/DifficultyConfig.ts`)
| Mode | Incoming Damage | Player Pulse Output | Enemy Telegraph Multiplier | Boss Recovery Multiplier | Storage Key |
|---|---:|---:|---:|---:|---|
| `STORY` | `0.60x` | `1.25x` | `1.25x` | `1.20x` | `axon.difficulty.v1` |
| `STANDARD` (Default) | `1.00x` | `1.00x` | `1.00x` | `1.00x` | `axon.difficulty.v1` |
| `HARD` | `1.35x` | `0.90x` | `0.90x` | `0.88x` | `axon.difficulty.v1` |

## 2. Safe Mid-Encounter Deferral (`src/gameplay/DifficultyManager.ts`)
- Changing difficulty on the Title Screen or outside an active Guardian arena takes effect immediately and updates `#hud-difficulty-badge` and `CombatSystem.setDifficultyScaling()`.
- If a difficulty change is requested during an active boss fight, `DifficultyManager.requestDifficulty(next, true)` stores `pendingDifficulty` without corrupting live boss state and commits it automatically via `commitPendingOnSafeBoundary()` on the next checkpoint restore, boss defeat, or session reset.
- Difficulty selection is persisted separately from session progress and safely falls back to `STANDARD` if `localStorage` contains malformed JSON or unavailable storage.
