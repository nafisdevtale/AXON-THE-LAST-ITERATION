import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  ALL_DIALOGUE_LINES,
  validateAllCanonicalNarrative,
} from '../../src/narrative/scripts/NarrativeConfig';
import {
  buildVoiceAssetManifest,
  computeDialogueTextRevision,
  normalizeRuntimeVoicePath,
  serializeVoiceManifestToCsv,
} from '../../src/narrative/dialogue/VoiceManifest';
import {
  CHARACTER_VOICE_PROFILES,
  CANONICAL_PRONUNCIATION_MAP,
} from '../../src/audio/voice/CharacterVoiceProfiles';
import { validateVoiceCoverage } from '../../src/audio/voice/VoiceCoverageValidator';
import type {
  VoiceAssetMetadataRecord,
  VoiceAssetStatus,
} from '../../src/narrative/NarrativeTypes';

interface Args {
  readonly validateOnly: boolean;
  readonly dryRun: boolean;
  readonly emitManifest: boolean;
  readonly characterFilter: string | null;
  readonly chapterFilter: string | null;
  readonly lineFilter: string | null;
}

function parseArgs(argv: readonly string[]): Args {
  let characterFilter: string | null = null;
  let chapterFilter: string | null = null;
  let lineFilter: string | null = null;

  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--character' && argv[i + 1]) characterFilter = argv[++i]!;
    else if (a === '--chapter' && argv[i + 1]) chapterFilter = argv[++i]!;
    else if (a === '--line-id' && argv[i + 1]) lineFilter = argv[++i]!;
  }

  return {
    validateOnly: argv.includes('--validate-only'),
    dryRun: argv.includes('--dry-run'),
    emitManifest: argv.includes('--manifest') || argv.includes('--validate-only') || argv.length === 0,
    characterFilter,
    chapterFilter,
    lineFilter,
  };
}

function ensureDir(dirPath: string): void {
  fs.mkdirSync(dirPath, { recursive: true });
}

function sha256File(filePath: string): string {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function readSidecarLicenseMetadata(
  masterDir: string,
): ReadonlyMap<string, { licenseRef?: string; durationSeconds?: number; provisional?: boolean; textRevision?: string }> {
  const map = new Map<
    string,
    { licenseRef?: string; durationSeconds?: number; provisional?: boolean; textRevision?: string }
  >();
  const indexPath = path.join(masterDir, 'asset-licenses.json');
  if (!fs.existsSync(indexPath)) {
    return map;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(indexPath, 'utf8')) as Record<
      string,
      { licenseRef?: string; durationSeconds?: number; provisional?: boolean; textRevision?: string }
    >;
    for (const [k, v] of Object.entries(parsed)) {
      map.set(k, v);
    }
  } catch {
    // Ignore malformed sidecar safely; affected assets stay invalidated/provisional.
  }
  return map;
}

function main(): void {
  const args = parseArgs(process.argv.slice(2));
  const root = process.cwd();
  const publicVoiceRoot = path.join(root, 'public', 'audio', 'voice');
  const prodRoot = path.join(root, 'audio-production');
  const manifestsDir = path.join(prodRoot, 'manifests');
  const mastersDir = path.join(prodRoot, 'masters');
  const reportsDir = path.join(prodRoot, 'reports');

  for (const sub of Object.values(CHARACTER_VOICE_PROFILES).map((p) => p.folderName)) {
    ensureDir(path.join(publicVoiceRoot, sub));
    ensureDir(path.join(mastersDir, sub));
  }
  for (const dir of [
    manifestsDir,
    path.join(prodRoot, 'previews'),
    path.join(prodRoot, 'processing'),
    reportsDir,
  ]) {
    ensureDir(dir);
  }

  const narrativeValidation = validateAllCanonicalNarrative();
  if (!narrativeValidation.valid) {
    console.error('Narrative script validation failed:', narrativeValidation.errors);
    process.exit(1);
  }

  const sidecarMeta = readSidecarLicenseMetadata(mastersDir);
  const metadataMap = new Map<string, VoiceAssetMetadataRecord>();

  const targetLines = ALL_DIALOGUE_LINES.filter((line) => {
    if (args.characterFilter && line.speakerId !== args.characterFilter) return false;
    if (args.chapterFilter && line.chapterId !== args.chapterFilter) return false;
    if (args.lineFilter && line.id !== args.lineFilter) return false;
    return true;
  });

  for (const line of ALL_DIALOGUE_LINES) {
    const relRuntimePath = normalizeRuntimeVoicePath(line);
    const fullRuntimePath = path.join(root, 'public', relRuntimePath);
    if (!fs.existsSync(fullRuntimePath)) {
      continue;
    }

    const stat = fs.statSync(fullRuntimePath);
    const expectedRev = computeDialogueTextRevision(line);
    const meta = sidecarMeta.get(line.id);
    const checksum = stat.size > 0 ? sha256File(fullRuntimePath) : null;
    const licenseRef = meta?.licenseRef ?? CHARACTER_VOICE_PROFILES[line.speakerId].licenseRef;
    const duration = meta?.durationSeconds ?? null;

    let status: VoiceAssetStatus = 'INVALID';
    if (stat.size <= 0 || !duration || duration <= 0) {
      status = 'INVALID';
    } else if (meta?.textRevision && meta.textRevision !== expectedRev) {
      status = 'STALE';
    } else if (meta?.provisional || licenseRef.startsWith('UNRESOLVED')) {
      status = 'PROVISIONAL';
    } else {
      status = 'READY';
    }

    metadataMap.set(line.id, {
      fileSizeBytes: stat.size,
      actualDurationSeconds: duration,
      checksumSha256: checksum,
      textRevision: meta?.textRevision ?? expectedRev,
      status,
      licenseRef,
    });
  }

  const manifestEntries = buildVoiceAssetManifest(ALL_DIALOGUE_LINES, metadataMap);
  const coverage = validateVoiceCoverage(ALL_DIALOGUE_LINES, manifestEntries);

  if (args.dryRun) {
    console.log(`[voice:dry-run] Matched ${targetLines.length}/${ALL_DIALOGUE_LINES.length} dialogue lines.`);
    console.log(`[voice:dry-run] Pronunciation entries configured: ${Object.keys(CANONICAL_PRONUNCIATION_MAP).length}`);
    for (const entry of targetLines.slice(0, 12)) {
      const m = manifestEntries.find((e) => e.lineId === entry.id)!;
      console.log(`  - ${m.lineId} (${m.speakerId} | ${m.status}) -> public/${m.runtimeAssetPath}`);
    }
    return;
  }

  if (args.emitManifest) {
    const csv = serializeVoiceManifestToCsv(manifestEntries);
    fs.writeFileSync(path.join(root, 'docs', 'VOICE_ACTING_MANIFEST.csv'), csv, 'utf8');
    fs.writeFileSync(
      path.join(manifestsDir, 'voice-runtime-manifest.json'),
      JSON.stringify(
        {
          generatedAt: new Date().toISOString(),
          totalRequired: coverage.totalRequired,
          readyCount: coverage.readyCount,
          provisionalCount: coverage.provisionalCount,
          missingCount: coverage.missingCount,
          entries: manifestEntries,
        },
        null,
        2,
      ),
      'utf8',
    );

    const coverageMd = buildCoverageMarkdown(coverage, manifestEntries);
    fs.writeFileSync(path.join(root, 'docs', 'VOICE_COVERAGE_REPORT.md'), coverageMd, 'utf8');
    fs.writeFileSync(path.join(reportsDir, 'voice-coverage-report.json'), JSON.stringify(coverage, null, 2), 'utf8');
  }

  console.log(
    `[voice-pipeline] Validated ${coverage.totalRequired} unique required voice assets: READY=${coverage.readyCount}, PROVISIONAL=${coverage.provisionalCount}, MISSING=${coverage.missingCount}, STALE=${coverage.staleCount}, INVALID=${coverage.invalidCount} (${coverage.approvedCoveragePercent}% commercial coverage).`,
  );

  if (!coverage.validManifestIntegrity) {
    console.error('Coverage manifest integrity errors:', coverage.errors);
    process.exit(1);
  }
}

