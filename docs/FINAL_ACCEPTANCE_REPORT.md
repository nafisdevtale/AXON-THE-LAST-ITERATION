# Phase 32 — Final Visual Acceptance & Release Hardening Report

- **Project:** AXON: THE LAST ITERATION (`v1.0.0-rc.4`)
- **Main Repository:** `https://github.com/nafisdevtale/AXON-THE-LAST-ITERATION`
- **Production Deployment:** `https://axon-the-last-iteration-one.vercel.app/`
- **Audit Date:** `2026-12-04`
- **Baseline:** Phase 31B (`189` passing tests across `63` test suites)
- **Phase 32 Result:** `192` passing tests across `64` test suites (`0` TypeScript errors, `0` npm audit vulnerabilities, `130` validated distribution files, reproducible Web ZIP archive)
- **Live Browser Screenshot Acceptance Status:** **`BLOCKED`** (`chrome_devtools` MCP `DevToolsActivePort` unavailable locally — see Section 2 and Section 8 Manual Acceptance Checklist)

---

## 1. Confirmed Defects and Fixes

Every defect below was directly verified in source/stylesheet/runtime inspection and covered by automated regression assertions in `tests/Phase32FinalAcceptanceHardening.test.ts`.

| ID | Severity | Area | Confirmed Defect | Fix Applied | Files Modified |
|---|---|---|---|---|---|
| `BUG-014` | **P1** | Accessibility / Visuals | `body.a11y-reduced-flash` unconditionally set `opacity: 0.28 !important` on base `.reality-scan-fx`, `.damage-fx`, and `.dash-fx` classes, leaving a permanent 28% tinted red/cyan vignette over the entire gameplay screen whenever *Reduced Screen Flash & Glare* was enabled. | Kept `animation: none !important` on base FX classes and scoped `opacity: 0.28 !important` strictly to active states (`.is-sweeping`, `.is-rejected`, `.is-hit`, `.is-active`), leaving resting overlays at `opacity: 0`. | `src/styles/main.css` |
| `BUG-015` | **P2** | Performance Telemetry | `RenderSystem.render()` ran two `renderer.render()` calls per gameplay frame (facility world pass + depth-cleared viewmodel pass) while Three.js `renderer.info.autoReset` remained `true`. The second pass wiped `renderer.info.render.calls` and `triangles`, causing the `F3` overlay to report only viewmodel counts. | Set `this.renderer.info.autoReset = false` in `RenderSystem` constructor and invoked `this.renderer.info.reset()` once at the start of `RenderSystem.render()`, accumulating combined world + viewmodel stats accurately. | `src/render/RenderSystem.ts` |
| `BUG-016` | **P2** | Runtime Performance | During non-playing states (`READY`, `PAUSED`, `DEFEATED`, `COMPLETED`) and opaque `#000000` Cinematic Credits, `GameEngine.handleRender()` ran all 8 gameplay visual managers at 60 Hz and rendered the full 435-mesh 3D facility behind the solid-black credits overlay. Additionally, 28 static meshes in `TitleBackdropScene` left `matrixAutoUpdate = true`. | Added `pausedVisualsSynced` single-sync gating for static paused/defeated facility frames; skipped all 8 gameplay visual updates while `TitleBackdropScene` or opaque credits are active; skipped `renderSystem.render()` during hidden tabs and opaque credits phases (`phase !== 'FADE_TO_BLACK'`); froze static matrices in `TitleBackdropScene`. | `src/core/GameEngine.ts`, `src/render/TitleBackdropScene.ts` |
| `BUG-017A` | **P2** | Typography & WCAG Contrast | Left-aligned `.loading-wordmark` (`text-indent: 0.3em`) and `.pause-title` (`text-indent: 0.26em`) were shifted right off their left rail alignment axis. Muted ink token `--axon-ink-muted` / `--title-ink-muted` (`#6c7785`) scored `4.05:1` on `#10151c` and `3.66:1` on `#181f28` (below WCAG 2.1 AA `4.5:1`). | Aligned `.loading-wordmark` (`text-indent: -0.04em`) and `.pause-title` (`text-indent: 0`); raised muted ink token to `#8794a3` (`5.88:1` on `#10151c`, `5.18:1` on `#181f28`, `6.45:1` on `#080b0f`). | `src/styles/design-tokens.css`, `src/styles/loading-screen.css`, `src/styles/title-screen.css`, `src/styles/menus-and-modals.css` |
| `BUG-017B` | **P2** | Accessibility & Focus | In-game `body.a11y-reduced-motion` was missing from `title-screen.css` (leaving 40–175 ms entrance animation delays active) and `menus-and-modals.css`; `.cinematic-menu-btn:focus-visible` and `.cinematic-control-btn:focus-visible` set `outline: none`; several HUD surfaces lacked `body.a11y-high-contrast` borders; `.title-difficulty-select` lacked cross-browser `appearance: none` styling. | Added `body.a11y-reduced-motion` rules in `title-screen.css` and `menus-and-modals.css`; restored `2px solid var(--axon-accent-amber)` `:focus-visible` outlines on Cinematic Credits buttons; extended `body.a11y-high-contrast` to `.hud-bottom-left`, `.hud-tutorial`, `.hud-warning`, `.hud-prompt`, and `.hud-archive-card`; unified `.title-difficulty-select` dropdown styling across Chrome/Safari/Firefox/Edge. | `src/styles/title-screen.css`, `src/styles/menus-and-modals.css`, `src/styles/main.css` |
| `BUG-017C` | **P2** | Responsive Viewports (`1366×768`, `390×844`, `844×390`) | `1366×768` missed the `max-height: 760px` compact title rule; `.title-scrim` and `.title-static-fallback` scrolled out of view on vertical overflow (`390×844`/`844×390`); `.pause-rail` stayed `410px` wide when switching to a 2-column landscape grid at `844×390`; Settings/Journal/How-to-Play modals and `.touch-editor-shell` cramped/clipped at `844×390`; `.hud-boss` collided with top-left/top-right HUD cards at `844×390`; `.hud-tutorial` (`bottom: 72px`) overlapped 2-line subtitles; `.hud-bottom-left` collided with centered subtitles on `1366×768`; `#axon-dev-perf-overlay` lacked safe-area top padding and overflowed `390px` horizontally. | Extended laptop compact title breakpoint to `max-height: 780px`; pinned `.title-scrim` and `.title-static-fallback` with `position: fixed`; widened `.pause-rail` to `min(640px, 100%)` and compacted modal shells + `.touch-editor-shell` (`overflow-y: auto`) at `max-height: 520px`; dropped `.hud-boss` below top corner cards at `<= 1040px` with `env(safe-area-inset-top)`; raised `.hud-tutorial` above subtitles; constrained `.hud-bottom-left` width; wrapped `#axon-dev-perf-overlay` with `max-width: calc(100vw - 20px)` and safe-area top inset. | `src/styles/title-screen.css`, `src/styles/menus-and-modals.css`, `src/styles/main.css`, `src/performance/PerformanceMonitor.ts` |
| `BUG-017D` | **P2** | Mobile Touch Controls | `MobileControlsOverlay.applyTouchLayout()` wrote inline `style.transform = 'translate(-50%, -50%)'` and `style.opacity`, overriding CSS `.is-pressed`, `.is-contextual-idle`, `.is-contextual-ready`, and `.is-cooldown` visual states. | Added `.mobile-controls.is-custom-layout` composite `translate(-50%, -50%) scale(...)` and contextual/cooldown opacity rules while preserving the custom layout opacity contract. | `src/styles/main.css` |
| `BUG-017E` | **P2** | Cross-Platform UX & Keybinds | Fullscreen toggle ignored Safari `webkitFullscreen*` APIs; switching Research Journal tabs retained stale scroll position; `titleNewGameBtn` and `pauseCheckpointBtn` omitted explicit focus-return targets for confirmation modals; two HUD prompts hardcoded `[R]` and `[E]` instead of using `formatPrompt(...)`; browser Pointer Lock cooldown rejections failed silently on Pause Menu resume. | Added Safari `webkitFullscreenEnabled` / `webkitFullscreenElement` / `webkitfullscreenchange` / `webkitRequestFullscreen` / `webkitExitFullscreen` fallback; reset `.journal-scroll-area` `scrollTop` on tab switch; passed explicit trigger buttons to `openConfirm()`; routed `[R]` reload and `[E]` Core Overload prompts through `formatPrompt(...)`; wired `InputManager.setPointerLockErrorHandler()` to display non-blocking cooldown guidance on `#pause-subtitle`. | `src/ui/UIScreenController.ts`, `src/player/InputManager.ts`, `src/core/GameEngine.ts` |

