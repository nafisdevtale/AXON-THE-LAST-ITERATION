# AXON: THE LAST ITERATION
## PHASE 12B COMPLETION REPORT — CHARACTER VOICE ACTING

**Status:** **PARTIAL** *(Integration Architecture, Script Lock, Offline CLI Pipeline & Documentation Complete; `0 / 83` Commercial Voice Recordings Pending Licensed Source)*  
**Report Date:** `2026-11-29`  
**Phase Preceding:** `Phase 12A — Audio Engine & Sound Design`  
**Phase Following:** `Phase 12C — Adaptive Music System` *(remains Pending)*  

---

## 1. Executive Summary

Phase 12B delivered the end-to-end **Character Voice Acting Integration Architecture**, canonical pronunciation map, commercial license audit ledger, script-to-manifest checksum verification, automated CLI pipeline, subtitle synchronization, Pause-menu archive log voice preview controls, ending-skip cleanup, and Vitest verification across the entire 83-line campaign script.

In strict adherence to commercial licensing and truth-in-reporting requirements:
- **Zero fake, placeholder-marked-ready, or unlicensed Apple macOS `say` voice files were generated or shipped as final game assets.**
- Automated environment auditing confirmed that neither original voice-actor masters nor open-weight offline neural TTS tooling (`ffmpeg`, `piper`, `kokoro`, `sherpa-onnx`, `espeak-ng`, `TTS`, `torch`, `onnxruntime`, or `.onnx` models) are present on this workstation.
- Consequently, `npm run voice:validate` honestly reports **`READY=0, PROVISIONAL=0, MISSING=83, STALE=0, INVALID=0 (0% commercial coverage)`**, and **Phase 12B retains `[PARTIAL]` status** in [DEVELOPMENT_ROADMAP.md](./docs/DEVELOPMENT_ROADMAP.md) until cleared commercial voice recordings are produced and ingested into `public/audio/voice/`.
- **All automated software checks pass (`0` TypeScript errors, `41/41` Vitest test files / `95/95` tests passing, clean Vite production bundle).**

---

## 2. Canonical Voice Inventory Lock

Exact baseline audited across all Phase 11 script modules (`ALL_DIALOGUE_LINES`, `ALL_NARRATIVE_SEQUENCES`, `RESEARCH_ARCHIVE_DEFINITIONS`, `CANONICAL_ENDING_BEATS`):

- **Unique Spoken Dialogue Lines:** **83** across **58** authored narrative sequences.
- **Speaker Distribution (`83` total):**
  - `EVE`: **39** lines
  - `AXON`: **10** lines
  - `DR_MIRA_SEN`: **9** lines *(spans Research Archives; Archive 10 includes `SYSTEM` diagnostic framing alongside archive entries)*
  - `SYSTEM`: **7** lines
  - `SENTINEL`: **6** lines *(across Phases 1–3, stagger, defeat)*
  - `MASON`: **6** lines *(across Phases 1–3, reconstruction/stagger, defeat)*
  - `PARADOX`: **6** lines *(across Phases 1–3, echo/continuity, defeat)*
  - `NK-07`: **0** lines *(strictly silent protagonist; explicitly blocked in `FORBIDDEN_VOICE_SPEAKERS` and validated by tests & CLI)*
- **Chapter Distribution (`83` total):**
  - `prologue`: **13** lines
  - `chapter-01`: **19** lines
  - `chapter-02`: **15** lines
  - `chapter-03`: **16** lines
  - `chapter-04`: **20** lines
- **Special Scope Coverage Embedded Within the 83 Lines:**
  - All 3 regular enemy encounters (`FRAGMENT`, `WARDEN`, `GLITCH_STALKER` combat callouts)
  - All 4 Guardians / **30** boss encounter lines across all **13** boss phases
  - All **10** Research Archives (`11` spoken archive lines)
  - Core Overload & Definitive Ending (`5` lines + Ending Beats / Credits presentation)

---

## 3. Character Voice Profiles & Pronunciation Standard

- **Voice Profiles (`src/audio/voice/CharacterVoiceProfiles.ts`):**
  - Defines `CHARACTER_VOICE_PROFILES` for `EVE`, `AXON`, `SENTINEL`, `MASON`, `PARADOX`, `DR_MIRA_SEN`, and `SYSTEM` including tone, pacing, Web Audio filter/EQ shaping before routing into the `DIALOGUE` bus, and target directory mappings (`eve`, `axon`, `sentinel`, `mason`, `paradox`, `mira`, `system`).
  - Explicitly forbids voice generation or playback for `NK-07` via `FORBIDDEN_VOICE_SPEAKERS`.
- **Pronunciation Guide (`docs/VOICE_PRONUNCIATION_GUIDE.md` & `CANONICAL_PRONUNCIATION_MAP`):**
  - Documents **16** canonical/creative terms (`AXON` -> `ACK-son`, `AETHERION` -> `eh-THEER-ee-on`, `NK-07` -> `en-kay zero-seven`, `Dr. Mira Sen` -> `Dok-ter MEE-rah SEN`, `RENDERER` -> `REN-der-er`, etc.) kept completely separate from visible subtitle and archive UI strings.

