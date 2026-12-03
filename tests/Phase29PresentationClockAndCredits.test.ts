import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AudioManager } from '../src/audio/AudioManager';
import type {
  AudioBackendBiquadFilterLike,
  AudioBackendBufferLike,
  AudioBackendBufferSourceLike,
  AudioBackendContextLike,
  AudioBackendGainNodeLike,
} from '../src/audio/AudioTypes';
import { MusicManager } from '../src/audio/music/MusicManager';
import { GameLoop } from '../src/core/GameLoop';
import { GameStateMachine } from '../src/core/GameStateMachine';
import { TimeManager } from '../src/core/TimeManager';
import { TypedEventBus, type EngineEventMap } from '../src/core/TypedEventBus';
import { NarrativeManager } from '../src/narrative/NarrativeManager';
import {
  CinematicCreditsController,
  type CinematicCreditsDom,
  type CreditsLaunchSource,
} from '../src/narrative/presentation/CinematicCreditsController';
import {
  EndingPresentationController,
  type EndingDomElements,
} from '../src/narrative/presentation/EndingPresentationController';
import { SubtitleController } from '../src/narrative/presentation/SubtitleController';
import {
  ALL_DIALOGUE_LINES,
  ALL_NARRATIVE_SEQUENCES,
  CANONICAL_ENDING_BEATS,
  RESEARCH_ARCHIVE_DEFINITIONS,
} from '../src/narrative/scripts/NarrativeConfig';

interface StubElement {
  tagName: string;
  textContent: string;
  className: string;
  disabled: boolean;
  dataset: Record<string, string>;
  style: Record<string, string>;
  children: StubElement[];
  focused: boolean;
  classList: {
    add: (...cls: string[]) => void;
    remove: (...cls: string[]) => void;
    toggle: (cls: string, force?: boolean) => boolean;
    contains: (cls: string) => boolean;
  };
  appendChild: (child: StubElement) => StubElement;
  replaceChildren: (...nodes: StubElement[]) => void;
  setAttribute: (k: string, v: string) => void;
  addEventListener: (ev: string, fn: (e: unknown) => void) => void;
  removeEventListener: (ev: string, fn: (e: unknown) => void) => void;
  getBoundingClientRect: () => { left: number; top: number; width: number; height: number };
  focus: () => void;
  click: () => void;
  dispatch: (ev: string, payload?: Record<string, unknown>) => void;
}

function makeStubEl(
  initialClasses: string[] = [],
  rect = { left: 0, top: 0, width: 1280, height: 720 },
  tagName = 'div',
): StubElement {
  const cls = new Set(initialClasses);
  const listeners = new Map<string, Set<(e: unknown) => void>>();
  const el: StubElement = {
    tagName: tagName.toUpperCase(),
    textContent: '',
    className: initialClasses.join(' '),
    disabled: false,
    dataset: {},
    style: {},
    children: [],
    focused: false,
    classList: {
      add: (...c: string[]) => c.forEach((k) => cls.add(k)),
      remove: (...c: string[]) => c.forEach((k) => cls.delete(k)),
      toggle: (c: string, force?: boolean) => {
        if (force === undefined) {
          if (cls.has(c)) {
            cls.delete(c);
            return false;
          }
          cls.add(c);
          return true;
        }
        if (force) cls.add(c);
        else cls.delete(c);
        return force;
      },
      contains: (c: string) => cls.has(c),
    },
    appendChild: (child: StubElement) => {
      el.children.push(child);
      return child;
    },
    replaceChildren: (...nodes: StubElement[]) => {
      el.children = [...nodes];
    },
    setAttribute: () => {},
    addEventListener: (ev: string, fn: (e: unknown) => void) => {
      let set = listeners.get(ev);
      if (!set) {
        set = new Set();
        listeners.set(ev, set);
      }
      set.add(fn);
    },
    removeEventListener: (ev: string, fn: (e: unknown) => void) => {
      listeners.get(ev)?.delete(fn);
    },
    getBoundingClientRect: () => ({ ...rect }),
    focus: () => {
      el.focused = true;
    },
    click: () => {
      el.dispatch('click', {});
    },
    dispatch: (ev: string, payload: Record<string, unknown> = {}) => {
      const event = {
        preventDefault: () => {},
        stopPropagation: () => {},
        target: el,
        ...payload,
      };
      for (const fn of listeners.get(ev) ?? []) {
        fn(event);
      }
    },
  };
  return el;
}