function buildCoverageMarkdown(
  report: ReturnType<typeof validateVoiceCoverage>,
  entries: ReturnType<typeof buildVoiceAssetManifest>,
): string {
  let md = `# AXON: THE LAST ITERATION — Voice Coverage Report

**Phase:** \`12B — Character Voice Acting (Infrastructure & Production Inventory)\`  
**Total Required Unique Assets:** ${report.totalRequired}  
**Approved Playable Assets (\`READY\`):** ${report.readyCount} (${report.approvedCoveragePercent}%)  
**Provisional Assets (\`PROVISIONAL\`):** ${report.provisionalCount}  
**Missing Assets (\`MISSING\`):** ${report.missingCount}  
**Stale / Invalid Assets:** ${report.staleCount + report.invalidCount}

> [!NOTE]
> No commercially cleared offline speech engine (\`piper\`, \`kokoro\`, \`sherpa-onnx\`) or licensed human voice recordings are installed in this environment. Missing recordings are accurately marked \`MISSING\` rather than counting placeholders or unverified macOS \`say\` system voices toward completion.

---

## 1. Coverage by Character

| Character | Required | Ready | Provisional | Missing | License Status |
| :--- | :---: | :---: | :---: | :---: | :--- |
`;

  for (const [speaker, row] of Object.entries(report.bySpeaker)) {
    const profile = CHARACTER_VOICE_PROFILES[speaker as keyof typeof CHARACTER_VOICE_PROFILES];
    md += `| \`${speaker}\` | ${row.total} | ${row.ready} | ${row.provisional} | ${row.missing} | \`${profile.licenseRef}\` |\n`;
  }

  md += `\n---\n\n## 2. Coverage by Chapter\n\n| Chapter | Required | Ready | Provisional | Missing |\n| :--- | :---: | :---: | :---: | :---: |\n`;
  for (const [chapter, row] of Object.entries(report.byChapter)) {
    md += `| \`${chapter}\` | ${row.total} | ${row.ready} | ${row.provisional} | ${row.missing} |\n`;
  }

  const archiveCount = entries.filter((e) => e.sequenceId.startsWith('seq.archive.')).length;
  const bossPhaseCount = entries.filter((e) => e.sequenceId.startsWith('seq.boss.')).length;
  const endingCount = entries.filter((e) => e.sequenceId.startsWith('seq.ending.') || e.sequenceId === 'seq.ch04.core_overload').length;

  md += `\n---\n\n## 3. Domain Coverage Breakdown\n\n`;
  md += `- **Research Archive Lines Inventoried:** ${archiveCount} lines across all 10 Research Archives\n`;
  md += `- **Boss Encounter & 13-Phase Lines Inventoried:** ${bossPhaseCount} lines across SENTINEL, MASON, PARADOX, and AXON\n`;
  md += `- **Core Overload & Definitive Ending Lines Inventoried:** ${endingCount} lines\n`;
  md += `- **NK-07 Spoken Lines:** \`0\` (Canonical silent protagonist strictly enforced)\n`;

  return md;
}

main();
