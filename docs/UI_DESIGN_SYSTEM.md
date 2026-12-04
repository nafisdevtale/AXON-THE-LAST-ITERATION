# AXON: THE LAST ITERATION — Unified UI Design System (Phases 31 & 31B)

This document defines the shared visual language, stylesheet architecture, loading sequence, and interface component patterns across **AXON: THE LAST ITERATION**.

---

## 1. Art Direction & Visual Principles

- **Theme:** Industrial architectural science-fiction grounded in the **AETHERION** research facility.
- **Core Palette:**
  - Deep Graphite Bases: `#080b0f` (`--axon-graphite-950`), `#0c1016` (`--axon-graphite-900`), `#10151c` (`--axon-graphite-850`)
  - Milled Steel Surfaces: `#181f28` (`--axon-steel-750`), `#1e2733` (`--axon-steel-700`), `#273241` (`--axon-steel-600`)
  - Ink Hierarchy: Off-white `#eef1f4` (`--axon-ink-primary`), secondary `#9aa5b1` (`--axon-ink-secondary`), muted `#6c7785` (`--axon-ink-muted`)
  - Restrained Industrial Amber: `#d89b42` (`--axon-accent-amber`) for primary actions, active rails, caution prompts, and critical highlights
  - Contextual Cool Cyan: `#6ec8de` (`--axon-accent-cyan`) for technical telemetry, Diagnostic reality states, and value readouts
  - Status Accents: Emerald `#62cfa1` (`--axon-accent-emerald`) for recovery/completion, Danger `#de6d6d` (`--axon-accent-danger`) for initialization errors and critical warnings
- **Deliberate Restraint:**
  - Zero `backdrop-filter` glassmorphism blurs (preserves WebGL frame budget and avoids muddy translucency).
  - Zero neon glow spam or nested heavy bordered cards.
  - Sharp `2px–4px` industrial corners (`--radius-xs`, `--radius-sm`), subtle structural hairlines (`rgba(238, 241, 244, 0.11)`), and generous negative space.

---

## 2. Modular Stylesheet Architecture

Imported in strict cascade order in [`src/main.ts`](../src/main.ts):

1. [`src/styles/design-tokens.css`](../src/styles/design-tokens.css) — Reusable CSS custom properties (surfaces, inks, accents, hairlines, spacing, typography, control sizes, motion tokens), accessible `:focus-visible` outlines, industrial `.primary-btn` / `.secondary-btn` primitives, custom styled `<select>`, range sliders, and toggle switches.
2. [`src/styles/main.css`](../src/styles/main.css) — Gameplay HUD (`vitality`, `weapon`, `UNRENDER`, `phase dash`, `recovery`, `objectives`, `waypoints`, `chapter banners`, `boss bars`), optical scope, damage/reality VFX, compact `#subtitle-panel`, mobile touch controls, touch layout editor, and Hollywood-style cinematic end credits.
3. [`src/styles/loading-screen.css`](../src/styles/loading-screen.css) — Full-screen cinematic AETHERION boot experience (pure CSS/SVG architectural depth, monumental `AXON` lockup, 5-segment real stage rail, contextual boot note, error/retry panel).
4. [`src/styles/title-screen.css`](../src/styles/title-screen.css) — Phase 31 asymmetrical cinematic main menu paired with `TitleBackdropScene.ts` (preserved unchanged).
5. [`src/styles/menus-and-modals.css`](../src/styles/menus-and-modals.css) — Full-viewport left-rail `#pause-screen`, two-column `#settings-modal`, sidebar `#journal-modal`, structured `#how-to-play-modal`, `#confirm-modal`, `#standalone-credits-modal`, and harmonized `#defeat-overlay` / `#complete-overlay`.

---

## 3. Screen-by-Screen Patterns

### Full-Screen Cinematic Loading Screen (`#loading-overlay`)
- Replaces the legacy `.loading-card` box and geometric `.core-sigil` emblem with a full-viewport AETHERION Sector 00 boot composition using lightweight vector SVG + CSS (renders immediately before Three.js / Rapier initialize; zero second WebGL context).
- Displays real discrete initialization milestones from `LOADING_STAGE_MAP` (`core`, `environment`, `physics`, `audio`, `campaign`, `ready`) across five labeled stage segments (`01 CORE` through `05 NK-07`) plus contextual facility telemetry (`#loading-boot-note`).
- Transitions immediately into the Title Screen upon `'ready'` without artificial cosmetic delays.
- Surfaces actionable failure telemetry and keyboard-focused `#loading-retry-btn` if WebGL or Rapier initialization fails.

### Architectural Pause Menu (`#overlay.is-pause-active` / `#pause-screen`)
- Mirrors the Title Screen's left-rail architectural composition over a darkened gameplay scrim.
- Groups all seven actions cleanly (`RESUME SIMULATION` promoted with amber left rail; `RESTART FROM CHECKPOINT`, `RESEARCH JOURNAL`; `SETTINGS`, `HOW TO PLAY`, `FULLSCREEN`; separated `RETURN TO TITLE` caution action).
- Supports `ArrowUp` / `ArrowDown` / `Home` / `End` keyboard navigation (`UIScreenController.handlePauseKeyDown`) with subtle hover cues.
- **Subtitle Discipline:** `SubtitleController.setSuppressed(true)` hides gameplay subtitles immediately upon entering `PAUSED`, `DEFEATED`, or `READY` (and clears on `READY`), restoring any active gameplay line seamlessly upon resuming `PLAYING`.

### Dedicated Settings Configuration Screen (`#settings-modal`)
- Persistent category sidebar on desktop (`AUDIO`, `GRAPHICS`, `CONTROLS`, `ACCESSIBILITY`) collapsing into a horizontally scrollable tab strip on viewports `<= 760px`.
- Sticky header paired with an independently scrollable `#settings-body` (`min-height: 0; overflow-y: auto`) that resets to `scrollTop = 0` on category switches, preventing long control lists and desktop keybindings from clipping.
- Every setting row pairs clear labels with contextual descriptions, tabular-numeral slider readouts, custom switch toggles, and flat styled dropdowns while keeping every existing DOM ID, persistence key, and reset callback intact.

### How to Play (`#how-to-play-modal`) & Research Journal (`#journal-modal`)
- **How to Play:** Scannable 2-column briefing cards with minimal inline SVG icons, concise bullets, dedicated Touchscreen instructions, and a live `#how-to-play-keycaps-grid` synced dynamically from the player's actual configured `DesktopKeybindingMap`.
- **Research Journal:** Shares the Settings sidebar workspace layout (`ARCHIVES`, `TRANSMISSIONS`, `CORES`, `OBJECTIVE`), modernizing the archive voice-log reader, objective/causality hierarchy, and acquired/sealed Guardian Core rows while strictly preserving spoiler protection.

---

## 4. Accessibility & Cross-Device Standards

- **Touch Targets:** Minimum `44px` interactive height on mobile/tablet breakpoints with `env(safe-area-inset-*)` padding across loading, title, pause, modal, HUD, and subtitle surfaces.
- **High Contrast (`body.a11y-high-contrast`):** Elevates surfaces to pure dark graphite/black with crisp white hairlines and full-contrast secondary text.
- **Reduced Motion (`prefers-reduced-motion: reduce` and `body.a11y-reduced-motion`):** Stops loading horizon/pulse animations, menu transitions, title backdrop drift, and switches end credits to the static paginated flow.
- **Keyboard Focus:** Consistent amber `:focus-visible` outlines, modal `Tab` trapping, `Escape` dismissal, and trigger focus restoration on modal close.