---

## 2. Visual Acceptance Results

### Live Browser Automation Status: **`BLOCKED` (`QA-BLOCK-01`)**

Live preview server startup succeeded locally (`npx vite preview --port 4173 --strictPort`), and the `browser` subagent (`chrome_devtools` MCP `list_pages`) was invoked to capture screenshots and inspect all required interfaces and viewports. Attachment failed with:

```text
Could not connect to Chrome. Check if Chrome is running and remote debugging is enabled
by going to chrome://inspect/#remote-debugging.
Cause: Could not find DevToolsActivePort for chrome at
/Users/nafisdevtale/Library/Application Support/Google/Chrome/DevToolsActivePort (ENOENT).
```

Per Section 7 mandatory browser verification rules:
- **Visual acceptance is NOT marked complete based on Vitest results.**
- **Zero live browser screenshots were captured in this session.**
- **All code-level and CSS-level defects confirmed via inspection have been fixed and regression-tested**, and an exact manual acceptance checklist is provided in Section 8 below.

### Interface & Environment Audit Matrix

| Surface / System | Code, DOM & CSS Inspection | Automated Regression Coverage | Live Browser Screenshot Acceptance |
|---|---|---|---|
| Cinematic loading screen (`#loading-overlay`) | Verified & hardened (`loading-wordmark` alignment, 5-stage progress, safe areas, Reduced Motion, High Contrast) | `Phase31BUIModernizationAndLoading.test.ts`, `Phase32FinalAcceptanceHardening.test.ts` | **`BLOCKED` (Pending manual visual sign-off)** |
| Main menu & 3D architectural backdrop (`#title-screen`, `TitleBackdropScene`) | Verified & hardened (fixed scrim, `1366×768` & `844×390` rules, static matrix freeze, `a11y-reduced-motion`, custom select styling) | `Phase31CinematicMainMenuAndUX.test.ts`, `Phase32FinalAcceptanceHardening.test.ts` | **`BLOCKED` (Pending manual visual sign-off)** |
| Pause menu (`#pause-screen`) | Verified & hardened (`pause-title` alignment, widened `844×390` landscape rail, subtitle suppression, Safari fullscreen, pointer-lock cooldown hint) | `Phase31BUIModernizationAndLoading.test.ts`, `Phase32FinalAcceptanceHardening.test.ts` | **`BLOCKED` (Pending manual visual sign-off)** |
| All four Settings categories (`AUDIO`, `GRAPHICS`, `CONTROLS`, `ACCESSIBILITY`) | Verified & hardened (scroll reset, WCAG AA muted descriptions, `844×390` compaction, Touch Layout Editor scrolling) | `Phase13UIAndSettings.test.ts`, `Phase26ControlCustomizationAndDialogue.test.ts`, `Phase31BUIModernizationAndLoading.test.ts`, `Phase32FinalAcceptanceHardening.test.ts` | **`BLOCKED` (Pending manual visual sign-off)** |
| Research Journal & How to Play (`#journal-modal`, `#how-to-play-modal`) | Verified & hardened (spoiler protection, journal scroll reset, live keycap grid, `844×390` compaction) | `Phase13UIAndSettings.test.ts`, `Phase31BUIModernizationAndLoading.test.ts`, `Phase32FinalAcceptanceHardening.test.ts` | **`BLOCKED` (Pending manual visual sign-off)** |
| Gameplay HUD & compact subtitles (`#hud`, `#subtitle-panel`) | Verified & hardened (`Reduced Screen Flash` idle fix, `.hud-boss`/`.hud-tutorial`/`.hud-bottom-left` non-overlap, dynamic `[R]`/`[E]` prompts, safe areas, custom touch button feedback) | `Phase24CrossPlatformUX.test.ts`, `Phase26ControlCustomizationAndDialogue.test.ts`, `Phase31BUIModernizationAndLoading.test.ts`, `Phase32FinalAcceptanceHardening.test.ts` | **`BLOCKED` (Pending manual visual sign-off)** |
| Cinematic credits & ending sequence (`#cinematic-credits-overlay`, `#complete-overlay`) | Verified & hardened (independent `presentationDelta`, opaque-credits WebGL render skip, `:focus-visible` outlines, equal-prominence developer reveal) | `Phase27CinematicCredits.test.ts`, `Phase29PresentationClockAndCredits.test.ts`, `Phase32FinalAcceptanceHardening.test.ts` | **`BLOCKED` (Pending manual visual sign-off)** |
| Uninterrupted 5-sector campaign, Guardians, machinery & both Causality Protocol outcomes | Verified end-to-end across Rapier 3D collision-resolved traversal, all 4 Guardians (13 phases), UNRENDER safe return, and Causality Outcomes A & B (Tests A–K) with zero gameplay/narrative alterations | `CampaignFullProgression.test.ts`, `Phase21UnrenderSkillAndSafety.test.ts`, `Phase22DominoCausalityProtocol.test.ts`, `Phase28ProgressionAuditAndGateTraversal.test.ts`, `Phase30RenderingAnimationAndVisualFidelity.test.ts` | **`BLOCKED` (Pending manual visual sign-off)** |

