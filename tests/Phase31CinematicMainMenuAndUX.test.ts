import * as THREE from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import indexHtml from '../index.html?raw';
import pkg from '../package.json';
import { TitleBackdropScene } from '../src/render/TitleBackdropScene';

interface NodeFsLike {
  readFileSync(p: string, encoding: 'utf8'): string;
}
interface NodeUrlLike {
  fileURLToPath(u: URL): string;
}
import {
  UIScreenController,
  type UIScreenDomElements,
} from '../src/ui/UIScreenController';
import { UserSettingsManager, type StorageLike } from '../src/ui/UserSettingsManager';

class MemoryStorage implements StorageLike {
  private readonly store = new Map<string, string>();
  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }
}

interface FakeEl {
  id: string;
  textContent: string;
  value: string;
  checked: boolean;
  disabled: boolean;
  dataset: Record<string, string>;
  style: Record<string, string> & { setProperty: (k: string, v: string) => void };
  children: FakeEl[];
  classList: {
    set: Set<string>;
    add: (...c: string[]) => void;
    remove: (...c: string[]) => void;
    toggle: (c: string, force?: boolean) => boolean;
    contains: (c: string) => boolean;
  };
  listeners: Map<string, Array<(ev?: unknown) => void>>;
  addEventListener: (ev: string, fn: (ev?: unknown) => void) => void;
  click: () => void;
  trigger: (ev: string, payload?: unknown) => void;
  setAttribute: (k: string, v: string) => void;
  replaceChildren: () => void;
  appendChild: (child: FakeEl) => void;
  focus: () => void;
}

function makeEl(id: string, initialClasses: string[] = [], dataset: Record<string, string> = {}): FakeEl {
  const set = new Set<string>(initialClasses);
  const listeners = new Map<string, Array<(ev?: unknown) => void>>();
  const styleObj: Record<string, string> & { setProperty: (k: string, v: string) => void } = {
    setProperty(k: string, v: string) {
      styleObj[k] = v;
    },
  } as Record<string, string> & { setProperty: (k: string, v: string) => void };

  const el: FakeEl = {
    id,
    textContent: '',
    value: '',
    checked: false,
    disabled: false,
    dataset,
    style: styleObj,
    children: [],
    classList: {
      set,
      add: (...c) => c.forEach((k) => set.add(k)),
      remove: (...c) => c.forEach((k) => set.delete(k)),
      toggle: (c, force) => {
        if (force === undefined) {
          if (set.has(c)) {
            set.delete(c);
            return false;
          }
          set.add(c);
          return true;
        }
        if (force) set.add(c);
        else set.delete(c);
        return force;
      },
      contains: (c) => set.has(c),
    },
    listeners,
    addEventListener: (ev, fn) => {
      const list = listeners.get(ev) ?? [];
      list.push(fn);
      listeners.set(ev, list);
    },
    click: () => {
      for (const fn of listeners.get('click') ?? []) fn();
    },
    trigger: (ev: string, payload?: unknown) => {
      for (const fn of listeners.get(ev) ?? []) fn(payload);
    },
    setAttribute: () => {},
    replaceChildren: () => {
      el.children.length = 0;
    },
    appendChild: (child) => {
      el.children.push(child);
    },
    focus: () => {
      focusedEl = el;
    },
  };
  return el;
}

let focusedEl: FakeEl | null = null;

