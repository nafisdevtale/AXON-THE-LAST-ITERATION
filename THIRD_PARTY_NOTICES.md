# Third-Party Notices & Asset Attributions — AXON: THE LAST ITERATION

**Release Candidate:** `v1.0.0-rc.1`  
**Audit Date:** `2026-11-29`

> **Project Source-Code License Notice:** No open-source license file (`LICENSE`) has been chosen yet for the AXON project source code. All original source code, narrative scripts, and original procedural music compositions remain **All Rights Reserved by the repository author (`nafisdevtale`)** until an explicit license is approved by the project owner.

---

## 1. Distributed Runtime Libraries (Included in `dist/`)

### Three.js (`three` v0.187.0)
- **License:** MIT License
- **Copyright:** Copyright © 2010–2026 three.js authors
- **Homepage:** https://threejs.org/
- **Usage:** WebGL 3D scene rendering, procedural geometry, PBR materials, lighting, and CanvasTexture pipeline.

### Rapier 3D Physics (`@dimforge/rapier3d-compat` v0.21.0)
- **License:** Apache License 2.0
- **Copyright:** Copyright © Dimforge contributors
- **Homepage:** https://rapier.rs/
- **Usage:** Client-side WebAssembly 3D collision detection, raycasting, and KinematicCharacterController physics.

---

## 2. Distributed Runtime Audio Assets (Included in `dist/audio/`)

### Character Voice Recordings (`dist/audio/voice/*.mp3` — 83 files)
- **Production Model:** `hexgrad/Kokoro-82M` v1.0 (Hugging Face commit `f3ff3571791e39611d31c381e3a41a3af07b4987`)
- **Model & Package License:** Apache License 2.0
- **Approved Voice Tensors:** `af_heart` (EVE), `bm_george` (AXON), `am_fenrir` (SENTINEL), `am_onyx` (MASON), `bm_fable` (PARADOX), `bf_emma` (DR_MIRA_SEN), `af_kore` (SYSTEM). `NK-07` is silent.
- **Provenance Notes:** Per `hexgrad/Kokoro-82M` `README.md` and `VOICES.md`, Kokoro-82M v1.0 was trained on permissive/non-copyrighted audio; upstream multilingual training acknowledgements note non-English CC BY datasets (`Koniwa tnc` CC BY 3.0 Japanese, `SIWIS` CC BY 4.0 French). Full per-file SHA256 ledger: `audio-production/masters/asset-licenses.json` and `docs/VOICE_ASSET_LICENSES.md`.
- **Important Legal Note:** No claim of exclusive copyright ownership is made over AI-synthesized audio output beyond applicable law; generated outputs are redistributed under the Apache-2.0 permissive terms of `hexgrad/Kokoro-82M` v1.0.

### Original Adaptive Soundtrack (`dist/audio/music/*.mp3` — 40 files)
- **Provenance:** 100% original note-event compositions (`audio-production/music/compositions/*.json`) rendered through original deterministic procedural DSP synthesis (`scripts/music/instrument_bank.py`). Zero external sample packs, third-party loops, or copyrighted tracks.
- **License Reference:** `ORIGINAL-AXON-PROCEDURAL-SCORE-V1` (full ledger in `audio-production/music/masters/asset-licenses.json` and `docs/MUSIC_ASSET_LICENSES.md`).

### Procedural Visuals, Textures, UI SVG & Procedural SFX (134 definitions)
- **Provenance:** 100% original runtime-generated TypeScript/Web Audio DSP waveforms, Three.js geometries, HTML5 CanvasTextures, and inline/static SVG brand icons. Zero third-party fonts (uses system font stack `Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`).

---

## 3. Build-Time & Offline Production Tools (NOT Distributed in `dist/` or Release ZIP)

The following tools are used strictly on the developer workstation or CI and are **never** linked into or packaged with the browser client:
- **TypeScript** (`7.0.2`, Apache-2.0), **Vite** (`8.4.0`, MIT), **Vitest** (`5.1.2`, MIT), **@types/three** (MIT).
- **Offline Voice/Music Toolchain:** Python `3.12.16` (PSF), `kokoro==0.9.4` (Apache-2.0), `misaki==0.9.4` (Apache-2.0), `spacy` (MIT), `torch` (BSD-3-Clause), `numpy` (BSD-3-Clause), `soundfile` (BSD-3-Clause), `espeak-ng` (GPL-3.0, offline workstation OOD fallback only), `ffmpeg` / `libmp3lame` (LGPL/GPL, offline workstation mastering & MP3 encoding only).