---

## 3. Browser and Device Compatibility Results

> **Important Distinction:** Desktop DevTools responsive emulation (`390×844`, `844×390`) tests CSS layout and viewport geometry only and does **not** certify physical mobile GPU performance, iOS/Android WebAudio interruption behavior, or multi-touch hardware ergonomics. Both tiers are tracked separately below.

| Target Platform / Browser | Host Availability | Automated / Code-Level Hardening | Live Interactive Status |
|---|---|---|---|
| **Google Chrome (macOS)** | Installed (`/Applications/Google Chrome.app`) | WebGL2, Pointer Lock + cooldown error handling, Fullscreen, Web Audio | **`BLOCKED` (`DevToolsActivePort` missing)** |
| **Safari (macOS)** | Installed (`/Applications/Safari.app`) | `webkitFullscreen*` fallback, `interrupted` Web Audio resume, explicit focus restoration, custom select chevron | **`UNTESTED` (Manual QA pending)** |
| **Firefox (macOS)** | Installed (`/Applications/Firefox.app`) | `::-moz-range-thumb`, standard Pointer Lock & Fullscreen, custom select styling | **`UNTESTED` (Manual QA pending)** |
| **Brave Browser (macOS)** | Installed (`/Applications/Brave Browser.app`) | Safe `localStorage` fallback, relative asset paths | **`UNTESTED` (Manual QA pending)** |
| **Microsoft Edge (Desktop)** | Not installed on host macOS | Standard Chromium Pointer Lock, WebGL2, Fullscreen | **`UNTESTED` (Requires Windows/Edge host)** |
| **Simulated Mobile Viewports (`390×844`, `844×390`)** | Desktop DevTools emulation | `100dvh`, `viewport-fit=cover`, `env(safe-area-inset-*)`, fixed title scrim, `844×390` compact modals/pause/HUD, scrollable touch editor | **`BLOCKED` (Live emulation check pending)** |
| **Physical Mobile Devices (iOS Safari / Android Chrome)** | Not attached | Multi-touch `TouchInputController`, `MobileControlsOverlay`, custom touch layout transforms/opacity, mobile `AUTO` graphics defaults (`0.85x`, `512px`, `1.25x` DPR cap) | **`PENDING PHYSICAL DEVICE QA`** |

