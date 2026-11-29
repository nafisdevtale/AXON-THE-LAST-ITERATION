# AXON: THE LAST ITERATION — Offline Voice Production Workflow

**Phase:** `12B — Character Voice Acting`  
**Pipeline CLI:** `scripts/voice/voice-pipeline.ts` (bundled to `scripts/voice/voice-pipeline.mjs`)

---

## 1. Directory Layout

```text
public/audio/voice/             # Runtime deployed compressed assets (served via Vite /audio/voice/...)
├── eve/                        # e.g., eve-prologue-boot-002.mp3
├── axon/                       # e.g., axon-ch04-phase1-001.mp3
├── sentinel/
├── mason/
├── paradox/
├── mira/
└── system/

audio-production/               # Offline working tree (outside public/ JS bundle)
├── manifests/                  # Generated voice-runtime-manifest.json
├── masters/                    # Lossless WAV studio/TTS masters + asset-licenses.json
├── previews/                   # Representative sample checks prior to batch runs
├── processing/                 # Intermediate EQ / loudness normalization scratch outputs
└── reports/                    # voice-coverage-report.json
```

---

## 2. NPM Pipeline Commands

- **`npm run voice:manifest`** — Validates canonical script lock (`ALL_DIALOGUE_LINES`), hashes every line with `computeDialogueTextRevision`, scans `public/audio/voice/` + sidecar license metadata, updates `docs/VOICE_ACTING_MANIFEST.csv`, `docs/VOICE_COVERAGE_REPORT.md`, and `audio-production/manifests/voice-runtime-manifest.json`.
- **`npm run voice:dry-run`** — Previews filtered targets without writing files (supports `--character <ID>`, `--chapter <chapterId>`, `--line-id <id>`).
- **`npm run voice:validate`** — Strict integrity check verifying unique IDs, unique file paths, 0 `NK-07` spoken entries, license presence on `READY` entries, and accurate `READY`/`PROVISIONAL`/`MISSING`/`STALE`/`INVALID` breakdown.

---

## 3. Incremental Ingestion & Re-Encoding Targets
- **Master Format:** Mono PCM WAV, `44.1 kHz` or `48 kHz`.
- **Target Loudness / Peak:** Approximately `-18 to -16 LUFS` for sustained clips (RMS/peak verified on short callouts), `-1 dBTP` conservative ceiling, smooth fade-in/fade-out edges.
- **Runtime Format:** Mono MP3 (`128 kbps` or equivalent CBR) under `public/audio/voice/<character>/<line-id-slug>.mp3` decoded asynchronously through Web Audio `AudioContext.decodeAudioData`.
- **Change Detection:** Editing any single script line alters its `rev_xxxxxxxx` FNV-1a hash; only affected lines flag `STALE` without forcing re-recording of untouched assets.