function createCinematicDom(viewport = { width: 1280, height: 720 }): {
  readonly dom: CinematicCreditsDom;
  readonly raw: Record<keyof CinematicCreditsDom, StubElement>;
} {
  const raw = {
    overlay: makeStubEl(['hidden'], { left: 0, top: 0, ...viewport }),
    curtain: makeStubEl(),
    titleStage: makeStubEl(['hidden']),
    titleMain: makeStubEl(),
    titleSub: makeStubEl(),
    titleTagline: makeStubEl(),
    scrollViewport: makeStubEl(['hidden'], { left: 0, top: 0, ...viewport }),
    scrollTrack: makeStubEl([], { left: 0, top: 0, width: 680, height: 1850 }),
    paginatedStage: makeStubEl(['hidden']),
    paginatedHeading: makeStubEl(),
    paginatedItems: makeStubEl(),
    paginatedProgress: makeStubEl(),
    devStage: makeStubEl(['hidden']),
    devHeading: makeStubEl(),
    devNamePrimary: makeStubEl(['cinematic-dev-name']),
    devNameSecondary: makeStubEl(['cinematic-dev-name']),
    closingStage: makeStubEl(['hidden']),
    closingHeading: makeStubEl(),
    closingSubheading: makeStubEl(),
    returnMenuBtn: makeStubEl([], { left: 0, top: 0, width: 220, height: 48 }, 'button'),
    controlsBar: makeStubEl(['hidden']),
    pauseBtn: makeStubEl([], { left: 0, top: 0, width: 100, height: 44 }, 'button'),
    skipBtn: makeStubEl([], { left: 0, top: 0, width: 120, height: 44 }, 'button'),
    prevPageBtn: makeStubEl(['hidden'], { left: 0, top: 0, width: 90, height: 44 }, 'button'),
    nextPageBtn: makeStubEl(['hidden'], { left: 0, top: 0, width: 90, height: 44 }, 'button'),
    pausedBadge: makeStubEl(['hidden']),
    keyHint: makeStubEl(),
  };
  return {
    dom: raw as unknown as CinematicCreditsDom,
    raw,
  };
}

function createMockAudioContext() {
  const createdSources: Array<{
    buffer: AudioBackendBufferLike | null;
    loop: boolean;
    loopStart?: number | undefined;
    loopEnd?: number | undefined;
    stopped: boolean;
    playbackRate: { value: number };
    onended: (() => void) | null;
    connect: () => void;
    disconnect: () => void;
    start: (when?: number, offset?: number) => void;
    stop: (when?: number) => void;
  }> = [];

  const makeParam = (initial = 0) => ({
    value: initial,
    setValueAtTime(v: number) {
      this.value = v;
    },
    setTargetAtTime(v: number) {
      this.value = v;
    },
    linearRampToValueAtTime(v: number) {
      this.value = v;
    },
  });

  const ctx: AudioBackendContextLike & {
    currentTime: number;
    state: AudioContextState;
    createdSources: typeof createdSources;
  } = {
    sampleRate: 44100,
    currentTime: 0,
    state: 'running',
    destination: { connect: () => {}, disconnect: () => {} },
    createdSources,
    resume: async () => {},
    suspend: async () => {},
    close: async () => {},
    createGain(): AudioBackendGainNodeLike {
      return { gain: makeParam(1), connect: () => {}, disconnect: () => {} };
    },
    createBiquadFilter(): AudioBackendBiquadFilterLike {
      return {
        type: 'lowpass',
        frequency: makeParam(20000),
        Q: makeParam(0.707),
        connect: () => {},
        disconnect: () => {},
      };
    },
    createDynamicsCompressor() {
      return {
        threshold: makeParam(-6),
        knee: makeParam(12),
        ratio: makeParam(4),
        attack: makeParam(0.005),
        release: makeParam(0.14),
        connect: () => {},
        disconnect: () => {},
      };
    },
    createPanner() {
      return {
        panningModel: 'equalpower',
        distanceModel: 'inverse',
        refDistance: 2,
        maxDistance: 40,
        rolloffFactor: 1,
        connect: () => {},
        disconnect: () => {},
      };
    },
    createBuffer(channels: number, length: number, sampleRate: number): AudioBackendBufferLike {
      const ch = Array.from({ length: channels }, () => new Float32Array(length));
      return { sampleRate, length, numberOfChannels: channels, getChannelData: (c) => ch[c]! };
    },
    createBufferSource(): AudioBackendBufferSourceLike {
      const s = {
        buffer: null as AudioBackendBufferLike | null,
        loop: false,
        loopStart: 0,
        loopEnd: 0,
        stopped: false,
        playbackRate: makeParam(1),
        onended: null as (() => void) | null,
        connect: () => {},
        disconnect: () => {},
        start() {},
        stop() {
          this.stopped = true;
        },
      };
      createdSources.push(s);
      return s;
    },
    listener: {},
  };

  return ctx;
}