function createTitleTestDom(): { dom: UIScreenDomElements; raw: Record<string, FakeEl> } {
  focusedEl = null;
  const raw: Record<string, FakeEl> = {
    loadingOverlay: makeEl('loading-overlay'),
    loadingStageText: makeEl('loading-stage-text'),
    loadingBar: makeEl('loading-bar'),
    loadingPercent: makeEl('loading-percent'),
    loadingError: makeEl('loading-error', ['hidden']),
    loadingRetryBtn: makeEl('loading-retry-btn', ['hidden']),

    titleScreen: makeEl('title-screen'),
    titleNav: makeEl('title-nav'),
    titleNewGameBtn: makeEl('start-btn', ['is-primary-action']),
    titleContinueBtn: makeEl('title-continue-btn', ['hidden']),
    titleSettingsBtn: makeEl('title-settings-btn'),
    titleHowToPlayBtn: makeEl('title-how-to-play-btn'),
    titleCreditsBtn: makeEl('title-credits-btn'),
    titleDifficultySelect: makeEl('title-difficulty-select'),
    titleDifficultyDesc: makeEl('title-difficulty-desc'),
    titleSessionNote: makeEl('title-session-note', ['hidden']),
    titleBuildVersion: makeEl('title-build-version'),

    pauseScreen: makeEl('pause-screen', ['hidden']),
    pauseResumeBtn: makeEl('pause-resume-btn'),
    pauseCheckpointBtn: makeEl('pause-checkpoint-btn'),
    pauseSettingsBtn: makeEl('pause-settings-btn'),
    pauseJournalBtn: makeEl('pause-journal-btn'),
    pauseHowToPlayBtn: makeEl('pause-how-to-play-btn'),
    pauseTitleBtn: makeEl('pause-title-btn'),

    settingsModal: makeEl('settings-modal', ['hidden']),
    settingsCloseBtn: makeEl('settings-close-btn'),
    tabAudio: makeEl('tab-audio', ['is-active'], { tab: 'AUDIO' }),
    tabGraphics: makeEl('tab-graphics', [], { tab: 'GRAPHICS' }),
    tabControls: makeEl('tab-controls', [], { tab: 'CONTROLS' }),
    tabA11y: makeEl('tab-a11y', [], { tab: 'ACCESSIBILITY' }),
    panelAudio: makeEl('panel-audio'),
    panelGraphics: makeEl('panel-graphics', ['hidden']),
    panelControls: makeEl('panel-controls', ['hidden']),
    panelA11y: makeEl('panel-a11y', ['hidden']),

    gfxPresetSelect: makeEl('gfx-preset-select'),
    gfxScaleSlider: makeEl('gfx-scale-slider'),
    gfxScaleValue: makeEl('gfx-scale-value'),
    gfxShadowsToggle: makeEl('gfx-shadows-toggle'),
    gfxShadowSizeSelect: makeEl('gfx-shadow-size-select'),
    gfxParticlesSlider: makeEl('gfx-particles-slider'),
    gfxParticlesValue: makeEl('gfx-particles-value'),
    gfxEffectsSelect: makeEl('gfx-effects-select'),
    gfxFovSlider: makeEl('gfx-fov-slider'),
    gfxFovValue: makeEl('gfx-fov-value'),
    gfxResetBtn: makeEl('gfx-reset-btn'),

    ctrlInvertYToggle: makeEl('ctrl-invert-y'),
    ctrlResetBtn: makeEl('ctrl-reset-btn'),

    a11yOpacitySlider: makeEl('a11y-opacity-slider'),
    a11yOpacityValue: makeEl('a11y-opacity-value'),
    a11yHighContrastToggle: makeEl('a11y-high-contrast'),
    a11yReducedMotionToggle: makeEl('a11y-reduced-motion'),
    a11yReducedShakeToggle: makeEl('a11y-reduced-shake'),
    a11yReducedFlashToggle: makeEl('a11y-reduced-flash'),
    a11yResetBtn: makeEl('a11y-reset-btn'),

    journalModal: makeEl('journal-modal', ['hidden']),
    journalCloseBtn: makeEl('journal-close-btn'),
    jTabArchives: makeEl('jtab-archives', ['is-active'], { tab: 'ARCHIVES' }),
    jTabRecords: makeEl('jtab-records', [], { tab: 'RECORDS' }),
    jTabCores: makeEl('jtab-cores', [], { tab: 'CORES' }),
    jTabChapter: makeEl('jtab-chapter', [], { tab: 'CHAPTER' }),
    jPanelArchives: makeEl('jpanel-archives'),
    jPanelRecords: makeEl('jpanel-records', ['hidden']),
    jPanelCores: makeEl('jpanel-cores', ['hidden']),
    jPanelChapter: makeEl('jpanel-chapter', ['hidden']),
    journalRecordsList: makeEl('journal-records-list'),
    journalCoresList: makeEl('journal-cores-list'),
    journalChapterBox: makeEl('journal-chapter-box'),

    howToPlayModal: makeEl('how-to-play-modal', ['hidden']),
    howToPlayCloseBtn: makeEl('how-to-play-close-btn'),
    standaloneCreditsModal: makeEl('standalone-credits-modal', ['hidden']),
    standaloneCreditsCloseBtn: makeEl('standalone-credits-close-btn'),

    confirmModal: makeEl('confirm-modal', ['hidden']),
    confirmTitle: makeEl('confirm-title'),
    confirmBody: makeEl('confirm-body'),
    confirmAcceptBtn: makeEl('confirm-accept-btn'),
    confirmCancelBtn: makeEl('confirm-cancel-btn'),
  };
  raw.titleDifficultySelect!.value = 'STANDARD';

  const dom = {
    loadingOverlay: raw.loadingOverlay,
    loadingStageText: raw.loadingStageText,
    loadingBar: raw.loadingBar,
    loadingPercent: raw.loadingPercent,
    loadingError: raw.loadingError,
    loadingRetryBtn: raw.loadingRetryBtn,
    titleScreen: raw.titleScreen,
    titleNav: raw.titleNav,
    titleNewGameBtn: raw.titleNewGameBtn,
    titleContinueBtn: raw.titleContinueBtn,
    titleSettingsBtn: raw.titleSettingsBtn,
    titleHowToPlayBtn: raw.titleHowToPlayBtn,
    titleCreditsBtn: raw.titleCreditsBtn,
    titleDifficultySelect: raw.titleDifficultySelect,
    titleDifficultyDesc: raw.titleDifficultyDesc,
    titleSessionNote: raw.titleSessionNote,
    titleBuildVersion: raw.titleBuildVersion,
    pauseScreen: raw.pauseScreen,
    pauseResumeBtn: raw.pauseResumeBtn,
    pauseCheckpointBtn: raw.pauseCheckpointBtn,
    pauseSettingsBtn: raw.pauseSettingsBtn,
    pauseJournalBtn: raw.pauseJournalBtn,
    pauseHowToPlayBtn: raw.pauseHowToPlayBtn,
    pauseTitleBtn: raw.pauseTitleBtn,
    settingsModal: raw.settingsModal,
    settingsCloseBtn: raw.settingsCloseBtn,
    settingsTabs: [raw.tabAudio, raw.tabGraphics, raw.tabControls, raw.tabA11y],
    settingsPanels: {
      AUDIO: raw.panelAudio,
      GRAPHICS: raw.panelGraphics,
      CONTROLS: raw.panelControls,
      ACCESSIBILITY: raw.panelA11y,
    },
    gfxPresetSelect: raw.gfxPresetSelect,
    gfxScaleSlider: raw.gfxScaleSlider,
    gfxScaleValue: raw.gfxScaleValue,
    gfxShadowsToggle: raw.gfxShadowsToggle,
    gfxShadowSizeSelect: raw.gfxShadowSizeSelect,
    gfxParticlesSlider: raw.gfxParticlesSlider,
    gfxParticlesValue: raw.gfxParticlesValue,
    gfxEffectsSelect: raw.gfxEffectsSelect,
    gfxFovSlider: raw.gfxFovSlider,
    gfxFovValue: raw.gfxFovValue,
    gfxResetBtn: raw.gfxResetBtn,
    ctrlInvertYToggle: raw.ctrlInvertYToggle,
    ctrlResetBtn: raw.ctrlResetBtn,
    a11yOpacitySlider: raw.a11yOpacitySlider,
    a11yOpacityValue: raw.a11yOpacityValue,
    a11yHighContrastToggle: raw.a11yHighContrastToggle,
    a11yReducedMotionToggle: raw.a11yReducedMotionToggle,
    a11yReducedShakeToggle: raw.a11yReducedShakeToggle,
    a11yReducedFlashToggle: raw.a11yReducedFlashToggle,
    a11yResetBtn: raw.a11yResetBtn,
    journalModal: raw.journalModal,
    journalCloseBtn: raw.journalCloseBtn,
    journalTabs: [raw.jTabArchives, raw.jTabRecords, raw.jTabCores, raw.jTabChapter],
    journalPanels: {
      ARCHIVES: raw.jPanelArchives,
      RECORDS: raw.jPanelRecords,
      CORES: raw.jPanelCores,
      CHAPTER: raw.jPanelChapter,
    },
    journalRecordsList: raw.journalRecordsList,
    journalCoresList: raw.journalCoresList,
    journalChapterBox: raw.journalChapterBox,
    howToPlayModal: raw.howToPlayModal,
    howToPlayCloseBtn: raw.howToPlayCloseBtn,
    standaloneCreditsModal: raw.standaloneCreditsModal,
    standaloneCreditsCloseBtn: raw.standaloneCreditsCloseBtn,
    confirmModal: raw.confirmModal,
    confirmTitle: raw.confirmTitle,
    confirmBody: raw.confirmBody,
    confirmAcceptBtn: raw.confirmAcceptBtn,
    confirmCancelBtn: raw.confirmCancelBtn,
  } as unknown as UIScreenDomElements;

  return { dom, raw };
}

