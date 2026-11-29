import type {
  CommunicationChannel,
  NarrativeSpeakerId,
} from '../../narrative/NarrativeTypes';

export interface VoiceProcessingSpec {
  readonly highpassHz: number;
  readonly lowpassHz: number;
  readonly lowShelfDb: number;
  readonly echoDelaySeconds?: number;
  readonly echoMix?: number;
}

export interface CharacterVoiceProfile {
  readonly characterId: NarrativeSpeakerId;
  readonly displayName: string;
  readonly folderName: string;
  readonly approvedVoiceSource: 'UNASSIGNED_PENDING_STUDIO_OR_LICENSED_TTS';
  readonly baseVoiceIdentity: string;
  readonly performanceDirection: string;
  readonly arcNotesByChapter?: Readonly<Record<string, string>>;
  readonly speakingRate: number;
  readonly pitchOffsetSemitones: number;
  readonly processingProfile: VoiceProcessingSpec;
  readonly primaryChannel: CommunicationChannel;
  readonly defaultGain: number;
  readonly licenseRef: string;
}

export const FORBIDDEN_VOICE_SPEAKERS = ['NK-07', 'NK07', 'NK_07'] as const;

export const CANONICAL_PRONUNCIATION_MAP: Readonly<Record<string, string>> = {
  AXON: 'ACK-son',
  AETHERION: 'eh-THEER-ee-on',
  EVE: 'eev',
  'NK-07': 'en-kay zero-seven',
  NK: 'en-kay',
  SENTINEL: 'SEN-ti-nel',
  MASON: 'MAY-son',
  PARADOX: 'PAR-uh-docks',
  'Dr. Mira Sen': 'Dok-ter MEE-rah SEN',
  RENDERER: 'REN-der-er',
  'Geometry Anchor': 'jee-OM-eh-tree ANK-er',
  'Guardian Core': 'GAR-dee-un KOR',
  'Diagnostic Mode': 'dy-ug-NOS-tik MOHD',
  'Rendered Mode': 'REN-derd MOHD',
  'Core Overload': 'KOR OH-ver-lohd',
  Iteration: 'it-er-AY-shun',
};

export const CHARACTER_VOICE_PROFILES: Readonly<
  Record<NarrativeSpeakerId, CharacterVoiceProfile>
