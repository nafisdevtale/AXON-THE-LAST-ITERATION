# Development and repository maintenance

AXON's canonical development repository is [nafisdevtale/AXON-THE-LAST-ITERATION](https://github.com/nafisdevtale/AXON-THE-LAST-ITERATION). The production game is [here](https://axon-the-last-iteration-one.vercel.app/). Keep this repository the source of truth. This guide describes maintenance conventions; it does not grant a license to reuse the project.

## Working on the project

Use Node.js 22 and `npm ci`. Run `npm run dev` for development and `npm run build && npm run preview` for production preview. Keep changes focused and inspect the Git diff before committing. Work on a feature branch for risky changes. Never rewrite shared history or force-push main.

## Directory ownership

| Location | Responsibility |
| --- | --- |
| `src/core/` | State, event bus, fixed-step simulation and presentation clock |
| `src/player/`, `src/physics/` | Input, movement and collision |
| `src/reality/`, `src/anchors/`, `src/causality/` | Reality transitions, anchor state and persistent consequences |
| `src/campaign/`, `src/world/`, `src/puzzles/` | Campaign state, sectors, progression and checkpoints |
| `src/combat/`, `src/bosses/`, `src/enemies/`, `src/encounters/`, `src/weapons/`, `src/healing/`, `src/abilities/`, `src/gameplay/` | Gameplay domain systems |
| `src/render/`, `src/performance/` | Visual presentation, resource lifecycle and telemetry |
| `src/audio/`, `src/narrative/` | Audio, dialogue, subtitles and cinematics |
| `src/ui/`, `src/styles/` | Screen controllers, settings, HUD and design tokens |
| `public/` | Runtime assets and their established URLs |
| `audio-production/` | Offline source material, existing previews and provenance |
| `scripts/`, `tests/` | Tooling and regression coverage |
| `docs/`, `docs/history/` | Current guides and dated development records |

Do not move files for cosmetic reasons alone. Runtime asset paths, imports, script entry points, manifests and public documentation links are contracts. Use [the documentation index](docs/README.md) for navigation.

## Engineering standards

Keep simulation and presentation timing separate. Preserve authoritative collision and progression rules, shared input contracts, accessibility settings and deterministic checkpoints. Add regression coverage for confirmed defects. Avoid changing behavior in a documentation-only change.

## Validation before merging

Run typecheck, focused tests, the full test suite, the production build and release validation. For audio or asset changes, run the corresponding strict asset validator. For releases, run packaging and verify checksums. Use `git diff --check`. Review the [final acceptance checklist](docs/FINAL_ACCEPTANCE_REPORT.md) and record real browser/device results separately from automated tests.

## Repository hygiene

Keep `node_modules/`, `dist/`, `release/`, caches, credentials, local Vercel metadata and new generated audio working files out of Git. Preserve tracked runtime assets, production manifests, existing auditions and source records. Some generated CLI files are intentionally tracked in this baseline; do not remove them without checking the scripts and tests that consume them.

Update README, changelog and relevant guides when behavior or verified release metrics change. Label older audits as dated snapshots instead of rewriting their historical results. Keep version numbers consistent with package.json and never claim stable release readiness until manual acceptance has passed.

Use descriptive commits such as `fix(ui): resolve menu clipping`, `docs: update player guide` or `test: cover checkpoint restoration`.

## Release and attribution

See [deployment](docs/DEPLOYMENT_GUIDE.md), [release checklist](docs/RELEASE_CHECKLIST.md), [third-party notices](THIRD_PARTY_NOTICES.md) and [known limitations](docs/KNOWN_LIMITATIONS.md). Preserve developer credits, AI disclosure, audio provenance and license notices. No new source-code license is selected by this guide.