---

## 4. Runtime Web Audio Architecture (`src/audio/voice/` & `src/audio/`)

| Component | Path | Responsibility |
| :--- | :--- | :--- |
| **Voice Profiles** | [CharacterVoiceProfiles.ts](./src/audio/voice/CharacterVoiceProfiles.ts) | Profile specs for 7 speakers, silent `NK-07` enforcement, 16-entry `CANONICAL_PRONUNCIATION_MAP` |
| **Asset Registry** | [VoiceAssetRegistry.ts](./src/audio/voice/VoiceAssetRegistry.ts) | Canonical `VoiceAssetManifestEntry` lookup by line ID / asset ID, text revision matching, playable URL resolution (`MISSING` vs `READY`/`PROVISIONAL`) |
| **LRU Loader & Decoder** | [VoiceAssetLoader.ts](./src/audio/voice/VoiceAssetLoader.ts) | `24 MB` (`DEFAULT_MAX_DECODED_BYTES`) decoded `AudioBuffer` LRU cache, concurrent fetch deduplication, active-playback pinning, negative caching of missing/404 assets |
| **Playback Controller** | [VoicePlaybackController.ts](./src/audio/voice/VoicePlaybackController.ts) | Single-channel speech playback into `DIALOGUE` bus, per-character `BiquadFilter` EQ chain, monotonic cancellation tokens blocking stale async starts, true pause/resume offset continuation via fresh `AudioBufferSourceNode`s |
| **Preload Manager** | [VoicePreloadManager.ts](./src/audio/voice/VoicePreloadManager.ts) | Proactive chapter/upcoming-line preload hooks |
| **Ducking Controller** | [DialogueDuckingController.ts](./src/audio/voice/DialogueDuckingController.ts) | Smooth non-stacking `AudioMixer` ducking (`SFX: 0.71` / ~`-3 dB`, `AMBIENCE: 0.50` / ~`-6 dB`, `MUSIC: 0.40` / ~`-8 dB`); automatically skipped when muted, `master === 0`, `dialogue === 0`, `AudioContext` missing, or voice asset unavailable |
| **Coverage Validator** | [VoiceCoverageValidator.ts](./src/audio/voice/VoiceCoverageValidator.ts) | Enforces unique line IDs, unique normalized paths, `0` `NK-07` lines, FNV-1a revision matching, and commercial license verification before granting `READY` |
| **Voice Adapter** | [WebAudioVoiceAdapter.ts](./src/audio/WebAudioVoiceAdapter.ts) | Bridges `DialogueManager` (`VoicePlaybackAdapter`) with real decoded playback when playable assets exist while falling back transparently to subtitle timers when assets are `MISSING` |
| **Mixer & Event Bus** | [AudioMixer.ts](./src/audio/AudioMixer.ts), [TypedEventBus.ts](./src/core/TypedEventBus.ts), [AudioEventRouter.ts](./src/audio/AudioEventRouter.ts) | Added `sfxDuckerGain`, `ambienceDuckerGain`, `musicDuckerGain` and 9 typed `voice:*` + `audio:dialogueDuckingChanged` events; delegated ducking exclusively to `DialogueDuckingController` |

---

## 5. Narrative, Subtitle, Archive & UI Integration

- **Subtitles (`src/narrative/presentation/SubtitleController.ts`):** Synchronizes subtitle display timing cleanly with actual decoded voice duration when `voice:playbackStarted` reports `actualDurationSeconds`, while preserving full non-blocking text readability when voice files are missing or muted.
- **Pause / Checkpoint / Reset (`src/narrative/dialogue/DialogueManager.ts`, `src/core/GameEngine.ts`, `src/main.ts`):** Propagates `setPaused`, `boss:checkpointRestored`, and `campaign:reset` cleanly into `WebAudioVoiceAdapter` so paused voices resume from exact offset and restarts cancel stale audio tokens cleanly.
- **Archive Preview Controls (`src/narrative/presentation/ArchivePresentationController.ts`, `index.html`, `src/styles/main.css`):** Added Pause-menu Archive `#archive-play-btn` (`PLAY LOG`) and `#archive-stop-btn` (`STOP`) controls permitting `allowWhilePaused` voice log preview.
- **Ending Skip Cleanup (`src/narrative/presentation/EndingPresentationController.ts`):** Skipping straight to credits cleanly stops active ending voice playback and releases ducking.
- **Audio Settings Label (`index.html`):** Retains `(12B Pending)` indicator beside the `Dialogue` volume slider until commercial voice recordings are populated (`0 / 83 READY`).

---

## 6. Offline Production CLI & Licensing Audit

