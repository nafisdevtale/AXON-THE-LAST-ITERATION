# Release Notes — AXON: THE LAST ITERATION `v1.0.0-rc.4`

> *Every escape has happened before.*

- **Version:** `v1.0.0-rc.4` (Release Candidate 4 — Phase 32 Final Visual Acceptance & Release Hardening; Pending Final Manual Browser Visual Sign-Off)
- **Date:** `2026-12-04`

---

## What's New in `v1.0.0-rc.4`
- **Final Visual Acceptance & Release Hardening (`Phase 32`):** Fixed `Reduced Screen Flash` idle-overlay opacity leak, WCAG 2.1 AA muted-ink contrast, loading/pause title alignment, `1366×768` and `844×390` modal/HUD overlaps, custom touch-button press/contextual styling, accurate multi-pass `RenderSystem` draw-call telemetry, opaque-credits WebGL render skipping, Safari `webkitFullscreen*` fallback, pointer-lock cooldown feedback, and Node 24 GitHub Actions workflow upgrades (`actions/checkout@v6`, `actions/setup-node@v6`).
- **Industrial UI/UX Modernization & New Cinematic Loading Screen (`Phases 31–31B`):** Replaced legacy centered cards with a unified graphite/steel/amber design token system (`src/styles/design-tokens.css`), lightweight live 3D Containment Atrium title backdrop (`TitleBackdropScene`), full-screen 5-stage architectural boot sequence (`loading-screen.css`), left-rail Pause Menu with gameplay subtitle suppression, two-column Settings & Research Journal workspaces, and structured How to Play with live configured keycaps.
- **Rendering, Animation, Progression & Credits Hardening (`Phases 28–30`):** Added idempotent gate state diffing and disabled-barrier overlap safety (Phase 28), separated bounded wall-clock `presentationDelta` for smooth Cinematic Credits and ending playback (Phase 29), and overhauled 3D environment fidelity, ceilings/trusses, transparent depth sorting, smooth sector lighting cross-fades, monotonic 60 Hz → 30 Hz AI/projectile/machinery interpolation, and GPU disposal (Phase 30).
- **Dynamic Navigation, Control Customization & Cinematic Credits (`Phases 25–27`):** Added `ObjectiveNavigationController` with sector wayfinding signage, full desktop key/mouse rebinding with conflict resolution, visual mobile Touch Layout Editor (`Landscape` & `Portrait`), compact bottom-centered subtitles, and Hollywood-inspired ~72s Cinematic End Credits with `Reduced Motion` pagination.
- **Cross-Platform Desktop & Touchscreen Support (`Phase 24`):** Unified `InputManager` + `InputModeManager` + `TouchInputController` + `MobileControlsOverlay` enabling full campaign play on phones, tablets, hybrid laptops, and desktop browsers (`AUTO / DESKTOP / TOUCH` preference, floating/fixed joystick, right-side touch camera look, contextual `ACT`, expandable `MORE` tray, safe-area insets, and responsive `100dvh` layout).
- **Minimalist HUD & Centralized Notifications:** Default `MINIMAL` HUD mode keeps >90% of the screen clear (`DETAILED` and `IMMERSIVE` modes selectable in Settings), `NotificationController` eliminates overlapping/spammy status banners, `PromptFormatter` adapts prompts and tutorials to the active input mode, and full Causality Protocol history is inspectable in the Research Journal.
- **Primary Rendered Reality & Exclusive `UNRENDER` Ability (`[Q]`):** Supersedes unlimited reality switching. Rendered Mode is now the primary simulation environment (Control Terminals, Ammo Supply Stations, Reality Energy Terminals, clear cover, `+15%` kinetic stability), while pressing **`[Q]`** activates **`UNRENDER`** using finite suit energy (`100` max; `3.5 / 5.0 / 6.25 per sec` across `STORY / STANDARD / HARD`; `0` passive regen) to access Diagnostic Mode. Press `[Q]` early to preserve remaining energy cleanly.
- **Anti-Embed Safety (`SAFE_RETURN_PENDING`) & Permanent World Changes:** Running out of energy while sheltered inside `RENDERED_ONLY` cover never embeds the player in solid walls — the suit safely holds Diagnostic visuals until NK-07 steps into clear space while blocking new Diagnostic Anchor exploits. Stabilized bridges, unlocked doors, and disabled shields stay permanent after returning to Rendered Mode.
- **Seven `REALITY ENERGY TERMINAL` Stations (`[E]`):** Recharges UNRENDER atomically (`2.0 s` channel -> `100%`) across all five sectors outside active Guardian encounters (walking away, pausing, dashing, or shifting cancels without partial credit).
- **Zero-Softlock Guardian Safeguards:** Active Guardian phase transitions restore bounded UNRENDER surges, and a `10.0 s` survival Boss Emergency Suit Capacitor restores `+45` energy if run completely dry mid-boss (`>= 75` energy guaranteed on campaign checkpoints, `100` on boss retry/restart).
- **Audio & HUD Upgrades:** Adds **7 UNRENDER procedural SFX** (`160` total; preserving all `83` Kokoro-82M voice MP3s and `40` soundtrack MP3s untouched) plus a dedicated `#hud-unrender-card` meter showing `%`, estimated active seconds, low/critical warnings (`<=25%` / `<=10%`), recharge progress, and `SAFE RETURN` banners.
- **Performance Optimization & Frame-Pacing Pass (`Phase 23`):** Added `AUTO` adaptive quality preset, Retina DPR caps (`1.0x`–`1.75x`), `12 → 3` pooled facility point lights, dirty-invalidated shadows, `active ∪ adjacent` sector visibility culling, sub-step `alpha` interpolation for player/machinery/AI visuals, Rapier query scratch reuse, `F3` developer telemetry overlay, and HUD compositor/DOM optimizations (`docs/PERFORMANCE_OPTIMIZATION_REPORT.md`).

## Verified Quality Gates (`v1.0.0-rc.4` — Phase 32)
- **TypeScript:** `0` errors (`npm run typecheck`)
- **Automated Tests:** `64 / 64` test files, `192 / 192` tests passing (`npm test`, preserving all `189` baseline tests plus `3` Phase 32 regression tests)
- **Dependency Security Audit:** `0` vulnerabilities (`npm audit`)
- **Audio Production Assets (Preserved Unchanged):** `83 / 83` Kokoro-82M voice MP3s `READY` + `40 / 40` original soundtrack MP3s `READY`
- **Production Bundle (`dist/`):** `244` modules built cleanly; `130` dist files (`47.98 MB`), `0` forbidden files
- **Release Package (`release/`):** `axon-the-last-iteration-v1.0.0-rc.4-web.zip` (`43.19 MB`; SHA-256 verified in `release/SHA256SUMS.txt`)

## Release Candidate Caveats
- **Live Browser & Physical Device Verification:** Automated unit, integration, and structural acceptance tests pass (`192/192`), while live Chrome DevTools visual screenshot capture (`DevToolsActivePort` unavailable locally), desktop GPU profiling (`F3`), and physical Android Chrome / iPhone Safari device playtesting remain pending manual execution (see `docs/FINAL_ACCEPTANCE_REPORT.md`, `docs/BROWSER_COMPATIBILITY_MATRIX.md`, and `docs/MANUAL_PLAYTEST_GUIDE.md`).
- **Live Hosting:** Deployed at `https://axon-the-last-iteration-one.vercel.app/`.
- **Serve Over HTTP:** Always run local builds via a static HTTP server (`npx serve .` or `npm run preview`), never via `file://`.
