# Player Guide — AXON: THE LAST ITERATION

> *Every escape has happened before.*

Welcome to **AETHERION**. This spoiler-free guide explains everything you need to navigate the facility, master **RENDERER**, and customize your experience.

---

## 1. Starting the Game
1. Launch the game in a supported desktop browser (keyboard + mouse required).
2. Wait for the five initialization stages to finish (`SIMULATION READY`).
3. Choose your preferred **Difficulty Mode** (`STORY`, `STANDARD`, or `HARD`) and click **NEW GAME**.
4. Clicking **NEW GAME** locks the mouse pointer for first-person look and unlocks Web Audio playback. Press **Esc** at any time to release the pointer and open the Pause Menu.

---

## 2. Movement & Navigation
- **Move:** `W A S D`
- **Look:** `Mouse` (adjust sensitivity or toggle **Invert Y-Axis** under `SETTINGS → CONTROLS`)
- **Sprint:** Hold `Shift` while moving
- **Phase Dash:** Press `Space` to dash horizontally along your movement direction (or forward if standing still). Phase Dash crosses short hazard zones and briefly grants immunity against incoming energy surges.
- **No Jump By Design:** NK-07 cannot jump. Cross elevation changes and chasms using facility ramps, materialized bridges, sliding monoliths, and Phase Dash.

---

## 3. Dual Reality (`Q`) & Geometry Anchors (`E`)
- Press **`Q`** to switch instantaneously between:
  - **Rendered Mode:** The physical appearance of AETHERION.
  - **Diagnostic Mode:** Wireframe structural analysis revealing concealed pathways, Geometry Anchors, enemy weak points, and dimensional alignment.
- If switching reality would place you inside a solid obstruction, the shift is safely rejected with a brief amber warning.
- Aim at an amber **Geometry Anchor** in Diagnostic Mode and press **`E`** when the on-screen prompt appears to materialize bridges, move structural blocks, unlock pathways, or deactivate protective shields.

---

## 4. RENDERER & Combat Basics (`Left Click`)
- **Energy Pulse (`LMB`):** Fires a focused energy discharge along your reticle.
- **Weak Points:** Switch to Diagnostic Mode (`Q`) to highlight glowing weak points for `2.0x` critical damage.
- **Shielded Targets:** When you see `SHIELD ACTIVE`, locate and activate the linked Geometry Anchor in Diagnostic Mode (`E`) to disable the shield before firing.
- **Reality-Aligned Threats:** If a target reports `REALITY MISMATCH`, press `Q` to match its active reality phase.

---

## 5. Checkpoints, Research Archives & Journal
- **Checkpoints:** Campaign milestones and Guardian chambers automatically save runtime checkpoints. If consciousness integrity reaches `0 HP`, click **RESTART FROM CHECKPOINT** (or choose `PAUSE → RESTART FROM CHECKPOINT`) to resume safely without restarting the campaign.
- **Session-Only Continuation:** Returning to the Title Screen keeps your active run resumable via **CONTINUE (SESSION ONLY)** until you start a New Game or refresh/close the browser tab.
- **Research Archives:** Approach glowing archive terminals and press **`E`** to read and hear Dr. Mira Sen's logs. Revisit discovered entries anytime under `PAUSE → RESEARCH JOURNAL → ARCHIVES` (with `PLAY LOG` / `STOP` audio controls). Unread story events remain spoiler-protected.

---

## 6. Difficulty Modes
- **STORY:** Narrative focus (`60%` incoming damage, `125%` Energy Pulse output, `125%` enemy telegraph readability, `120%` boss recovery windows).
- **STANDARD (Default):** Canonical tactical balance (`100%` across all parameters).
- **HARD:** Escalated security (`135%` incoming damage, `90%` Energy Pulse output, tighter enemy telegraphs and Guardian recovery windows).
- Switching difficulty during an active Guardian fight automatically defers until the next checkpoint, Guardian defeat, or restart so the active battle stays consistent.

---

## 7. Graphics, Audio & Accessibility Settings
Open **SETTINGS** from the Title Screen or Pause Menu:
- **AUDIO:** Independent sliders for Master, SFX, Ambience, Interface, Voice & Dialogue, and Adaptive Music, plus Mute All and Reset Audio. The game remains fully playable with audio muted via subtitles and visual cues.
- **GRAPHICS:** Choose `LOW`, `MEDIUM`, `HIGH`, or `ULTRA` presets, or customize Render Resolution Scale (`50%`–`125%`), Dynamic Shadows, Shadow Map Resolution (`512`/`1024`/`2048`), Particle Density, VFX Quality, and Field of View (`65°`–`95°`).
- **CONTROLS:** Mouse Sensitivity (`0.20x`–`2.50x`) and Invert Vertical Look (Y-Axis).
- **ACCESSIBILITY:** Subtitles Enabled, Subtitle Size (`STANDARD`/`LARGE`), Subtitle Backdrop Opacity (`45%`–`100%`), High-Contrast UI, Reduced Motion, Reduced Camera Shake, and Reduced Screen Flash.

---

## 8. Troubleshooting
- **WebGL Error on Startup:** Ensure hardware acceleration is enabled in your desktop browser settings and try Google Chrome or Safari on macOS.
- **No Sound on First Load:** Click **NEW GAME** or any menu button to satisfy browser autoplay gesture rules, and check `SETTINGS → AUDIO` (`Mute All` unchecked).
- **Low Frame Rate:** Lower `SETTINGS → GRAPHICS` preset to `LOW` (disables dynamic shadows and reduces render scale to `75%`).
- **Opening From Extracted ZIP:** Always serve the extracted files via a local HTTP server (e.g., `npx serve .`), not by double-clicking `index.html` (`file://`), because browsers block ES modules and WASM over `file://`.