/**
 * Mirrors GameEngine's real GameLoop + TimeManager + GameStateMachine + presentation clock wiring.
 * Never manually feeds positive deltas to CinematicCreditsController or EndingPresentationController —
 * all timing flows exclusively through GameLoop.tick(nowMs) and TimeManager.consumeFrame().
 */
async function createPresentationClockHarness(options?: {
  readonly viewport?: { width: number; height: number };
}) {
  const documentState = {
    hidden: false,
    listeners: new Map<string, Set<() => void>>(),
  };

  vi.stubGlobal('window', {
    innerWidth: options?.viewport?.width ?? 1280,
    innerHeight: options?.viewport?.height ?? 720,
    addEventListener: () => {},
    removeEventListener: () => {},
  });
  vi.stubGlobal('document', {
    get hidden() {
      return documentState.hidden;
    },
    createElement: (tag: string) => makeStubEl([], { left: 0, top: 0, width: 680, height: 120 }, tag),
    activeElement: null,
    addEventListener: (ev: string, fn: () => void) => {
      let set = documentState.listeners.get(ev);
      if (!set) {
        set = new Set();
        documentState.listeners.set(ev, set);
      }
      set.add(fn);
    },
    removeEventListener: (ev: string, fn: () => void) => {
      documentState.listeners.get(ev)?.delete(fn);
    },
  });

  const eventBus = new TypedEventBus<EngineEventMap>();
  const stateMachine = new GameStateMachine('BOOT', eventBus);
  const timeManager = new TimeManager({ fixedDt: 1 / 60, maxFrameDelta: 0.05, maxSubStepsPerFrame: 4 });

  const mainMenuOverlay = makeStubEl();
  const hud = makeStubEl(['hidden']);
  const completeOverlay = makeStubEl(['hidden']);
  const titleCreditsBtn = makeStubEl([], { left: 0, top: 0, width: 160, height: 44 }, 'button');

  const { dom: creditsDom, raw: creditsRaw } = createCinematicDom(options?.viewport);
  const endingDomRaw = {
    eyebrow: makeStubEl(),
    title: makeStubEl(),
    body: makeStubEl(),
    beatProgress: makeStubEl(),
    storyStage: makeStubEl(),
    creditsStage: makeStubEl(['hidden']),
    creditsContent: makeStubEl(),
    nextButton: makeStubEl([], { left: 0, top: 0, width: 140, height: 44 }, 'button'),
    skipButton: makeStubEl([], { left: 0, top: 0, width: 140, height: 44 }, 'button'),
    replayButton: makeStubEl(['hidden'], { left: 0, top: 0, width: 140, height: 44 }, 'button'),
  };
  const subtitleDomRaw = {
    container: makeStubEl(['hidden']),
    channelBadge: makeStubEl(),
    speakerLabel: makeStubEl(),
    textBody: makeStubEl(),
  };

  const audioCtx = createMockAudioContext();
  const audioManager = new AudioManager({
    eventBus,
    backendFactory: { createContext: () => audioCtx },
  });
  await audioManager.initialize();

  const musicManager = new MusicManager({
    eventBus,
    audioManager,
    fetchFn: async () => new ArrayBuffer(32),
    decodeFn: async (ctx) => ctx.createBuffer(2, 44100 * 4, 44100),
  });

  const narrativeManager = new NarrativeManager({
    eventBus,
    lines: ALL_DIALOGUE_LINES,
    sequences: ALL_NARRATIVE_SEQUENCES,
    archives: RESEARCH_ARCHIVE_DEFINITIONS,
    endingBeats: CANONICAL_ENDING_BEATS,
  });
  narrativeManager.init('phase29-session');

  const subtitleController = new SubtitleController(eventBus, {
    container: subtitleDomRaw.container as unknown as HTMLElement,
    channelBadge: subtitleDomRaw.channelBadge as unknown as HTMLElement,
    speakerLabel: subtitleDomRaw.speakerLabel as unknown as HTMLElement,
    textBody: subtitleDomRaw.textBody as unknown as HTMLElement,
  });

  const onPhysicsStep = vi.fn();
  const onCreditsCompleted = vi.fn();
  const onReturnToMainMenu = vi.fn();
  const observedRenderFrames: Array<{
    alpha: number;
    frameDelta: number;
    presentationDelta: number;
  }> = [];

  const handleReturn = (source: CreditsLaunchSource) => {
    onReturnToMainMenu(source);
    if (source === 'CAMPAIGN_COMPLETION') {
      credits.resetCampaignTrigger();
      endingPresentation.reset();
      if (stateMachine.canTransition('READY')) {
        stateMachine.transition('READY');
      }
      mainMenuOverlay.classList.remove('hidden');
      completeOverlay.classList.add('hidden');
      return;
    }
    musicManager.resetFull();
    audioManager.setGameplayPaused(stateMachine.state === 'READY');
    musicManager.setPaused(stateMachine.state === 'READY');
    mainMenuOverlay.classList.remove('hidden');
  };

  const credits = new CinematicCreditsController(eventBus, creditsDom, {
    onPauseStateChanged: (paused) => musicManager.setPaused(paused),
    onCreditsCompleted: (info) => {
      onCreditsCompleted(info);
      musicManager.fadeOutEndingMusic(3.0);
    },
    onReturnToMainMenu: handleReturn,
  });

  const launchCredits = (source: CreditsLaunchSource): boolean => {
    if (!credits.start({ source })) {
      return false;
    }
    mainMenuOverlay.classList.add('hidden');
    if (source === 'MAIN_MENU') {
      musicManager.startCreditsCue('main_menu_credits');
      void audioManager.resume();
    }
    return true;
  };

  const endingPresentation = new EndingPresentationController(
    eventBus,
    narrativeManager.getEndingBeats(),
    endingDomRaw as unknown as EndingDomElements,
    undefined,
    undefined,
    {
      canAutoAdvanceToCredits: () => !narrativeManager.getDialogueManager().isPlaying(),
      onCreditsRequested: () => {
        launchCredits('CAMPAIGN_COMPLETION');
      },
    },
  );

  // Mirror Main Menu CREDITS click handler
  titleCreditsBtn.addEventListener('click', () => {
    launchCredits('MAIN_MENU');
  });

  let wasDocumentHidden = false;

  const loop = new GameLoop(
    {
      onFixedUpdate: (fixedDt) => {
        onPhysicsStep(fixedDt);
      },
      onRender: (alpha, frameDelta, presentationDelta) => {
        observedRenderFrames.push({ alpha, frameDelta, presentationDelta });
        const isPlaying = stateMachine.isPlaying();
        if (isPlaying) {
          return;
        }

        const pausedByHiddenTab = typeof document !== 'undefined' && document.hidden;
        let safePresentationDelta = 0;
        if (pausedByHiddenTab) {
          wasDocumentHidden = true;
        } else if (wasDocumentHidden) {
          wasDocumentHidden = false;
        } else {
          safePresentationDelta = presentationDelta;
        }

        if (stateMachine.state === 'COMPLETED') {
          if (!pausedByHiddenTab) {
            narrativeManager.update(safePresentationDelta);
            subtitleController.update(safePresentationDelta);
            audioManager.update(safePresentationDelta);
            musicManager.update(safePresentationDelta);
          }
          endingPresentation.update(safePresentationDelta, pausedByHiddenTab);
        } else if (credits.isActive && !pausedByHiddenTab) {
          audioManager.update(safePresentationDelta);
          musicManager.update(safePresentationDelta);
        }

        if (credits.isActive) {
          credits.update(safePresentationDelta, pausedByHiddenTab);
          if (credits.getPhase() !== 'FADE_TO_BLACK') {
            completeOverlay.classList.add('hidden');
            hud.classList.add('hidden');
          }
        }
      },
      isPaused: () => !stateMachine.isPlaying(),
    },
    timeManager,
  );

  const handleVisibilityChange = () => {
    wasDocumentHidden = documentState.hidden;
    loop.resetClock();
    if (documentState.hidden && stateMachine.state === 'PLAYING' && stateMachine.canTransition('PAUSED')) {
      stateMachine.transition('PAUSED');
    }
  };
  document.addEventListener('visibilitychange', handleVisibilityChange);

  // Transition BOOT -> READY like GameEngine.init()
  stateMachine.transition('READY');
  narrativeManager.setPaused(true);
  audioManager.setGameplayPaused(true);
  musicManager.setPaused(true);

  let clockMs = 1000;
  // Initial baseline frame (sets lastTimestampMs = 1000)
  loop.tick(clockMs);

  const stepFrames = (count: number, stepMs = 16.6667): void => {
    for (let i = 0; i < count; i += 1) {
      clockMs += stepMs;
      loop.tick(clockMs);
    }
  };

  const setDocumentHidden = (hidden: boolean, dispatchEvent = true): void => {
    documentState.hidden = hidden;
    if (dispatchEvent) {
      for (const fn of documentState.listeners.get('visibilitychange') ?? []) {
        fn();
      }
    }
  };

  const advanceClockMs = (deltaMs: number): void => {
    clockMs += deltaMs;
    loop.tick(clockMs);
  };

  const enterCompletedState = (): void => {
    if (stateMachine.state === 'READY') {
      stateMachine.transition('PLAYING');
    }
    stateMachine.transition('COMPLETED');
    narrativeManager.setPaused(false);
    audioManager.setGameplayPaused(false);
    musicManager.setPaused(false);
    completeOverlay.classList.remove('hidden');
    eventBus.emit('game:completed', {
      bossId: 'axon',
      collectedCores: ['sentinel-core', 'mason-core', 'paradox-core'],
      iterationComplete: true,
    });
    eventBus.emit('campaign:completed', {
      sessionId: 'phase29-session',
      completedChapters: ['prologue', 'chapter-01', 'chapter-02', 'chapter-03', 'chapter-04'],
      collectedCores: ['sentinel-core', 'mason-core', 'paradox-core'],
    });
    endingPresentation.start();
  };

  const dispose = (): void => {
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    endingPresentation.dispose();
    credits.dispose();
    subtitleController.dispose();
    narrativeManager.dispose();
    musicManager.dispose();
    audioManager.dispose();
  };

  return {
    eventBus,
    stateMachine,
    timeManager,
    loop,
    audioCtx,
    audioManager,
    musicManager,
    narrativeManager,
    endingPresentation,
    credits,
    creditsRaw,
    endingDomRaw,
    mainMenuOverlay,
    completeOverlay,
    hud,
    titleCreditsBtn,
    onPhysicsStep,
    onCreditsCompleted,
    onReturnToMainMenu,
    observedRenderFrames,
    launchCredits,
    stepFrames,
    advanceClockMs,
    setDocumentHidden,
    enterCompletedState,
    dispose,
  };
}

