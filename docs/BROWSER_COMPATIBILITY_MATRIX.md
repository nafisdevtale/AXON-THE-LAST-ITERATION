# Browser Compatibility Matrix — AXON: THE LAST ITERATION

- **Last Updated:** 2026-12-04
- **Host Environment:** macOS (Apple Silicon `arm64`)

> **Verification Policy:** No untested browser is marked `VERIFIED`. Because automated `chrome_devtools` attachment remained blocked by missing `DevToolsActivePort` (`chrome://inspect/#remote-debugging` disabled) and no Playwright package is installed, live desktop and mobile browser sessions remain `UNTESTED` pending manual execution (`docs/FINAL_ACCEPTANCE_REPORT.md` & `docs/MANUAL_PLAYTEST_GUIDE.md`). Simulated mobile viewports in desktop DevTools are tracked separately from physical mobile hardware.

| Platform & Browser | Detected Locally | WebGL / Three.js | Rapier WASM | Pointer Lock | Web Audio / MP3 | Overall Status | Notes |
|---|---|---|---|---|---|---|---|
| **Google Chrome (macOS)** | Yes (`/Applications/Google Chrome.app`) | `UNTESTED` | `UNTESTED` | `UNTESTED` | `UNTESTED` | **`BLOCKED (AUTO) / UNTESTED`** | Primary desktop target; live `chrome_devtools` attachment blocked by missing `DevToolsActivePort` (`QA-BLOCK-01`). |
| **Safari (macOS System)** | Yes (`/Applications/Safari.app`) | `UNTESTED` | `UNTESTED` | `UNTESTED` | `UNTESTED` | **`UNTESTED`** | Secondary macOS target; Phase 32 added `webkitFullscreen*` fallback and explicit modal focus restoration. |
| **Firefox (macOS)** | Yes (`/Applications/Firefox.app`) | `UNTESTED` | `UNTESTED` | `UNTESTED` | `UNTESTED` | **`UNTESTED`** | Installed locally; requires manual interactive verification of Pointer Lock, WebGL2, and custom range/select styling. |
| **Brave Browser (macOS)** | Yes (`/Applications/Brave Browser.app`) | `UNTESTED` | `UNTESTED` | `UNTESTED` | `UNTESTED` | **`UNTESTED`** | Chromium-based; verify Brave Shields do not block local audio fetches or `localStorage`. |
| **Microsoft Edge (Desktop / Windows)** | Not installed | `UNTESTED` | `UNTESTED` | `UNTESTED` | `UNTESTED` | **`UNTESTED`** | Target Chromium desktop browser on Windows. |
| **Simulated Mobile Viewports (`390×844`, `844×390`)** | Desktop DevTools emulation | `UNTESTED` | `UNTESTED` | N/A (Touch Mode) | `UNTESTED` | **`BLOCKED (AUTO)`** | Distinct from physical devices; CSS/layout contracts hardened in Phase 32, live screenshot check pending `QA-BLOCK-01`. |
| **Physical Mobile Devices (iOS Safari & Android Chrome)** | N/A | `IMPLEMENTED / UNTESTED` | `IMPLEMENTED / UNTESTED` | Not required (Touch Mode) | `IMPLEMENTED / UNTESTED` | **`PENDING DEVICE QA`** | Multi-touch joystick, camera look drag, contextual `ACT`, expandable tray, Safari `interrupted` audio resume, `100dvh`, and safe-area support implemented; real physical-device verification pending. |
| **Hybrid Touchscreen Laptops** | N/A | `UNTESTED` | `UNTESTED` | Supported (Desktop) | `UNTESTED` | **`PENDING QA`** | `InputModeManager` (`AUTO`) switches seamlessly between keyboard/mouse and touch input; manual override available in Settings. |

## Code-Level Compatibility Safeguards Implemented
- **Relative Asset Base Path (`base: './'`):** Ensures static assets, WASM chunks, and 123 audio MP3s resolve cleanly across root and nested paths.
- **Unified Desktop & Touch Input (`InputManager`, `InputModeManager`, `TouchInputController`):** Capability-based detection + `AUTO / DESKTOP / TOUCH` setting; touch mode runs without Pointer Lock while preserving Pointer Lock on desktop, and `pointerlockerror` / cooldown rejections surface clear feedback on the Pause Menu.
- **Cross-Browser Fullscreen & Focus Safety (`UIScreenController.ts`, `GameEngine.ts`):** Supports standard Fullscreen API plus Safari `webkitFullscreenEnabled` / `webkitFullscreenElement` / `webkitfullscreenchange`, explicit confirmation focus-return triggers, and journal scroll-top resets on tab switching.
- **Mobile Viewport & Safe Areas (`index.html`, `main.css`, `title-screen.css`, `menus-and-modals.css`, `RenderSystem.ts`):** `viewport-fit=cover`, `100dvh`, `env(safe-area-inset-*)`, `visualViewport` resize + `orientationchange` aspect updates, fixed title scrims, `844×390` landscape modal/HUD compaction, custom touch-button composite transforms, and `touch-action: none` isolated to gameplay touch surfaces.
- **Explicit WebGL Fallback Error (`RenderSystem.ts`):** Catches missing WebGL context and displays clear cross-platform guidance rather than an uncaught crash, while Title Screen falls back to static architectural SVG.
- **Device-Aware DPR & Mobile Defaults (`RenderSystem.ts`, `PerformanceConfig.ts`):** Tighter DPR caps (`1.0x–1.5x`) and `AUTO` mobile defaults (`0.85x` scale, `512px` shadows) on primary touch devices; desktop presets (`1.0x–1.75x`) preserved.
- **Tab Visibility / Orientation Pause & Clock Reset (`GameEngine.ts`, `InputManager.ts`):** Handles `visibilitychange`, `blur`, `pagehide`, `orientationchange`, `pointercancel`, and `lostpointercapture` cleanly to prevent stuck inputs, hidden-tab GPU work, or frame spikes.
- **Safari & Mobile Web Audio Resilience (`AudioContextController.ts`, `AudioManager.ts`):** Defers `AudioContext` creation/resume until explicit user gesture, handles iOS Safari `'interrupted'` state, and suspends/resumes cleanly on `visibilitychange` / `pagehide` / `pageshow`.
- **Safe `localStorage` Access (`UserSettingsManager.ts`, `AudioSettingsManager.ts`, `DifficultyManager.ts`):** Catches private-browsing / quota exceptions and malformed JSON cleanly.
