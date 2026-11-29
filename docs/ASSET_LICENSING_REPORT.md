# Final Asset Licensing & Provenance Audit Report — AXON: THE LAST ITERATION

**Release Candidate:** `v1.0.0-rc.1`  
**Audit Date:** `2026-11-29`  
**Redistribution Blockers Found:** **`0` (All distributed runtime assets cleared; project source-code license awaiting owner selection)**

---

## 1. Distributed Runtime Asset Audit Matrix

| Asset Class | Distributed in `dist/`? | Count | Provenance / License | Commercial Redistribution Cleared? | Evidence |
|---|---|---:|---|---|---|
| AXON TypeScript / HTML / CSS | Yes | Core bundle (`3` JS + `1` CSS + `1` HTML) | Original project source (License TBD by owner) | Owner decides source license | Repository source |
| `three` (`0.187.0`) | Yes (`vendor-three`) | 1 package | MIT | **YES** (notice included in `THIRD_PARTY_NOTICES.md`) | `package-lock.json` |
| `@dimforge/rapier3d-compat` (`0.21.0`) | Yes (`vendor-rapier`) | 1 package (WASM) | Apache-2.0 | **YES** (notice included in `THIRD_PARTY_NOTICES.md`) | `package-lock.json` |
| System UI Fonts | No external font files | 0 font files | Native OS font stack | **YES** (zero bundled fonts) | `src/styles/main.css` |
| Procedural Visuals, PBR CanvasTextures & SVG Icons | Yes (procedural + 2 SVGs) | 10 textures, 17 materials, 2 SVGs | 100% original procedural code & SVG | **YES** | `docs/VISUAL_ASSET_MANIFEST.md` |
| Procedural Sound Effects | Yes (synthesized at runtime) | 134 definitions | 100% original Web Audio DSP | **YES** | `docs/SOUND_EFFECTS_CATALOG.md` |
| Character Voice Recordings | Yes (`dist/audio/voice/`) | 83 MP3s | `hexgrad/Kokoro-82M v1.0` (Apache-2.0) | **YES** (`83/83 READY`, SHA256 verified) | `docs/VOICE_ASSET_LICENSES.md`, `npm run voice:validate:release` |
| Original Adaptive Soundtrack | Yes (`dist/audio/music/`) | 40 MP3s | 100% original procedural compositions (`ORIGINAL-AXON-PROCEDURAL-SCORE-V1`) | **YES** (`40/40 READY`, SHA256 verified) | `docs/MUSIC_ASSET_LICENSES.md`, `npm run music:validate:release` |

## 2. Offline Build-Time Tools Confirmed Excluded from Distribution
Confirmed absent from `dist/` and `release/axon-the-last-iteration-v1.0.0-rc.1-web.zip`:
- `audio-production/.venv-voice/` (Python virtualenv, PyTorch, Kokoro, Misaki, SpaCy)
- `audio-production/models/` (327 MB `kokoro-v1_0.pth` weights)
- `audio-production/masters/` & `audio-production/music/masters/` (raw WAV masters)
- `audio-production/previews/` & `audio-production/music/previews/` (preview studios)
- `espeak-ng` (GPL-3.0) and `ffmpeg`/`lame` (LGPL/GPL) — never linked or shipped.
- `node_modules/`, `.git/`, `.env*`, test files, and `.js.map` sourcemaps.

## 3. Dependency Vulnerability Audit Note
- `npm audit` against `https://registry.npmjs.org/` was attempted in the sandboxed environment and returned `ENOTFOUND` due to outbound network isolation.
- Only **2** runtime npm dependencies exist (`three@0.187.0` and `@dimforge/rapier3d-compat@0.21.0`). Running `npm audit --omit=dev` from a networked workstation prior to final `v1.0.0` publication is recorded in `docs/RELEASE_CHECKLIST.md`.