### Verified Desktop & Mobile Viewport Breakpoint Coverage (Code/CSS Audited)
- **`1920×1080` & `1440×900`:** Full asymmetrical left-rail Title & Pause layouts, 2-column Settings & Research Journal workspaces, spacious HUD corners without overlap.
- **`1366×768`:** Covered by `@media (max-height: 780px) and (min-width: 860px)` compact title spacing and `.hud-bottom-left` width clamping (`max-width: min(360px, 30vw)`).
- **`390×844` (Mobile Portrait):** Panoramic upper 3D atrium + scrollable bottom title nav with fixed scrim, top-rail horizontal tab bars for Settings/Journal, `>= 44px` touch targets, non-overlapping touch-mode subtitles & tutorials, wrapped `#axon-dev-perf-overlay`.
- **`844×390` (Mobile Landscape):** 2-column Title & widened `640px` Pause grids, compact `94dvh` Settings/Journal/How-to-Play shells, scrollable Touch Layout Editor, dropped non-overlapping `.hud-boss`, clamped `.hud-archive-card`.

---

## 4. Measured Performance Benchmarks

> **No Fabricated Benchmarks:** Live browser GPU frame rates (`FPS`, `median/p95 frame time`, WebGL2 GPU timer queries) are **NOT measured** because `chrome_devtools` automation is unavailable locally. Only directly measured build, bundle, test, scene-culling, and Rapier CPU metrics are reported below.

