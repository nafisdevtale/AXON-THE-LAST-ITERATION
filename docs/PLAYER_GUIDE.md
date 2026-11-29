# Player Guide — AXON: THE LAST ITERATION

> *Every escape has happened before.*

Welcome to **AETHERION**. This spoiler-free guide explains everything you need to navigate the facility, master **RENDERER**, use **Vitality Recovery**, and customize your experience.

---

## 1. Starting the Game
1. Launch the game in a supported desktop browser (keyboard + mouse required).
2. Wait for the five initialization stages to finish (`SIMULATION READY`).
3. Choose your preferred **Difficulty Mode** (`STORY`, `STANDARD`, or `HARD`) and click **NEW GAME**.
4. Clicking **NEW GAME** locks the mouse pointer for first-person look and unlocks Web Audio playback. Press **Esc** at any time to release the pointer and open the Pause Menu.

---

## 2. Movement, Jumping & Navigation
- **Move:** `W A S D`
- **Look:** `Mouse` (adjust sensitivity or toggle **Invert Y-Axis** under `SETTINGS → CONTROLS`)
- **Sprint:** Hold `Shift` while moving on the ground
- **Jump:** Press **`Space`** for a calibrated physics jump (`~1.1 m` height, single jump only, coyote time & pre-landing jump buffering, no fall damage) to clear low obstacles, navigate stairs/terraces smoothly, and gain clean combat sightlines.
- **Phase Dash:** Press **`F`** to dash horizontally along your movement direction (or forward if standing still). Phase Dash crosses short hazard zones and briefly grants immunity against incoming energy surges. (Mid-jump air-dashing is disabled; mandatory chasms still require Geometry Anchors.)

---

## 3. Dual Reality (`Q`) & Geometry Anchors (`E`)
- Press **`Q`** to switch instantaneously between:
  - **Rendered Mode:** The bright, grounded physical architecture of AETHERION.
  - **Diagnostic Mode:** Dark high-contrast analytical view revealing concealed pathways, Geometry Anchors, enemy weak points, zone overlays, and dimensional alignment.
- If switching reality would place you inside a solid obstruction, the shift is safely rejected with a brief warning.
- Aim at an amber **Geometry Anchor** in Diagnostic Mode and press **`E`** when the on-screen prompt appears to materialize bridges, move structural blocks, unlock pathways, or deactivate protective shields.

---

## 4. RENDERER Combat (`LMB`) & Vitality Recovery (`H`)
- **Energy Pulse (`LMB`):** Fires a focused energy discharge along your reticle.
- **Weak Points:** Switch to Diagnostic Mode (`Q`) to highlight glowing weak points for `2.0x` critical damage.
- **Shielded Targets:** When you see `SHIELD ACTIVE`, locate and activate the linked Geometry Anchor in Diagnostic Mode (`E`) to disable the shield before firing.
- **Reality-Aligned Threats:** If a target reports `REALITY MISMATCH`, press `Q` to match its active reality phase.
- **Vitality Recovery (`H`):** Passive health regeneration is disabled. Press **`H`** while injured to channel a `1.0 s` suit stabilization pulse restoring consciousness integrity (`40 HP` Story / `35 HP` Standard / `30 HP` Hard; `3` max charges; `5.0 s` cooldown). Taking damage or activating Phase Dash (`F`) interrupts an incomplete channel safely without wasting the charge, so take brief cover before channeling.
- **AETHERION Recovery Stations (`E`):** Five medical recovery kiosks are positioned in safe hubs across all five sectors (Awakening exit, Research central lab, Structural foundry vestibule, Dimensional wing vestibule, and Core Atrium). Approach a kiosk outside of active boss fights and press **`E`** to refill Vitality Recovery charges back to `3 / 3`.

---

## 5. Checkpoints, Research Archives & Journal
- **Checkpoints:** Campaign milestones and Guardian chambers automatically save runtime checkpoints. Restoring a campaign checkpoint restores full health and ensures at least `2` Recovery charges; Guardian checkpoints restore full health and `3 / 3` Recovery charges.
- **Session-Only Continuation:** Returning to the Title Screen keeps your active run resumable via **CONTINUE (SESSION ONLY)** until you start a New Game or refresh/close the browser tab.
- **Research Archives:** Approach archive terminals and press **`E`** to read and hear Dr. Mira Sen's logs. Revisit discovered entries anytime under `PAUSE → RESEARCH JOURNAL → ARCHIVES` (`PLAY LOG` / `STOP`). Unread story events remain spoiler-protected.

---

## 6. Difficulty Modes
- **STORY:** Narrative focus (`60%` incoming damage, `125%` Energy Pulse output, `40 HP` Vitality Recovery, `125%` enemy telegraph readability, `120%` boss recovery windows).
- **STANDARD (Default):** Canonical tactical balance (`100%` across combat parameters, `35 HP` Vitality Recovery).
- **HARD:** Escalated security (`135%` incoming damage, `90%` Energy Pulse output, `30 HP` Vitality Recovery, tighter enemy telegraphs and Guardian recovery windows).
- Switching difficulty during an active Guardian fight defers cleanly until the next checkpoint, Guardian defeat, or restart.

---

## 7. Graphics, Audio & Accessibility Settings
Open **SETTINGS** from the Title Screen or Pause Menu:
- **AUDIO:** Independent sliders for Master, SFX, Ambience, Interface, Voice & Dialogue, and Adaptive Music, plus Mute All and Reset Audio.
- **GRAPHICS:** `LOW`, `MEDIUM`, `HIGH`, or `ULTRA` presets, Render Resolution Scale (`50%`–`125%`), Dynamic Shadows, Shadow Map Resolution (`512`/`1024`/`2048`), Particle Density, VFX Quality, and Field of View (`65°`–`95°`).
- **CONTROLS:** Mouse Sensitivity (`0.20x`–`2.50x`) and Invert Vertical Look (Y-Axis), plus full reference table for `WASD`, `Shift`, `Space`, `F`, `H`, `LMB`, `Q`, `E`, `Esc`.
- **ACCESSIBILITY:** Subtitles Enabled, Subtitle Size (`STANDARD`/`LARGE`), Subtitle Backdrop Opacity (`45%`–`100%`), High-Contrast UI, Reduced Motion, Reduced Camera Shake (also disables landing dip), and Reduced Screen Flash.

---

## 8. Troubleshooting
- **WebGL Error on Startup:** Ensure hardware acceleration is enabled in your desktop browser settings and try Google Chrome or Safari on macOS.
- **No Sound on First Load:** Click **NEW GAME** or any menu button to satisfy browser autoplay gesture rules, and check `SETTINGS → AUDIO` (`Mute All` unchecked).
- **Low Frame Rate:** Lower `SETTINGS → GRAPHICS` preset to `LOW` (disables dynamic shadows and reduces render scale to `75%`).
- **Opening From Extracted ZIP:** Always serve the extracted files via a local HTTP server (e.g., `npx serve .`), never via `file://`.
