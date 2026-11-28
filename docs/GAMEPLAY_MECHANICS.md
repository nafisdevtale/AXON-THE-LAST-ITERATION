# AXON: THE LAST ITERATION — Gameplay Mechanics Specification

**Document ID:** `MECH-005`  
**Phase:** `00 — Production Foundation`  
**Status:** Design Specification (Pre-Implementation)  

---

## 1. Control Scheme (Desktop Browser — Keyboard & Mouse)

| Input | Action | Status | Notes |
| :--- | :--- | :--- | :--- |
| **Mouse Move** | Camera Look (Yaw / Pitch) | `[CONFIRMED]` | Requires Pointer Lock; pitch clamped to `[-85°, +85°]` `[PROPOSED]` |
| **`W` `A` `S` `D`** | Move Forward / Strafe / Back | `[CONFIRMED]` | Normalized diagonal movement |
| **`Space`** | Jump | `[CONFIRMED]` | Includes coyote time & jump buffer `[PROPOSED]` |
| **`Shift`** | Phase Dash | `[CONFIRMED]` | Directional burst + brief evasion window |
| **`Q`** | Switch Reality Mode | `[CONFIRMED]` | Toggles `RENDERED MODE` ↔ `DIAGNOSTIC MODE` |
| **`Left Mouse (LMB)`** | Fire Energy Pulse Weapon | `[CONFIRMED]` | Primary combat & ranged pulse interaction `[PROPOSED]` |
| **`E`** | Contextual Anchor / Log Interaction | `[PROPOSED]` | Activates nearby anchors, terminals, Mira Sen logs, Guardian Cores |
| **`Esc`** | Pause Menu / Release Pointer Lock | `[CONFIRMED]` | Opens pause, settings, audio sliders |

---

## 2. Player Movement & Kinematics `[PROPOSED]`

*(Exact tuning constants are starting baselines to be playtest-calibrated in Phase 01/02.)*

| Parameter | Baseline Value | Rationale |
| :--- | :--- | :--- |
| **Base Walk Speed** | `7.5 m/s` | Brisk sci-fi pacing without obscuring spatial puzzles |
| **Ground Acceleration / Friction** | Snappy (`< 0.1 s` to full speed / stop) | Prevents slippery browser-FPS platforming |
| **Jump Height / Air Control** | `~1.6 m` peak height; `65%` air steering | Clears standard ledges cleanly; allows mid-air adjustments |
| **Coyote Time / Jump Buffer** | `0.12 s` / `0.12 s` | Forgiving edge jumps across chasms |
| **Phase Dash Velocity / Duration** | `~20 m/s` for `0.18 s` (`~3.6 m` burst) | Fast enough to dodge Fragment/Boss projectiles & bridge gaps |
| **Phase Dash Cooldown** | `1.4 s` | Encourages tactical timing rather than continuous dash-spam |
| **Dash I-Frames** | `0.16 s` during active dash | Rewards reactive dodging through sweeping beams/pulses |
| **Fall Hazard Recovery** | Respawn at last safe ledge / checkpoint (`-15 HP`) | Prevents soft-locks in vertical puzzle rooms |

---

## 3. Dual-Reality Mechanics (`Q` Key) `[CONFIRMED]`

Pressing `Q` switches the player's perception and interaction layer between two co-existing realities:

### 3.1 RENDERED MODE `[CONFIRMED]`
- **World State:** Displays solid, textured, lit architecture of AETHERION as AXON presents it.
- **Physical Rules:**
  - Standard walls, floors, barriers, and security gates are solid and active.
  - Hidden diagnostic-only pathways and geometry anchors are concealed or dormant.
  - Enemy physical armor and structural shields behave at full defensive strength.
- **Tactical Role:** Primary visibility for spatial orientation, lighting cues, and physical cover.

### 3.2 DIAGNOSTIC MODE `[CONFIRMED]`
- **World State:** Strips surface material illusion to expose simulation wireframes, spatial grid bounds, hidden conduits, and structural telemetry.
- **Physical Rules:**
  - Reveals hidden platforms, secret traversal routes, and concealed structural seams.
  - Highlights **Geometry Anchors** and draws dashed/glowing linkage lines to the environmental components they control.
  - Exposes specific enemy weak points (e.g., Warden shield-generator nodes, Fragment core nodes, Sentinel access locks).
  - Reveals **Glitch Stalker** phase footprints or dimensional transition vectors `[PROPOSED]`.
- **Tactical Trade-off `[PROPOSED]`:**
  - Instead of an artificial stamina/battery bar that interrupts puzzle solving (`[UNRESOLVED]` in GDD), Diagnostic Mode shifts visual contrast: long-range atmospheric depth cues flatten into wireframe telemetry, making it harder to judge distant Rendered-only cover/lighting details until switching back, while certain Rendered-only security barriers remain physically impassable or marked in warning red.

### 3.3 Reality Transition Edge Cases `[PROPOSED]`
- **Anti-Embed Safety Rule:** If a player stands inside a space occupied by a `RENDERED_ONLY` solid block while in Diagnostic Mode and presses `Q`, the collision system either pushes the player cleanly to the nearest clear face (if penetration `< 0.5 m`) or holds that specific block ghosted with a pulsing amber warning until the player steps clear.
- **Projectile Persistence:** Energy Pulse bolts fired in one mode retain their flight vector across a mid-flight `Q` toggle; weak-point evaluation occurs at the moment of impact against the current `RealityMode`.

---

## 4. Geometry Anchor & Spatial Puzzle System `[CONFIRMED / PROPOSED]`

