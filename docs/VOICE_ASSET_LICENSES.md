# AXON: THE LAST ITERATION — Voice Asset Licensing & Provenance Audit

**Phase:** `12B — Character Voice Acting`  
**Audit Date:** `2026-11-29`  
**Commercial Readiness Status:** **BLOCKED / PARTIAL (`0 / 83 READY`, `83 MISSING`)**

---

## 1. Local Environment Audit (Verified Facts)

Automated inspection of this macOS development workstation identified:
- **Present:** `/usr/bin/say` (Apple macOS Speech Synthesis CLI), `/usr/bin/afconvert`, Python `3.14`, `/opt/homebrew/bin/uv`.
- **Absent:** `ffmpeg`, `piper`, `kokoro`, `sherpa-onnx`, `espeak`, `espeak-ng`, `coqui TTS`, `torch`, `onnxruntime`, and zero local `.onnx` voice models.
- **Commercial Asset Status:** No original human voice actor recordings or commercially cleared offline voice models exist in the repository (`public/audio/voice/` and `audio-production/masters/` contain zero audio recordings).

### Apple macOS `say` Voices Exclusion
Under Phase 12B canonical licensing policy:
- Proprietary macOS system TTS voices (`/usr/bin/say`) are **not** automatically licensed as final commercially distributable game assets and **were not** generated or committed as pretend final assets.

---

## 2. Character Voice Source Ledger

| Profile ID | Display Name | Source / Engine | Model / Actor | Output Usage Rights | Verification Status | Release Blocker |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `EVE` | EVE | `UNASSIGNED_PENDING_SOURCE` | None installed | Unknown — pending authorized human actor or cleared offline model | `UNRESOLVED_PENDING_SOURCE` | Yes (`39` lines) |
| `AXON` | AXON | `UNASSIGNED_PENDING_SOURCE` | None installed | Unknown — pending authorized human actor or cleared offline model | `UNRESOLVED_PENDING_SOURCE` | Yes (`10` lines) |
| `SENTINEL` | SENTINEL | `UNASSIGNED_PENDING_SOURCE` | None installed | Unknown — pending authorized human actor or cleared offline model | `UNRESOLVED_PENDING_SOURCE` | Yes (`6` lines) |
| `MASON` | MASON | `UNASSIGNED_PENDING_SOURCE` | None installed | Unknown — pending authorized human actor or cleared offline model | `UNRESOLVED_PENDING_SOURCE` | Yes (`6` lines) |
| `PARADOX` | PARADOX | `UNASSIGNED_PENDING_SOURCE` | None installed | Unknown — pending authorized human actor or cleared offline model | `UNRESOLVED_PENDING_SOURCE` | Yes (`6` lines) |
| `DR_MIRA_SEN` | DR. MIRA SEN [ARCHIVE] | `UNASSIGNED_PENDING_SOURCE` | None installed | Unknown — pending authorized human actor or cleared offline model | `UNRESOLVED_PENDING_SOURCE` | Yes (`9` lines) |
| `SYSTEM` | AETHERION SYSTEM | `UNASSIGNED_PENDING_SOURCE` | None installed | Unknown — pending authorized human actor or cleared offline model | `UNRESOLVED_PENDING_SOURCE` | Yes (`7` lines) |

*(Plus `NK-07`: strictly silent protagonist — `0` required lines, exempt from voice recording.)*

---

## 3. Recommended Resolution Path for Full Commercial Release
1. Commission original human voice actors under work-for-hire / game distribution release agreements, **OR** install an explicitly cleared open-license offline neural TTS model (e.g., Apache-2.0 licensed Kokoro weights or permissive CC0/MIT voice models) after verifying individual model-weight license terms.
2. Place approved lossless WAV masters in `audio-production/masters/<folder>/`, encode `44.1 kHz` mono MP3 runtime files into `public/audio/voice/<folder>/<line-id>.mp3`, record license grants in `audio-production/masters/asset-licenses.json` (matching schema read by `scripts/voice/voice-pipeline.ts`), and run `npm run voice:validate`.
