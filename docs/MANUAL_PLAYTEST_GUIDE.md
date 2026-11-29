# Manual Desktop Playtest Guide — AXON: THE LAST ITERATION

Because automated headless CLI verification cannot visually evaluate WebGL rendering quality, subjective audio balance, or live Pointer Lock feel, run the checklist below in a desktop Chromium/Firefox/Safari browser before public release.

## 1. Local Launch
```bash
npm run dev
# Open http://localhost:5173 in a desktop browser (keyboard + mouse required)
```

## 2. Phase 13 — UI, Settings & Accessibility Checklist
- [ ] **Loading Screen**: Verify progress stages advance smoothly from `15%` to `100%` before revealing the Title Screen.
- [ ] **Title Screen**: Confirm procedural SVG AETHERION Core renders cleanly, `CONTINUE (SESSION ONLY)` is hidden before starting a session, no fake `EXIT GAME` button exists, and the desktop-browser notice is readable.
- [ ] **Settings Tabs**: Open `SETTINGS` and verify `AUDIO`, `GRAPHICS`, `CONTROLS`, and `ACCESSIBILITY` tabs switch cleanly and `Escape` closes the modal.
- [ ] **Live Graphics**: Switch presets (`LOW` → `MEDIUM` → `HIGH` → `ULTRA`), toggle Dynamic Shadows, and adjust FOV (`65°`–`95°`) while observing live scene changes.
- [ ] **Accessibility**: Toggle High Contrast, Reduced Motion, Reduced Screen Flash, Subtitle Size (`STANDARD`/`LARGE`), Subtitle Opacity, and Invert Y-Axis; reload the browser tab and confirm all settings persist.
- [ ] **Research Journal**: Pause mid-run (`ESC`), open `RESEARCH JOURNAL`, and verify `ARCHIVES` plays voice logs cleanly, `RECORDS` shows only heard lines (zero spoilers), `CORES` tracks acquired cores, and `CHAPTER` shows only the active chapter.
- [ ] **Session-Only Continue**: Return to Title from Pause (`RETURN TO TITLE`), confirm `CONTINUE (SESSION ONLY)` appears and resumes cleanly; refresh the browser tab and verify `CONTINUE` is hidden again.

## 3. Phase 14 — Visual Quality, Animation & Effects Checklist
- [ ] **PBR Materials & Lighting**: Inspect floor/wall composite panel seams and brushed alloy roughness across Awakening, Sector 01, Foundry, Dimensional Wing, and Central Core.
- [ ] **Dual Reality (`Q`)**: Verify clean instant distinction between Rendered PBR and Diagnostic cyan/amber/violet overlays.
- [ ] **Kinetic Landmarks**: Confirm rotating sector halos/rotors animate smoothly and slow under Reduced Motion.
- [ ] **RENDERER Viewmodel**: Test idle sway, sprint bob, Phase Dash roll, Reality Switch tilt, and Energy Pulse recoil/flash.
- [ ] **Enemies & Guardians**: Observe `FRAGMENT`, `WARDEN`, and `GLITCH_STALKER` telegraph/attack/recovery postures, and verify `AXON`'s 4-phase visual transformation culminating in the Phase 4 Convergence Halo.

## 4. Phase 15 — Full Campaign & Difficulty Checklist
- [ ] **Difficulty Selector**: Test `STORY`, `STANDARD`, and `HARD` from the Title Screen and verify `#hud-difficulty-badge` updates and damage scaling matches `docs/GAMEPLAY_BALANCING.md`.
- [ ] **Full Campaign Loop**: Play Prologue → Chapter 01 (`SENTINEL`) → Chapter 02 (`MASON`) → Chapter 03 (`PARADOX`) → Chapter 04 (`AXON`) → Tri-Core Sync → Core Overload → Ending Beats → Credits → Restart Simulation.
- [ ] **Defeat & Checkpoint Recovery**: Intentionally fall during a Guardian encounter to verify contextual `#defeat-hint`, Guardian checkpoint restoration, and `RETURN TO TITLE`.