### What is a Geometry Anchor?
A **Geometry Anchor** is an embedded structural control node inside AETHERION's architecture. While AXON presents seamless rooms in Rendered Mode, Diagnostic Mode reveals the anchors maintaining them.

### Anchor Activation Rules `[PROPOSED]`
- **Range / Mode Requirement:** Anchors can only be targeted or triggered while in **Diagnostic Mode** (or via direct proximity `[E]` once discovered in Diagnostic Mode).
- **Activation Methods:**
  1. **Direct Interaction (`E`):** Within `3.5 m` with reticle focus — used for narrative terminals, lock nodes, and deliberate multi-step puzzle switches.
  2. **Energy Pulse Trigger (`LMB`):** Shooting a distant exposed Anchor with the Energy Pulse weapon activates or toggles it from afar — critical for timed traversal gaps and mid-combat boss arena manipulation!

### Anchor Behaviors (Configurable Primitives)
| Behavior Type | Environmental Effect | Primary Chapter Usage |
| :--- | :--- | :--- |
| **Toggle Bridge / Platform** | Extends, retracts, or translates a platform between Position A and Position B. | Prologue, Ch. 01, Competition Build |
| **Access Gate / Barrier** | Opens or seals security forcefields and physical blast doors. | Ch. 01 (`SENTINEL`), Competition Build |
| **Structural Rotation / Re-form** | Rotates or elevates modular architectural blocks to build stairs/cover. | Ch. 02 (`MASON`) |
| **Continuity Lock / Timed Decay** | Holds state for `N` seconds before reverting, requiring Phase Dash + `Q` timing. | Ch. 03 (`PARADOX`), Ch. 04 (`AXON`) |
| **Hazard / Shield Link** | Disrupts an enemy Warden's structural shield or drops a Boss defensive barrier. | Ch. 01–04 Combat & Bosses |

---

## 5. Combat System

### 5.1 Energy Pulse Weapon `[CONFIRMED / PROPOSED]`
- **Primary Fire (`LMB`):** Fires a crisp cyan/white energy pulse bolt (`~4.5 shots/sec` semi-auto or steady hold `[PROPOSED]`, no tedious ammo scavenging—uses rapid heat/capacitor recovery only if overheated `[UNRESOLVED]`, or unlimited baseline fire for tight competition pacing `[PROPOSED]`).
- **Dual Purpose:** Deals damage to enemies/bosses AND triggers ranged Geometry Anchors in Diagnostic Mode.
- **Feedback:** Muzzle flash, crisp projectile trail, hit-marker reticle flash (white for normal hit, amber/crimson crit flash for Diagnostic weak-point hit), and metallic/harmonic audio confirmation.

### 5.2 Reality Switching in Combat `[CONFIRMED]`
Combat is designed as a tactical dance rather than passive shooting:
- **Expose & Strike:** Switch to `DIAGNOSTIC MODE` (`Q`) to spot a weak point or anchor link, fire a pulse to shatter a shield or score `2.5x` critical damage, then switch/dash (`Shift`) back to `RENDERED MODE` to use solid cover against incoming fire.
- **Shielded Threats:** Frontal shots against a **Warden** in Rendered Mode ricochet (`0` or minimal chip damage), pushing the player to either flank/dash behind it or switch to Diagnostic Mode to shoot its exposed emitter node.
- **Dimensional Tracking:** **Glitch Stalkers** shift between realities; matching or reading their Diagnostic telegraph lets NK-07 intercept them mid-transition.

### 5.3 Player Health & Recovery `[PROPOSED]`
- **Integrity Pool:** `100` Integrity Points.
- **Recovery Model:** Short out-of-combat shield buffer (`30` Shield regenerating after `4 s` without damage) + `70` Core Integrity restored at Checkpoints or via small enemy-drop stabilization shards `[PROPOSED]`. *(Exact split flagged for Phase 01 playtest tuning.)*

---

## 6. Progression & Guardian Core Rewards `[CONFIRMED / PROPOSED]`

Defeating each Chapter Guardian grants a **Guardian Core**, representing narrative reclamation of AETHERION's subsystems (and optionally subtle combat/traversal upgrades in the Full Campaign `[PROPOSED]`):
1. **Access Core (`SENTINEL`):** Grants authorization to bypass sector lockouts toward Form Architecture. *(Optional proposed passive: faster Anchor pulse lock-on.)*
2. **Form Core (`MASON`):** Grants structural override authority. *(Optional proposed upgrade: extended Phase Dash or dual-anchor resonance.)*
3. **Continuity Core (`PARADOX`):** Stabilizes dimensional synchronization. *(Optional proposed upgrade: reality-echo pulse piercing.)*
4. **Core Confrontation (`AXON`):** All three authorities converge inside Chapter 04's arena.

---

## 7. Unresolved Mechanics Decisions

1. **`[UNRESOLVED]` Weapon Capacitor / Reload vs. Unlimited Fire:** Whether the Energy Pulse weapon has unlimited fire rate-limited only by cadence (`~0.22 s`), or a quick overheat/recharge mechanic to pace boss DPS.
2. **`[UNRESOLVED]` Guardian Core Mechanical Upgrades vs. Pure Key Progression:** Whether Guardian Cores unlock new active/passive player abilities in Chapters 02–04 or function strictly as narrative/sector authorization keys.
3. **`[UNRESOLVED]` Difficulty Tuning / Accessibility Assists:** Whether to offer an Assist toggle (e.g., slower enemy projectile speed or extended Diagnostic highlight contrast) in Settings.