describe('Phase 31 — Cinematic Main Menu & Premium UI/UX Redesign', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('builds a lightweight AETHERION TitleBackdropScene with desktop asymmetrical framing, mobile portrait framing, reduced motion freeze, and clean GPU disposal', () => {
    const backdrop = new TitleBackdropScene();

    // Lightweight scene footprint with zero shadow-casting lights
    let meshCount = 0;
    let shadowCasterLights = 0;
    backdrop.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) meshCount += 1;
      if (obj instanceof THREE.Light && obj.castShadow) shadowCasterLights += 1;
    });
    expect(meshCount).toBeGreaterThanOrEqual(15);
    expect(meshCount).toBeLessThanOrEqual(45);
    expect(shadowCasterLights).toBe(0);

    // Desktop landscape: asymmetrical left-offset camera framing right-hand AETHERION atrium
    backdrop.setAspect(1600, 900);
    expect(backdrop.camera.fov).toBe(44);
    expect(backdrop.camera.position.x).toBeLessThan(0);

    const aperture = backdrop.scene.getObjectByName('title-aetherion-aperture')!;
    expect(aperture).toBeDefined();
    const outerRing = aperture.children.find(
      (c): c is THREE.Mesh => c instanceof THREE.Mesh && c.geometry instanceof THREE.TorusGeometry,
    )!;
    const rotBefore = outerRing.rotation.z;

    backdrop.setPointerOffset(0.8, -0.4);
    backdrop.update(0.05);
    backdrop.update(0.05);
    expect(outerRing.rotation.z).toBeGreaterThan(rotBefore);

    // Non-finite or non-positive deltas do not corrupt transforms
    const stableX = backdrop.camera.position.x;
    backdrop.update(0);
    backdrop.update(Number.NaN);
    expect(backdrop.camera.position.x).toBe(stableX);

    // Reduced motion locks mechanical rotation and parallax cleanly
    backdrop.setReducedMotion(true);
    expect(backdrop.isReducedMotion).toBe(true);
    const frozenRot = outerRing.rotation.z;
    const frozenCamX = backdrop.camera.position.x;
    backdrop.setPointerOffset(1.0, 1.0);
    backdrop.update(0.05);
    expect(outerRing.rotation.z).toBe(frozenRot);
    expect(backdrop.camera.position.x).toBe(frozenCamX);

    // Portrait mobile: vertical panoramic framing with wider vertical FOV
    backdrop.setAspect(390, 844);
    expect(backdrop.camera.fov).toBe(52);
    expect(backdrop.camera.position.x).toBeGreaterThan(0);

    // Idempotent GPU disposal
    backdrop.dispose();
    expect(backdrop.scene.children.length).toBe(0);
    expect(() => backdrop.dispose()).not.toThrow();
  });

  it('prioritizes Continue when a session exists, shows session-only notice, updates difficulty descriptions, supports Arrow/Home/End keyboard traversal, and reuses UI audio cues', () => {
    const { dom, raw } = createTitleTestDom();
    const settings = new UserSettingsManager(new MemoryStorage());
    const onNewGame = vi.fn();
    const onContinueSession = vi.fn();
    const onOpenCinematicCredits = vi.fn();
    const onDifficultyChange = vi.fn();
    const onUiClickSound = vi.fn();
    const onUiHoverSound = vi.fn();

    vi.stubGlobal('document', {
      get activeElement() {
        return focusedEl;
      },
    });

    const controller = new UIScreenController(dom, settings, {
      onNewGame,
      onContinueSession,
      onResumeGame: vi.fn(),
      onRestartCheckpoint: vi.fn(),
      onReturnToTitle: vi.fn(),
      onRetryInit: vi.fn(),
      onDifficultyChange,
      onOpenCinematicCredits,
      onUiClickSound,
      onUiHoverSound,
      getJournalContext: () => ({
        discoveredRecords: [],
        cores: [],
        chapterLabel: 'PROLOGUE',
        objectiveTitle: 'AWAKEN',
        objectiveDetail: '',
        chapterSummary: '',
      }),
    });

    controller.setLoadingStage('ready');

    // Initial state (no active session): NEW GAME promoted, CONTINUE & session-only notice hidden
    expect(raw.titleContinueBtn!.classList.contains('hidden')).toBe(true);
    expect(raw.titleContinueBtn!.classList.contains('is-primary-action')).toBe(false);
    expect(raw.titleNewGameBtn!.classList.contains('is-primary-action')).toBe(true);
    expect(raw.titleNewGameBtn!.classList.contains('is-secondary-action')).toBe(false);
    expect(raw.titleSessionNote!.classList.contains('hidden')).toBe(true);
    expect(focusedEl).toBe(raw.titleNewGameBtn);

    // ArrowDown skips hidden Continue and steps cleanly through New Game -> Settings -> How to Play -> Credits
    const makeKeyEvent = (key: string) =>
      ({ key, preventDefault: vi.fn() }) as unknown as KeyboardEvent;
    expect(controller.handleTitleKeyDown(makeKeyEvent('ArrowDown'))).toBe(true);
    expect(focusedEl).toBe(raw.titleSettingsBtn);
    expect(onUiHoverSound).toHaveBeenCalledTimes(1);

    expect(controller.handleTitleKeyDown(makeKeyEvent('End'))).toBe(true);
    expect(focusedEl).toBe(raw.titleCreditsBtn);

    expect(controller.handleTitleKeyDown(makeKeyEvent('Home'))).toBe(true);
    expect(focusedEl).toBe(raw.titleNewGameBtn);

    // Desktop pointer hover fires subtle hover sound; touch pointer does not double-fire
    raw.titleSettingsBtn!.trigger('pointerenter', { pointerType: 'mouse' });
    expect(onUiHoverSound).toHaveBeenCalledTimes(4);
    raw.titleSettingsBtn!.trigger('pointerenter', { pointerType: 'touch' });
    expect(onUiHoverSound).toHaveBeenCalledTimes(4);

    // Difficulty description updates cleanly across STORY / HARD
    raw.titleDifficultySelect!.value = 'HARD';
    raw.titleDifficultySelect!.trigger('change');
    expect(onDifficultyChange).toHaveBeenCalledWith('HARD');
    expect(raw.titleDifficultyDesc!.textContent.toLowerCase()).toContain('escalated');

    // WebGL live backdrop class toggles cleanly for static fallback
    controller.setWebGLBackdropLive(true);
    expect(raw.titleScreen!.classList.contains('is-webgl-live')).toBe(true);
    controller.setWebGLBackdropLive(false);
    expect(raw.titleScreen!.classList.contains('is-webgl-live')).toBe(false);

    // Active session: CONTINUE visually promoted to primary, NEW GAME demoted to secondary, session notice shown
    controller.setSessionStatus(true, true);
    controller.showTitleScreen();
    expect(raw.titleContinueBtn!.classList.contains('hidden')).toBe(false);
    expect(raw.titleContinueBtn!.classList.contains('is-primary-action')).toBe(true);
    expect(raw.titleNewGameBtn!.classList.contains('is-primary-action')).toBe(false);
    expect(raw.titleNewGameBtn!.classList.contains('is-secondary-action')).toBe(true);
    expect(raw.titleSessionNote!.classList.contains('hidden')).toBe(false);
    expect(focusedEl).toBe(raw.titleContinueBtn);

    // Continue invokes session continuation; New Game opens confirmation dialog when session exists
    raw.titleContinueBtn!.click();
    expect(onContinueSession).toHaveBeenCalledTimes(1);

    raw.titleNewGameBtn!.click();
    expect(controller.getActiveSubModal()).toBe('CONFIRM');
    expect(onNewGame).not.toHaveBeenCalled();

    // Title ArrowDown is suppressed while Confirm modal is open (zero focus interference)
    expect(controller.handleTitleKeyDown(makeKeyEvent('ArrowDown'))).toBe(false);

    raw.confirmAcceptBtn!.click();
    expect(onNewGame).toHaveBeenCalledTimes(1);
    expect(controller.getActiveSubModal()).toBe('NONE');

    // Credits button triggers cinematic credits callback cleanly
    raw.titleCreditsBtn!.click();
    expect(onOpenCinematicCredits).toHaveBeenCalledTimes(1);

    controller.dispose();
  });

  it('preserves canonical DOM IDs, tagline, build version, separated title CSS, responsive breakpoints, and zero glassmorphism clutter', async () => {
    const fsSpecifier = 'node:fs';
    const urlSpecifier = 'node:url';
    const fsMod = (await import(/* @vite-ignore */ fsSpecifier)) as unknown as NodeFsLike;
    const urlMod = (await import(/* @vite-ignore */ urlSpecifier)) as unknown as NodeUrlLike;
    const html = indexHtml;
    const titleCss = fsMod.readFileSync(
      urlMod.fileURLToPath(new URL('../src/styles/title-screen.css', import.meta.url)),
      'utf8',
    );
    const mainCss = fsMod.readFileSync(
      urlMod.fileURLToPath(new URL('../src/styles/main.css', import.meta.url)),
      'utf8',
    );

    // Required DOM IDs, original tagline, build version, and transparent session-only copy
    for (const id of [
      'id="overlay"',
      'id="title-screen"',
      'id="overlay-title"',
      'id="overlay-subtitle"',
      'id="title-continue-btn"',
      'id="start-btn"',
      'id="title-settings-btn"',
      'id="title-how-to-play-btn"',
      'id="title-credits-btn"',
      'id="title-difficulty-select"',
      'id="title-difficulty-desc"',
      'id="title-session-note"',
      'id="title-input-mode-note"',
      'id="title-build-version"',
      'id="overlay-error"',
    ]) {
      expect(html).toContain(id);
    }
    expect(html).toContain('Every escape has happened before.');
    expect(html).toContain('SESSION ONLY');
    expect(html).toContain(`v${pkg.version}`);

    // Title CSS cleanly separated from gameplay HUD CSS, responsive, accessible, zero backdrop-filter blur
    expect(titleCss).not.toContain('backdrop-filter');
    expect(titleCss).toContain('#overlay.is-title-active');
    expect(titleCss).toContain('@media (max-width: 859px)');
    expect(titleCss).toContain('@media (max-height: 520px) and (orientation: landscape)');
    expect(titleCss).toContain('env(safe-area-inset-bottom)');
    expect(titleCss).toContain('body.a11y-high-contrast');
    expect(titleCss).toContain('@media (prefers-reduced-motion: reduce)');
    expect(mainCss).not.toContain('.title-content-card');
  });
});
