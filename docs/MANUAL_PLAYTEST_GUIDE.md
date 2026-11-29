# Manual Desktop Playtest Guide — AXON: THE LAST ITERATION (`v1.0.0-rc.2`)

Because automated headless CLI verification cannot visually evaluate WebGL lighting quality, subjective audio balance, or live Pointer Lock movement feel, run this checklist in a desktop Chromium, Firefox, or Safari browser before tagging `v1.0.0`.

## 1. Local Launch
```bash
npm run dev
# Open http://localhost:5173 in a desktop browser (keyboard + mouse required)
# Or test the exact production bundle:
npm run preview
```

## 2. Part A — Physics Jumping (`Space`) & Revised Controls (`F` Phase Dash)
- [ ] **Grounded Jump (`Space`)**: Press `Space` on flat ground; confirm smooth `~1.1 m` vertical rise, clean takeoff/landing audio, subtle viewmodel/camera landing compression, and zero repeat jumps while holding `Space`.
- [ ] **Single Jump & Ceiling Safety**: Verify pressing `Space` mid-air does NOT double-jump, and jumping inside the East Corridor (`y = 4.5 m`) or beneath doorway lintels contacts ceilings cleanly without sticking or clipping.
- [ ] **Coyote Time & Buffering**: Walk off the Research Lab elevated platform and press `Space` immediately (~80 ms); verify coyote launch works. Press `Space` right before landing; verify buffered takeoff triggers cleanly.
- [ ] **Phase Dash (`F`) & Chasm Safety**: Press `F` on ground to verify Phase Dash triggers smoothly with immunity frames. Confirm you cannot chain Jump + `F` mid-air to cross the unmaterialized Calibration Sequence 01 `6.0 m` chasm or vault locked Guardian gates.

## 3. Part B — Vitality Recovery (`H`) & AETHERION Recovery Stations (`E`)
- [ ] **Recovery Channel (`H`)**: Take enemy damage, press `H`, observe `1.0 s` channel bar + viewmodel stabilization tuck + clinical audio, confirm `+35 HP` (`STANDARD`) atomic heal, `3 → 2` charge decrement, and `5.0 s` cooldown.
- [ ] **Interruption & Restrictions**: Take damage or press `F` (Phase Dash) mid-channel; verify channel interrupts with `0 HP` gained and preserves the unconsumed charge. Confirm `H` is rejected at `100 HP`, during cooldown, while paused, and at `0` charges.
- [ ] **Recovery Stations (`E`)**: Visit the Recovery Stations in Awakening exit, Research lab, Structural foundry vestibule, Dimensional wing vestibule, and Core Atrium; verify clean `[E]` refill to `3 / 3` outside boss fights and confirm lockout during active boss encounters.

## 4. Parts C–F — Bright Realistic Industrial Sci-Fi Visuals & Animations
- [ ] **Lighting & Brightness**: Confirm Rendered Mode across Awakening, Research, Structural Foundry, Dimensional Wing, and Central Core is clearly readable, well-lit, and no longer dark or neon-heavy.
- [ ] **Sector Identities**: Verify distinct material palettes — bright white ceramic in Awakening/Core, light laboratory composite in Research, warm poured concrete & cast steel in Structural Foundry, titanium-slate with restrained violet focus in Dimensional Wing.
- [ ] **Dual Reality Contrast (`Q`)**: Toggle `Q` and verify dramatic shift from bright realistic industrial surfaces to dark analytical Diagnostic Mode with crisp cyan outlines, zone perimeters, and amber anchors.
- [ ] **Clutter Removal**: Confirm zero floating spinning neon rings overhead, zero wall-wide glowing blue neon belts, crisp compact Energy Pulse impacts, and toned-down screen flashes.
- [ ] **Viewmodel, Enemy & Boss Articulation**: Inspect grounded ceramic/steel RENDERER viewmodel, smooth `GLITCH_STALKER` wing spread (no rapid erratic jitter), `WARDEN` heavy shoulder brace, and dignified `SENTINEL` / `MASON` / `PARADOX` / `AXON` mechanical animation.

## 5. UI, Accessibility & Full Campaign Loop
- [ ] **Settings & Accessibility**: Verify `LOW` / `MEDIUM` / `HIGH` / `ULTRA` presets, Reduced Motion & Reduced Camera Shake (disables landing dip), Reduced Screen Flash, High Contrast, Subtitle controls, and Invert Y persist across reloads.
- [ ] **Campaign & Checkpoints**: Play Prologue → Chapters 01–04 (`SENTINEL`, `MASON`, `PARADOX`, `AXON`) → Core Sync → Core Overload → Ending Beats → Credits → Restart Simulation; verify checkpoint recovery restores full HP and `>= 2` (or `3/3` boss) Recovery charges.
