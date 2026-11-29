# AXON: THE LAST ITERATION — Voice Asset Licensing & Provenance Audit

**Phase:** `12B — Character Voice Acting`  
**Audit Date:** `2026-11-29`  
**Commercial Readiness Status:** **PARTIAL (`0 / 83 READY`, `83 MISSING` — Kokoro-82M v1.0 installed & verified; awaiting final character audition approval before batch generation)**

---

## 1. Verified Offline Production Toolchain & Integrity

| Component | Version / Revision | License | Scope / Notes |
| :--- | :--- | :--- | :--- |
| **Model Weights (`hexgrad/Kokoro-82M`)** | `v1.0` (HF commit `f3ff3571791e39611d31c381e3a41a3af07b4987`, `kokoro-v1_0.pth` `327,212,226` bytes, SHA256 `496dba118d1a58f5f3db2efc88dbdc216e0483fc89fe6e47ee1f2c53f18ad1e4`) | **Apache-2.0** | Commercial use, modification, and redistribution permitted. Stored locally in gitignored `audio-production/models/Kokoro-82M/`. |
| **`kokoro` Python package** | `0.9.4` | **Apache-2.0** | Isolated in `audio-production/.venv-voice` (Python `3.12.16`). |
| **`misaki` G2P library** | `0.9.4` | **Apache-2.0** | English lexicon + IPA override frontend (`[word](/ipa/)`). |
| **`spacy` + `en_core_web_sm`** | `3.8.18` / `3.8.0` | **MIT** | English POS tagging for `misaki[en]`. |
| **`torch`, `soundfile`, `numpy`, `huggingface-hub`, `transformers`** | Pinned in `scripts/voice/requirements-voice.lock.txt` (`torch==2.15.0`, `soundfile==0.14.0`, `numpy==2.5.5`, `huggingface-hub==2.5.0`, `transformers==5.24.1`) | **Apache-2.0 / BSD-3-Clause / MIT** | Offline synthesis & WAV I/O only. |
| **`espeak-ng` + `phonemizer-fork`** | `1.52.0` (Homebrew) / `3.3.2` | **GPL-3.0** | **Offline build-workstation G2P OOD fallback only.** Never linked into or shipped inside `public/` or `dist/`. |
| **`ffmpeg` + `lame`** | `9.1` / `4.0` (Homebrew) | **LGPL / GPL** | **Offline build-workstation mastering & MP3 encoding only.** Never bundled into the game client. |

### Voice-Pack Provenance & Training Acknowledgements (`hexgrad/Kokoro-82M` `README.md` & `VOICES.md`)
- Kokoro-82M v1.0 was trained exclusively on permissive / non-copyrighted audio (public domain, Apache/MIT datasets, and synthetic audio under U.S. Copyright Office guidance; zero open-TTS clones or custom voice clones).
- All 14 auditioned English voice tensors (`af_heart`, `af_bella`, `bm_george`, `am_michael`, `am_fenrir`, `bm_daniel`, `am_onyx`, `bm_lewis`, `bm_fable`, `am_puck`, `bf_emma`, `af_sarah`, `af_kore`, `af_alloy`) were verified against their official `VOICES.md` SHA256 prefixes and carry no per-voice `CC BY` restriction.
- For completeness, Kokoro v1.0's multilingual training acknowledgements in `README.md` list two non-English CC BY datasets (`Koniwa tnc` CC BY 3.0 Japanese, `SIWIS` CC BY 4.0 French), retained here for transparent provenance.
- Apple macOS `/usr/bin/say` voices remain strictly excluded from production assets.

---

## 2. Character Audition Candidates (Awaiting Approval Prior to Batch Production)

| Profile ID | Display Name | Candidate A | Candidate B | Production Status | Required Lines |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `EVE` | EVE | `af_heart` (Grade A, SHA256 `0ab5709b`) | `af_bella` (Grade A-, SHA256 `8cb64e02`) | Audition Ready (Early + Late) | `39` |
| `AXON` | AXON | `bm_george` (Grade C, SHA256 `f1bc8122`) | `am_michael` (Grade C+, SHA256 `9a443b79`) | Audition Ready (Philosophical + Phase 4) | `10` |
| `SENTINEL` | SENTINEL | `am_fenrir` (Grade C+, SHA256 `98e507ec`) | `bm_daniel` (Grade D, SHA256 `fc3fce4e`) | Audition Ready | `6` |
| `MASON` | MASON | `am_onyx` (Grade D, SHA256 `e8452be1`) | `bm_lewis` (Grade D+, SHA256 `b5204750`) | Audition Ready | `6` |
| `PARADOX` | PARADOX | `bm_fable` (Grade C, SHA256 `d44935f3`) | `am_puck` (Grade C+, SHA256 `dd1d8973`) | Audition Ready | `6` |
| `DR_MIRA_SEN` | DR. MIRA SEN [ARCHIVE] | `bf_emma` (Grade B-, SHA256 `d0a423de`) | `af_sarah` (Grade C+, SHA256 `49bd364e`) | Audition Ready | `9` |
| `SYSTEM` | AETHERION SYSTEM | `af_kore` (Grade C+, SHA256 `8bfbc512`) | `af_alloy` (Grade C, SHA256 `6d877149`) | Audition Ready | `7` |

*(Plus `NK-07`: strictly silent protagonist — `0` required lines, exempt from voice recording.)*

---

## 3. Release Completion Gate
1. Listen to `audio-production/previews/index.html` and approve final base voice IDs for all 7 speaking characters.
2. Run offline batch production for all 83 missing runtime MP3s into `public/audio/voice/<character>/<line-id-slug>.mp3`, populate `audio-production/masters/asset-licenses.json` with exact per-file provenance, and pass strict release validation (`READY=83, MISSING=0, STALE=0, INVALID=0, PROVISIONAL=0`).