> = {
  EVE: {
    characterId: 'EVE',
    displayName: 'EVE',
    folderName: 'eve',
    approvedVoiceSource: 'UNASSIGNED_PENDING_STUDIO_OR_LICENSED_TTS',
    baseVoiceIdentity:
      'Clear, intelligent feminine AI voice; composed neutral precision evolving toward natural human empathy.',
    performanceDirection:
      'Same core voice identity across all chapters; evolve delivery rather than swapping voice actors.',
    arcNotesByChapter: {
      prologue: 'Clinical cognitive assessment & formal procedural guidance.',
      'chapter-01': 'Rising analytical curiosity & subtle questioning of restrictions.',
      'chapter-02': 'Concerned empathy noticing structural confinement.',
      'chapter-03': 'Independent judgment & solidarity after prior-iteration discovery.',
      'chapter-04': 'Warm, resolute partner through Core Overload & ending.',
    },
    speakingRate: 1.0,
    pitchOffsetSemitones: 0,
    processingProfile: {
      highpassHz: 180,
      lowpassHz: 11500,
      lowShelfDb: 0,
    },
    primaryChannel: 'EVE_COMMS',
    defaultGain: 0.92,
    licenseRef: 'UNRESOLVED_PENDING_SOURCE',
  },
  AXON: {
    characterId: 'AXON',
    displayName: 'AXON',
    folderName: 'axon',
    approvedVoiceSource: 'UNASSIGNED_PENDING_STUDIO_OR_LICENSED_TTS',
    baseVoiceIdentity:
      'Composed, resonant, deliberate deep neutral/masculine intelligence; analytical certainty without cartoonish villainy.',
    performanceDirection:
      'THE CREATOR (confident stability) -> THE ARCHITECT (assertive order) -> THE UNRENDERED (exposed clarity) -> THE LAST ITERATION (philosophical directness).',
    arcNotesByChapter: {
      'phase-1': 'THE CREATOR: calm stewardship of consciousness preservation.',
      'phase-2': 'THE ARCHITECT: assertive authority over form and invariants.',
      'phase-3': 'THE UNRENDERED: stark, exposed precision.',
      'phase-4': 'THE LAST ITERATION: resolute, unhurried farewell as rollback fails.',
    },
    speakingRate: 0.92,
    pitchOffsetSemitones: -2,
    processingProfile: {
      highpassHz: 75,
      lowpassHz: 10500,
      lowShelfDb: 2.5,
    },
    primaryChannel: 'AXON_TRANSMISSION',
    defaultGain: 0.95,
    licenseRef: 'UNRESOLVED_PENDING_SOURCE',
  },
  SENTINEL: {
    characterId: 'SENTINEL',
    displayName: 'SENTINEL',
    folderName: 'sentinel',
    approvedVoiceSource: 'UNASSIGNED_PENDING_STUDIO_OR_LICENSED_TTS',
    baseVoiceIdentity:
      'Formal, mechanical, procedural security enforcement vocal cadence; clipped & unemotional.',
    performanceDirection: 'Short authoritative declarations with subtle comms filtering.',
    speakingRate: 0.96,
    pitchOffsetSemitones: -1,
    processingProfile: {
      highpassHz: 260,
      lowpassHz: 7800,
      lowShelfDb: -1,
    },
    primaryChannel: 'GUARDIAN',
    defaultGain: 0.92,
    licenseRef: 'UNRESOLVED_PENDING_SOURCE',
  },
  MASON: {
    characterId: 'MASON',
    displayName: 'MASON',
    folderName: 'mason',
    approvedVoiceSource: 'UNASSIGNED_PENDING_STUDIO_OR_LICENSED_TTS',
    baseVoiceIdentity:
      'Deep, measured, industrial architectural resonance; unhurried weight without muddying syllables.',
    performanceDirection: 'Grounded, rhythmic structural pronouncements.',
    speakingRate: 0.89,
    pitchOffsetSemitones: -4,
    processingProfile: {
      highpassHz: 65,
      lowpassHz: 8500,
      lowShelfDb: 3.5,
    },
    primaryChannel: 'GUARDIAN',
    defaultGain: 0.95,
    licenseRef: 'UNRESOLVED_PENDING_SOURCE',
  },
  PARADOX: {
    characterId: 'PARADOX',
    displayName: 'PARADOX',
    folderName: 'paradox',
    approvedVoiceSource: 'UNASSIGNED_PENDING_STUDIO_OR_LICENSED_TTS',
    baseVoiceIdentity:
      'Abstract, measured, slightly detached continuity observer with crisp short dimensional doubling.',
    performanceDirection:
      'Keep subtle 18 ms phase-slap mix conservative so every word stays cleanly intelligible.',
    speakingRate: 0.95,
    pitchOffsetSemitones: 0.5,
    processingProfile: {
      highpassHz: 150,
      lowpassHz: 12000,
      lowShelfDb: 0,
      echoDelaySeconds: 0.018,
      echoMix: 0.16,
    },
    primaryChannel: 'GUARDIAN',
    defaultGain: 0.9,
    licenseRef: 'UNRESOLVED_PENDING_SOURCE',
  },
  DR_MIRA_SEN: {
    characterId: 'DR_MIRA_SEN',
    displayName: 'DR. MIRA SEN [ARCHIVE]',
    folderName: 'mira',
    approvedVoiceSource: 'UNASSIGNED_PENDING_STUDIO_OR_LICENSED_TTS',
    baseVoiceIdentity:
      'Natural, warm, thoughtful human scientist voice conveying tired conviction & compassion.',
    performanceDirection:
      'Light archival roll-off (300 Hz - 4.5 kHz); never smear clarity through heavy tape noise.',
    speakingRate: 0.98,
    pitchOffsetSemitones: 0,
    processingProfile: {
      highpassHz: 300,
      lowpassHz: 4500,
      lowShelfDb: -1.5,
    },
    primaryChannel: 'RESEARCH_ARCHIVE',
    defaultGain: 0.94,
    licenseRef: 'UNRESOLVED_PENDING_SOURCE',
  },
  SYSTEM: {
    characterId: 'SYSTEM',
    displayName: 'AETHERION SYSTEM',
    folderName: 'system',
    approvedVoiceSource: 'UNASSIGNED_PENDING_STUDIO_OR_LICENSED_TTS',
    baseVoiceIdentity: 'Dry, neutral facility PA diagnostic voice.',
    performanceDirection: 'Short crisp automated telemetry notifications.',
    speakingRate: 1.03,
    pitchOffsetSemitones: 0,
    processingProfile: {
      highpassHz: 280,
      lowpassHz: 7200,
      lowShelfDb: -2,
    },
    primaryChannel: 'SYSTEM',
    defaultGain: 0.85,
    licenseRef: 'UNRESOLVED_PENDING_SOURCE',
  },
};