describe('Phase 29 — Presentation Clock Separation & Cinematic Credits Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('READY state: clicking Credits advances FADE_TO_BLACK -> TITLE_CARD -> full ~72s sequence with zero gameplay physics steps', async () => {
    const h = await createPresentationClockHarness();

    expect(h.stateMachine.state).toBe('READY');
    expect(h.stateMachine.isPlaying()).toBe(false);

    // Click CREDITS from the main menu
    h.titleCreditsBtn.click();
    expect(h.credits.isActive).toBe(true);
    expect(h.credits.getPhase()).toBe('FADE_TO_BLACK');
    expect(h.mainMenuOverlay.classList.contains('hidden')).toBe(true);
    expect(h.creditsRaw.overlay.classList.contains('hidden')).toBe(false);

    // Advance ~1.6s via actual GameLoop ticks (60fps -> ~96 frames)
    h.stepFrames(100, 16.6667);
    expect(h.credits.getPhase()).toBe('TITLE_CARD');
    expect(h.creditsRaw.titleStage.classList.contains('hidden')).toBe(false);
    expect(h.creditsRaw.titleMain.textContent).toBe('AXON');
    expect(h.creditsRaw.titleSub.textContent).toBe('THE LAST ITERATION');

    // Verify simulation delta stayed 0 while presentation delta was positive
    const recentFrame = h.observedRenderFrames[h.observedRenderFrames.length - 1]!;
    expect(recentFrame.frameDelta).toBe(0);
    expect(recentFrame.presentationDelta).toBeCloseTo(0.0166667, 4);

    // Advance past 6.5s TITLE_CARD -> SCROLLING
    h.stepFrames(400, 16.6667);
    expect(h.credits.getPhase()).toBe('SCROLLING');
    expect(h.creditsRaw.scrollViewport.classList.contains('hidden')).toBe(false);
    const yInitial = h.credits.getScrollYOffsetPx();
    h.stepFrames(60, 16.6667);
    expect(h.credits.getScrollYOffsetPx()).toBeLessThan(yInitial);

    // Advance through remainder of 52s scroll + 1.5s pre-reveal black -> DEV_REVEAL
    h.stepFrames(3200, 16.6667);
    expect(h.credits.getPhase()).toBe('DEV_REVEAL');
    expect(h.creditsRaw.devStage.classList.contains('hidden')).toBe(false);
    expect(h.creditsRaw.devHeading.textContent).toBe('DEVELOPED BY');
    expect(h.creditsRaw.devNamePrimary.textContent).toBe('Nafis Devtale');
    expect(h.creditsRaw.devNameSecondary.textContent).toBe('Keshiraj Dhamanse');
    expect(h.creditsRaw.devNamePrimary.className).toBe(h.creditsRaw.devNameSecondary.className);

    // Advance through 9.2s DEV_REVEAL -> CLOSING
    h.stepFrames(600, 16.6667);
    expect(h.credits.getPhase()).toBe('CLOSING');
    expect(h.creditsRaw.closingStage.classList.contains('hidden')).toBe(false);
    expect(h.creditsRaw.closingHeading.textContent).toBe('THANK YOU FOR PLAYING');
    expect(h.creditsRaw.returnMenuBtn.focused).toBe(true);
    expect(h.onCreditsCompleted).toHaveBeenCalledTimes(1);
    expect(h.onCreditsCompleted).toHaveBeenCalledWith({ source: 'MAIN_MENU', skipped: false });

    // Confirm nominal ~72s total elapsed and ZERO gameplay physics updates
    expect(h.credits.getTotalElapsedSeconds()).toBeGreaterThanOrEqual(70);
    expect(h.credits.getTotalElapsedSeconds()).toBeLessThanOrEqual(78);
    expect(h.onPhysicsStep).not.toHaveBeenCalled();
    expect(h.timeManager.simulationTime).toBe(0);
    expect(h.timeManager.fixedStepCount).toBe(0);
    expect(h.timeManager.elapsedRealTime).toBeGreaterThan(70);

    h.dispose();
  });

  it('COMPLETED state: advances ending dialogue, beats, music, and launches cinematic credits exactly once with zero physics updates', async () => {
    const h = await createPresentationClockHarness();
    const creditsStartedSpy = vi.fn();
    h.eventBus.on('credits:started', creditsStartedSpy);

    h.enterCompletedState();
    await new Promise((r) => setTimeout(r, 15));

    expect(h.stateMachine.state).toBe('COMPLETED');
    expect(h.endingPresentation.getPhase()).toBe('BEATS');
    expect(h.narrativeManager.getDialogueManager().isPlaying()).toBe(true);
    expect(h.musicManager.getCurrentState()).toBe('ENDING');
    expect(h.credits.isActive).toBe(false);

    // Drive ending beats + ending dialogue purely through GameLoop ticks while simulation is paused
    h.stepFrames(1200, 50); // 60s of real presentation time in 50ms ticks
    await new Promise((r) => setTimeout(r, 15));

    expect(h.narrativeManager.getDialogueManager().isPlaying()).toBe(false);
    expect(h.endingPresentation.getPhase()).toBe('CREDITS');
    expect(h.credits.isActive).toBe(true);
    expect(creditsStartedSpy).toHaveBeenCalledTimes(1);
    expect(h.musicManager.getCurrentState()).toBe('CREDITS');

    // Duplicate campaign-completion trigger is rejected strictly
    expect(h.launchCredits('CAMPAIGN_COMPLETION')).toBe(false);
    expect(creditsStartedSpy).toHaveBeenCalledTimes(1);

    // Continue ticking through credits to CLOSING
    h.stepFrames(1600, 50);
    expect(h.credits.getPhase()).toBe('CLOSING');
    expect(h.completeOverlay.classList.contains('hidden')).toBe(true);
    expect(h.onCreditsCompleted).toHaveBeenCalledTimes(1);
    expect(h.onCreditsCompleted).toHaveBeenCalledWith({
      source: 'CAMPAIGN_COMPLETION',
      skipped: false,
    });

    // Zero gameplay physics steps occurred during COMPLETED ending or credits
    expect(h.onPhysicsStep).not.toHaveBeenCalled();
    expect(h.timeManager.simulationTime).toBe(0);

    // Return to main menu transitions cleanly back to READY
    h.creditsRaw.returnMenuBtn.click();
    expect(h.credits.isActive).toBe(false);
    expect(h.stateMachine.state).toBe('READY');
    expect(h.mainMenuOverlay.classList.contains('hidden')).toBe(false);

    h.dispose();
  });

  it('supports independent pause/resume, skip, return-to-menu, and repeated Main Menu credits playback', async () => {
    const h = await createPresentationClockHarness();

    // First playback from Main Menu
    h.titleCreditsBtn.click();
    await new Promise((r) => setTimeout(r, 15));
    expect(h.musicManager.getCurrentState()).toBe('CREDITS');

    // Advance into SCROLLING via real GameLoop ticks
    h.stepFrames(220, 40); // 8.8s -> inside SCROLLING
    expect(h.credits.getPhase()).toBe('SCROLLING');
    const elapsedBeforePause = h.credits.getTotalElapsedSeconds();
    const scrollBeforePause = h.credits.getScrollYOffsetPx();

    // Pause credits independently while simulation remains paused
    h.creditsRaw.pauseBtn.click();
    expect(h.credits.isPaused).toBe(true);
    expect(h.creditsRaw.pausedBadge.classList.contains('hidden')).toBe(false);
    expect(h.musicManager.getActiveSourceCount()).toBe(0);

    // Ticking the loop while credits are paused must NOT advance credits or scroll
    h.stepFrames(120, 40);
    expect(h.credits.getTotalElapsedSeconds()).toBeCloseTo(elapsedBeforePause, 5);
    expect(h.credits.getScrollYOffsetPx()).toBeCloseTo(scrollBeforePause, 5);

    // Resume via keyboard Space and confirm playback advances again
    h.credits.handleKeyDown({ code: 'Space', preventDefault: () => {} } as KeyboardEvent);
    expect(h.credits.isPaused).toBe(false);
    expect(h.musicManager.getActiveSourceCount()).toBeGreaterThan(0);
    h.stepFrames(40, 40);
    expect(h.credits.getTotalElapsedSeconds()).toBeGreaterThan(elapsedBeforePause + 1.0);
    expect(h.credits.getScrollYOffsetPx()).toBeLessThan(scrollBeforePause);

    // Skip jumps directly to CLOSING and fades out ending music
    h.creditsRaw.skipBtn.click();
    expect(h.credits.getPhase()).toBe('CLOSING');
    expect(h.musicManager.getActiveCueId()).toBeNull();
    h.audioCtx.currentTime += 4.0;
    h.stepFrames(5, 40);
    expect(h.musicManager.getActiveSourceCount()).toBe(0);

    // Return to main menu
    h.creditsRaw.returnMenuBtn.click();
    expect(h.credits.isActive).toBe(false);
    expect(h.mainMenuOverlay.classList.contains('hidden')).toBe(false);
    expect(h.stateMachine.state).toBe('READY');

    // Second repeated playback from Main Menu works cleanly from FADE_TO_BLACK -> TITLE_CARD -> SCROLLING
    h.titleCreditsBtn.click();
    expect(h.credits.isActive).toBe(true);
    expect(h.credits.getPhase()).toBe('FADE_TO_BLACK');
    expect(h.credits.getTotalElapsedSeconds()).toBe(0);

    h.stepFrames(50, 40); // 2.0s -> TITLE_CARD
    expect(h.credits.getPhase()).toBe('TITLE_CARD');

    h.stepFrames(200, 40); // +8.0s -> SCROLLING
    expect(h.credits.getPhase()).toBe('SCROLLING');
    expect(h.onPhysicsStep).not.toHaveBeenCalled();

    // Returning and entering PLAYING runs normal fixed updates without paused-period backlog
    h.creditsRaw.skipBtn.click();
    h.creditsRaw.returnMenuBtn.click();
    h.stateMachine.transition('PLAYING');
    h.loop.resetClock();
    h.advanceClockMs(100); // baseline after resetClock -> 0 steps
    expect(h.onPhysicsStep).not.toHaveBeenCalled();
    h.advanceClockMs(20); // 20ms -> 1 fixed step at 60 Hz
    expect(h.onPhysicsStep).toHaveBeenCalledTimes(1);

    h.dispose();
  });

  it('prevents hidden-tab advancement and catch-up jumps on tab recovery (with or without visibilitychange)', async () => {
    const h = await createPresentationClockHarness();

    h.titleCreditsBtn.click();
    h.stepFrames(250, 40); // 10s -> inside SCROLLING
    expect(h.credits.getPhase()).toBe('SCROLLING');
    const elapsedBeforeHide = h.credits.getTotalElapsedSeconds();
    const scrollBeforeHide = h.credits.getScrollYOffsetPx();

    // Case 1: Real browser visibilitychange hide -> 30s hidden -> visibilitychange show
    h.setDocumentHidden(true, true);
    h.advanceClockMs(10_000);
    h.advanceClockMs(20_000);
    expect(h.credits.getTotalElapsedSeconds()).toBeCloseTo(elapsedBeforeHide, 5);
    expect(h.credits.getScrollYOffsetPx()).toBeCloseTo(scrollBeforeHide, 5);

    // Tab reopens after 30s -> first resumed frame produces ZERO catch-up jump
    h.setDocumentHidden(false, true);
    h.advanceClockMs(15_000);
    expect(h.credits.getTotalElapsedSeconds()).toBeCloseTo(elapsedBeforeHide, 5);

    // Next normal 20ms frame advances by exactly ~20ms
    h.advanceClockMs(20);
    expect(h.credits.getTotalElapsedSeconds()).toBeCloseTo(elapsedBeforeHide + 0.02, 4);

    // Case 2: Synthetic document.hidden toggle without visibilitychange event
    const elapsedBeforeSyntheticHide = h.credits.getTotalElapsedSeconds();
    h.setDocumentHidden(true, false);
    h.advanceClockMs(25_000);
    expect(h.credits.getTotalElapsedSeconds()).toBeCloseTo(elapsedBeforeSyntheticHide, 5);

    // Returning visible absorbs the recovery frame cleanly, then resumes normally
    h.setDocumentHidden(false, false);
    h.advanceClockMs(12_000);
    expect(h.credits.getTotalElapsedSeconds()).toBeCloseTo(elapsedBeforeSyntheticHide, 5);

    h.advanceClockMs(20);
    expect(h.credits.getTotalElapsedSeconds()).toBeCloseTo(elapsedBeforeSyntheticHide + 0.02, 4);
    expect(h.onPhysicsStep).not.toHaveBeenCalled();

    h.dispose();
  });

  it('reduced-motion paginated flow progresses cleanly under real GameLoop timing on desktop and mobile viewports', async () => {
    const h = await createPresentationClockHarness({ viewport: { width: 390, height: 844 } });

    h.credits.setReducedMotion(true);
    h.titleCreditsBtn.click();
    expect(h.credits.getPhase()).toBe('FADE_TO_BLACK');

    // 0.4s black fade -> TITLE_CARD
    h.stepFrames(15, 40); // 0.6s
    expect(h.credits.getPhase()).toBe('TITLE_CARD');

    // 6.5s title card -> PAGINATED page 0
    h.stepFrames(175, 40); // +7.0s
    expect(h.credits.getPhase()).toBe('PAGINATED');
    expect(h.credits.getPaginatedIndex()).toBe(0);
    expect(h.creditsRaw.paginatedStage.classList.contains('hidden')).toBe(false);

    // Auto-advances through page 0 -> page 1 after 5.5s via GameLoop ticks
    h.stepFrames(145, 40); // +5.8s
    expect(h.credits.getPaginatedIndex()).toBe(1);

    // Manual page navigation works alongside loop ticks
    h.creditsRaw.prevPageBtn.click();
    expect(h.credits.getPaginatedIndex()).toBe(0);
    const totalPages = h.credits.getPageCount();
    for (let i = 0; i < totalPages; i += 1) {
      h.creditsRaw.nextPageBtn.click();
    }
    expect(h.credits.getPhase()).toBe('PRE_REVEAL_BLACK');

    // 0.5s pre-reveal black -> DEV_REVEAL -> 9.2s -> CLOSING
    h.stepFrames(20, 40);
    expect(h.credits.getPhase()).toBe('DEV_REVEAL');
    h.stepFrames(250, 40);
    expect(h.credits.getPhase()).toBe('CLOSING');
    expect(h.onPhysicsStep).not.toHaveBeenCalled();

    h.dispose();
  });
});