- **CLI Tooling ([scripts/voice/voice-pipeline.ts](./scripts/voice/voice-pipeline.ts), bundled to `scripts/voice/voice-pipeline.mjs`):**
  - `npm run voice:build-cli` — Bundles TypeScript CLI with Rolldown.
  - `npm run voice:manifest` — Validates all 83 lines, computes FNV-1a `rev_xxxxxxxx` checksums, scans `public/audio/voice/` + `audio-production/masters/asset-licenses.json`, and regenerates `docs/VOICE_ACTING_MANIFEST.csv`, `docs/VOICE_COVERAGE_REPORT.md`, and `audio-production/manifests/voice-runtime-manifest.json`.
  - `npm run voice:dry-run` — Filtered preview (`--character`, `--chapter`, `--line-id`) with zero disk writes.
  - `npm run voice:validate` — Enforces inventory integrity, license presence on `READY` files, and outputs live readiness counts.
- **Workstation Tool & License Audit ([docs/VOICE_ASSET_LICENSES.md](./docs/VOICE_ASSET_LICENSES.md), [docs/VOICE_PRODUCTION_WORKFLOW.md](./docs/VOICE_PRODUCTION_WORKFLOW.md)):**
  - **Installed:** `/usr/bin/say`, `/usr/bin/afconvert`, `python3` (`3.14`), `/opt/homebrew/bin/uv`.
  - **Missing:** `ffmpeg`, `piper`, `kokoro`, `sherpa-onnx`, `espeak-ng`, `coqui TTS`, `torch`, `onnxruntime`, `.onnx` weights.
  - **Policy Decision:** Apple macOS `say` voices remain excluded as non-distributable commercial game audio. All 7 character rows remain marked `UNASSIGNED_PENDING_SOURCE` / `UNRESOLVED_PENDING_SOURCE`.

---

## 7. Automated Verification & Bundle Metrics

All automated verification commands passed cleanly after the final code edit (`2026-11-29`):

1. **`npm run typecheck` (`tsc --noEmit`):** **Passed** (`0` TypeScript errors, exit code `0`).
2. **`npm run voice:validate`:** **Passed** (`exit 0`) — `[voice-pipeline] Validated 83 unique required voice assets: READY=0, PROVISIONAL=0, MISSING=83, STALE=0, INVALID=0 (0% commercial coverage).`
3. **`npm test` (`vitest run`):** **Passed** (`exit 0`) — **41 / 41 test files passed, 95 / 95 tests passed** (`0` failed, `0` skipped, duration `5.07s`), including new Phase 12B suites:
   - [VoiceProfilesManifestAndCoverage.test.ts](./tests/VoiceProfilesManifestAndCoverage.test.ts) (`2` tests): verifies canonical 83-line counts, all 7 voice profiles, `NK-07` exclusion, pronunciation map coverage, FNV-1a revision stability, and strict `READY` commercial-license gating.
   - [VoicePlaybackDuckingAndSyncIntegration.test.ts](./tests/VoicePlaybackDuckingAndSyncIntegration.test.ts) (`2` tests): verifies concurrent fetch deduplication, `24 MB` LRU eviction with pinned playing asset protection, cancellation tokens preventing stale async playback, smooth non-stacking ducking, pause/resume offset continuation with fresh `AudioBufferSourceNode`s, subtitle timing sync, Archive `allowWhilePaused` replay, and Ending skip cleanup.
4. **`npm run build` (`tsc --noEmit && vite build`):** **Passed** (`built in 233ms`, exit code `0`):
   - `189` modules transformed *(Phase 12A baseline: `182` modules; `+7` bundled modules)*
   - `dist/index.html`: `14.07 kB` | gzip `3.17 kB`
   - `dist/assets/index--rq0lu9g.css`: `16.00 kB` | gzip `3.89 kB`
   - `dist/assets/index-TbRELFun.js`: `5,561.22 kB` | gzip `1,962.35 kB` | map `9,496.90 kB` *(Phase 12A baseline: `5,543.60 kB` / `1,957.10 kB` gzip; delta `+17.62 kB` raw / `+5.25 kB` gzip)*

---

## 8. Release Blockers & Manual Verification Pending

1. **Primary Release Blocker (`0 / 83` Audio Files):** Commission authorized human voice actors **or** install a commercially cleared open-license offline TTS engine (e.g., Apache-2.0 Kokoro weights) + `ffmpeg`, place mono WAV masters in `audio-production/masters/<character>/`, record cleared license metadata in `audio-production/masters/asset-licenses.json`, encode `44.1 kHz` mono MP3 files into `public/audio/voice/<character>/<line-id-slug>.mp3`, update `Dialogue` HUD slider label (removing `(12B Pending)` once complete), and run `npm run voice:manifest && npm run voice:validate` until `READY=83, MISSING=0`.
2. **Manual Headless Browser Listening QA (Not Performed):** Live Web Audio `AudioContext.decodeAudioData` output, real-time EQ tonal balance, LUFS/true-peak mastering checks (`-18 to -16 LUFS`, `-1 dBTP`), and in-game pause/resume/archive UX require a graphical Chromium session once audio files are populated.