### Directly Measured Build, Scene & CPU Simulation Telemetry (2026-12-04)

| Metric | Measured Value | Measurement Source |
|---|---:|---|
| Vite Production Build Time | `217–332 ms` (`244` modules) | `npm run build` |
| Initial HTML (`dist/index.html`) | `70.25 kB` (`13.60 kB` gzip) | `vite build` |
| Unified CSS (`dist/assets/index-*.css`) | `93.18 kB` (`16.70 kB` gzip) | `vite build` |
| Three.js Vendor Chunk (`vendor-three-*.js`) | `549.03 kB` (`136.12 kB` gzip) | `vite build` |
| Main App Chunk (`index-*.js`) | `1,136.58 kB` (`268.80 kB` gzip) | `vite build` |
| Deferred Rapier WASM Chunk (`vendor-rapier-*.js`) | `4,332.81 kB` (`1,669.29 kB` gzip) | `vite build` (loaded async in Stage 3/5) |
| Total Distribution (`dist/`) | `130` files, `47.98 MB` (`0` sourcemaps, `0` forbidden files) | `npm run release:validate-dist` |
| Reproducible Web ZIP (`release/`) | `43.19 MB` (SHA-256 `bff86a616a1362dd1f5408c1bf478606cbb9df37ec64405d8aa53352380c252d`) | `npm run release:package` |
| Total Facility Meshes / Shadow Casters | `435` meshes / `150` shadow casters | `tests/Phase23PerformanceOptimization.test.ts` |
| Per-Sector Culled Visible Meshes | Awakening `271`, Research `317`, Structural `331`, Dimensional `185`, Central Core `136` | `tests/Phase23PerformanceOptimization.test.ts` |
| Pooled Regional Facility Point Lights | `3` simultaneous (down from `12`) | `SceneManager` / `EnvironmentLightingRegistry` |
| Rapier Physics + Raycast + Anti-Embed (300 ticks) | `0.0281–0.0584 ms` median / `0.0721–0.1713 ms` p95 | `tests/Phase23PerformanceOptimization.test.ts` |
| `TitleBackdropScene` Static Frozen Matrices | `>= 24` static frozen (`matrixAutoUpdate = false`), `4` dynamic meshes | `tests/Phase32FinalAcceptanceHardening.test.ts` |
| Opaque Credits / Hidden Tab 3D WebGL Renders | `0` facility renders behind opaque credits / hidden tabs | `src/core/GameEngine.ts` + `Phase32FinalAcceptanceHardening.test.ts` |
| Live Browser GPU FPS / Frame Times (`F3`) | **UNVERIFIED (Pending live browser run)** | Blocked by `QA-BLOCK-01` |

---

## 5. Automated Validation & Maintenance Results

All automated checks were executed after all Phase 32 fixes and documentation updates:

| Command / Gate | Result | Details |
|---|---|---|
| `npm run typecheck` | **PASS** | `0` TypeScript errors (`tsc --noEmit`, `strict` + `exactOptionalPropertyTypes`) |
| `npm test` | **PASS** | `64 / 64` test suites, `192 / 192` tests passed (`189` baseline + `3` Phase 32 tests) in `~3.0 s` |
| `npm run voice:validate:release` | **PASS** | `83 / 83` voice MP3 assets `READY`, `100%` SHA-256 & license verified |
| `npm run music:validate:release` | **PASS** | `40 / 40` music MP3 assets `READY`, `100%` SHA-256 & cue verified |
| `npm run build` | **PASS** | `244` modules built cleanly in `217–332 ms` |
| `npm run release:validate-dist` | **PASS** | `130` dist files (`47.98 MB`), `0` forbidden files, `docs/RELEASE_ASSET_MANIFEST.json` updated |
| `npm run release:package` | **PASS** | `release/axon-the-last-iteration-v1.0.0-rc.4-web.zip` (`43.19 MB`) verified with `SHA256SUMS.txt` |
| `npm audit` | **PASS** | `found 0 vulnerabilities` across production & dev dependencies (`0` blind upgrades performed) |
| GitHub Actions Workflow | **UPDATED** | `.github/workflows/ci-release-validation.yml` upgraded from deprecated Node 20 `@v4` actions to Node 24-compatible `actions/checkout@v6` and `actions/setup-node@v6` with least-privilege `permissions: contents: read` |
| Canonical Repository & Production Links | **VERIFIED** | Active docs (`README.md`, `RELEASE_NOTES.md`, `docs/*`) updated to `https://github.com/nafisdevtale/AXON-THE-LAST-ITERATION` and `https://axon-the-last-iteration-one.vercel.app/` (`docs/history/` preserved untouched; `0` stale links in active docs) |
| `git diff --check` | **PASS** | Clean (`0` whitespace or conflict-marker errors) |

---

## 6. Remaining Limitations

1. **Live Browser Visual Screenshots & GPU Profiling (`QA-BLOCK-01`):** Chrome DevTools remote debugging (`DevToolsActivePort`) is unavailable locally; actual rendered screenshots and live `F3` GPU frame times across desktop and mobile browsers remain pending manual sign-off.
2. **Physical Mobile Hardware Verification:** Multi-touch ergonomics, sustained thermal frame rates, and iOS/Android Safari/Chrome audio focus transitions require real physical device testing (distinct from desktop viewport simulation).
3. **Session-Only Continuation:** In-progress campaign continuation (`CONTINUE — SESSION ONLY`) lives in memory for the current browser tab; reloading or closing the tab starts a fresh iteration while user settings persist in `localStorage`.
4. **Source-Code License Selection:** Third-party components retain their respective MIT / Apache-2.0 licenses (`THIRD_PARTY_NOTICES.md`), while an explicit open-source license for the original project source and assets remains unselected.
5. **Rapier WASM Bundle Size:** `vendor-rapier` (`4,332.81 kB` / `1,669.29 kB` gzip) triggers Vite's default `750 kB` chunk-size advisory; it is already isolated into an async Stage 3/5 chunk and cached immutably.

---

## 7. Final Release Readiness Assessment

- **Code, Automated Regression, Asset Integrity, Security & Packaging Readiness (`v1.0.0-rc.4`):** **READY / PASS** (`192/192` tests, `0` TS errors, `0` npm audit vulnerabilities, `123/123` SHA-256 audio assets validated, reproducible ZIP packaged, Node 24 CI workflow hardened).
- **Visual & Cross-Browser Production Sign-Off (`v1.0.0` Promotion):** **BLOCKED ON MANUAL BROWSER ACCEPTANCE** (`QA-BLOCK-01` — Chrome DevTools automation unavailable locally).

Complete the manual checklist in Section 8 on `npm run preview` (`http://localhost:4173/`) and production (`https://axon-the-last-iteration-one.vercel.app/`) before removing the `-rc.4` pre-release tag.

---

## 8. Precise Manual Browser Acceptance Checklist

Run `npm run build && npm run preview` (open `http://localhost:4173/`) or open `https://axon-the-last-iteration-one.vercel.app/`.

### A. Visual & Interface Acceptance (Capture Screenshots)
1. **Cinematic Loading Screen:** Hard-reload with Network throttling (*Slow 3G* or *Fast 3G* in DevTools) to observe all 5 boot stages (`01 CORE` through `05 NK-07`), left-aligned `AXON` lockup, tagline, and immediate handoff to the Title Screen with zero clipping.
2. **Main Menu & 3D Backdrop:** Verify live animated AETHERION Containment Atrium on `#game-canvas`, smooth desktop mouse parallax, clear contrast on all nav items, consistent difficulty select chevron, and footer metadata at `1920×1080`, `1440×900`, `1366×768`, `390×844` (verify no horizontal scroll and scrim stays intact when scrolling), and `844×390` (2-column landscape fit).
3. **Settings (All 4 Categories):** Open `SETTINGS` at `1440×900`, `390×844`, and `844×390`. Inspect `AUDIO`, `GRAPHICS`, `CONTROLS` (scroll keybinding list, test rebinding + conflict bar, open `CUSTOMIZE TOUCH CONTROLS` and verify scrolling/dragging), and `ACCESSIBILITY` (toggle `High-Contrast UI`, `Reduced Motion`, and `Reduced Screen Flash` — verify zero stuck vignette at rest when `Reduced Screen Flash` is enabled).
4. **How to Play:** Open `HOW TO PLAY` at `1440×900`, `390×844`, and `844×390`; verify 2-column desktop / 1-column mobile cards, SVG icons, and live updated keycaps.
5. **Pause Menu & Research Journal:** Start `NEW GAME`, wait for an active EVE subtitle, press `Esc` — confirm the subtitle hides immediately over the left-rail Pause Menu and returns on Resume. Check all 7 pause buttons (including `ENTER/EXIT FULLSCREEN` on Chrome, Firefox, and Safari) and `844×390` 2-column rail legibility. Open `RESEARCH JOURNAL`, switch across `ARCHIVES`, `TRANSMISSIONS`, `CORES`, and `OBJECTIVE`, and verify scroll resets cleanly on tab change.
6. **Gameplay HUD & Subtitles:** Verify Minimal, Detailed (check bottom-left legend does not collide with subtitles on `1366×768`), and Immersive HUD modes; verify compact bottom-centered subtitles do not collide with `.hud-tutorial`; verify `.hud-boss` does not overlap corner HUD at `844×390` or `390×844`.
7. **Cinematic Credits & Ending:** Launch `CREDITS` from Main Menu — verify opening title card, smooth scrolling (not frozen), visible keyboard focus outlines on `PAUSE` / `SKIP CREDITS` / `RETURN TO MAIN MENU`, equal-prominence `DEVELOPED BY` (`Nafis Devtale` & `Keshiraj Dhamanse`), and `Reduced Motion` paginated mode. Confirm GPU utilization drops during opaque black credit phases.

### B. Full 5-Sector Gameplay, Causality & Rendering Acceptance
1. Traverse uninterrupted from **Prologue (Awakening)** -> **Ch 01 (Research + SENTINEL + AK-47 unlock)** -> **Ch 02 (Structural Foundry + Causality Protocol + MASON)** -> **Ch 03 (Dimensional + Crouch Baffle + PARADOX)** -> **Ch 04 (Central Core + AXON + Core Overload + Ending + Credits)**.
2. In Chapter 02, verify **both Causality Protocol outcomes**:
   - **Outcome B (Circuit Isolation):** Activate Foundry power terminal before repairing the hidden Diagnostic circuit; verify maintenance route and emergency recharge capacitor unlock.
   - **Outcome A (Stable Restoration):** Repair the hidden Diagnostic circuit (`Q` -> `[E]`), reactivate the terminal, verify shuttle docking, backup piston retraction, and main route unlock.
3. Verify sector lighting cross-fades, dynamic shadows across sectors, `Q` UNRENDER transitions + `SAFE_RETURN_PENDING`, viewmodel animations/ADS scope, enemy/boss animations, and checkpoint restores.

### C. Cross-Browser, Pointer Lock, Physical Device & `F3` Performance Profiling
1. Test in **Chrome**, **Safari**, **Firefox**, and **Edge** (where available): verify keyboard menu traversal, Pointer Lock acquire/exit/`Esc` cooldown recovery message, fullscreen toggle, and Web Audio unlock.
2. Enable `F3` (`Performance Telemetry Overlay`) across Title Screen, Awakening, Research, Structural Foundry, Dimensional Wing, and Central Core (including active Guardian fight): record actual average FPS, `1% low`, median/p95 frame time (`ms`), combined world+viewmodel `DC`/`TRI`, and `AUTO` preset behavior on desktop (`1920×1080` / `1440×900`) and on physical iOS Safari & Android Chrome devices.
