import { afterEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { PerformanceMonitor } from '../src/performance/PerformanceMonitor';
import { InputManager } from '../src/player/InputManager';
import { TitleBackdropScene } from '../src/render/TitleBackdropScene';
import { UIScreenController, type UIScreenDomElements } from '../src/ui/UIScreenController';
import { UserSettingsManager, type StorageLike } from '../src/ui/UserSettingsManager';

interface NodeFsLike {
  readFileSync(path: string, encoding: 'utf8'): string;
}

interface NodeUrlLike {
  fileURLToPath(url: URL): string;
}

async function readWorkspaceFile(relativePath: string): Promise<string> {
  const fsSpecifier = 'node:fs';
  const urlSpecifier = 'node:url';
  const fsMod = (await import(/* @vite-ignore */ fsSpecifier)) as unknown as NodeFsLike;
  const urlMod = (await import(/* @vite-ignore */ urlSpecifier)) as unknown as NodeUrlLike;
  const fullPath = urlMod.fileURLToPath(new URL(`../${relativePath}`, import.meta.url));
  return fsMod.readFileSync(fullPath, 'utf8');
}

function relativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const r = Number.parseInt(clean.slice(0, 2), 16) / 255;
  const g = Number.parseInt(clean.slice(2, 4), 16) / 255;
  const b = Number.parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(hexA: string, hexB: string): number {
  const la = relativeLuminance(hexA);
  const lb = relativeLuminance(hexB);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

class MemoryStorage implements StorageLike {
  private readonly store = new Map<string, string>();
  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }
}

interface MockEl {
  tagName: string;
  textContent: string;
  value: string;
  checked: boolean;
  disabled: boolean;
  scrollTop: number;
  dataset: Record<string, string>;
  style: Record<string, string> & { cssText: string };
  classList: {
    add: (...c: string[]) => void;
    remove: (...c: string[]) => void;
    toggle: (c: string, force?: boolean) => boolean;
    contains: (c: string) => boolean;
  };
  addEventListener: (ev: string, fn: (ev?: unknown) => void) => void;
  removeEventListener: (ev: string, fn: (ev?: unknown) => void) => void;
  setAttribute: (k: string, v: string) => void;
  replaceChildren: () => void;
  appendChild: (child: MockEl) => void;
  querySelector: (selector: string) => MockEl | null;
  click: () => void;
  focus: () => void;
  focusCount: number;
}

function makeMockEl(
  initialClasses: string[] = [],
  dataset: Record<string, string> = {},
  tagName = 'div',
  childBySelector?: Record<string, MockEl>,
): MockEl {
  const classes = new Set<string>(initialClasses);
  const listeners = new Map<string, Set<(ev?: unknown) => void>>();
  const el: MockEl = {
    tagName: tagName.toUpperCase(),
    textContent: '',
    value: '',
    checked: false,
    disabled: false,
    scrollTop: 0,
    dataset,
    style: { cssText: '' },
    focusCount: 0,
    classList: {
      add: (...c) => c.forEach((k) => classes.add(k)),
      remove: (...c) => c.forEach((k) => classes.delete(k)),
      toggle: (c, force) => {
        if (force === undefined) {
          if (classes.has(c)) {
            classes.delete(c);
            return false;
          }
          classes.add(c);
          return true;
        }
        if (force) classes.add(c);
        else classes.delete(c);
        return force;
      },
      contains: (c) => classes.has(c),
    },
    addEventListener: (ev, fn) => {
      let set = listeners.get(ev);
      if (!set) {
        set = new Set();
        listeners.set(ev, set);
      }
      set.add(fn);
    },
    removeEventListener: (ev, fn) => {
      listeners.get(ev)?.delete(fn);
    },
    setAttribute: () => {},
    replaceChildren: () => {},
    appendChild: () => {},
    querySelector: (selector: string) => childBySelector?.[selector] ?? null,
    click: () => {
      for (const fn of listeners.get('click') ?? []) fn({});
    },
    focus: () => {
      el.focusCount += 1;
    },
  };
  return el;
}

describe('Phase 32 — Final Visual Acceptance, Cross-Platform & Performance Hardening', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('fixes Reduced Screen Flash idle overlay leak, typography alignment, WCAG AA muted ink contrast, and Reduced Motion rules', async () => {
    const tokensCss = await readWorkspaceFile('src/styles/design-tokens.css');
    const loadingCss = await readWorkspaceFile('src/styles/loading-screen.css');
    const titleCss = await readWorkspaceFile('src/styles/title-screen.css');
    const modalsCss = await readWorkspaceFile('src/styles/menus-and-modals.css');
    const mainCss = await readWorkspaceFile('src/styles/main.css');

    // DEF-32-01: Reduced Screen Flash must NOT force opacity: 0.28 on resting idle FX overlays
    const baseReducedFlashMatch = mainCss.match(
      /body\.a11y-reduced-flash \.reality-scan-fx,\s*body\.a11y-reduced-flash \.damage-fx,\s*body\.a11y-reduced-flash \.dash-fx\s*\{([^}]*)\}/,
    );
    expect(baseReducedFlashMatch).not.toBeNull();
    expect(baseReducedFlashMatch![1]).not.toContain('opacity: 0.28');
    expect(mainCss).toContain('body.a11y-reduced-flash .reality-scan-fx.is-sweeping');
    expect(mainCss).toContain('body.a11y-reduced-flash .damage-fx.is-hit');
    expect(mainCss).toContain('body.a11y-reduced-flash .dash-fx.is-active');

    // DEF-32-04: Left-aligned loading wordmark & pause title must not have positive right-shifting text-indent
    expect(loadingCss).toContain('.loading-wordmark');
    expect(loadingCss).not.toMatch(/\.loading-wordmark\s*\{[^}]*text-indent:\s*0\.3em/);
    expect(modalsCss).not.toMatch(/\.pause-title\s*\{[^}]*text-indent:\s*0\.26em/);

    // DEF-32-04: Muted ink contrast meets WCAG 2.1 AA (>= 4.5:1) against graphite-850 & steel-750
    const mutedMatch = tokensCss.match(/--axon-ink-muted:\s*(#[0-9a-fA-F]{6})/);
    const graphite850Match = tokensCss.match(/--axon-graphite-850:\s*(#[0-9a-fA-F]{6})/);
    const steel750Match = tokensCss.match(/--axon-steel-750:\s*(#[0-9a-fA-F]{6})/);
    expect(mutedMatch).not.toBeNull();
    expect(graphite850Match).not.toBeNull();
    expect(steel750Match).not.toBeNull();
    expect(contrastRatio(mutedMatch![1]!, graphite850Match![1]!)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(mutedMatch![1]!, steel750Match![1]!)).toBeGreaterThanOrEqual(4.5);

    // DEF-32-04: In-game Reduced Motion rules present across title & modal sheets
    expect(titleCss).toContain('body.a11y-reduced-motion');
    expect(modalsCss).toContain('body.a11y-reduced-motion');
    expect(titleCss).toContain('appearance: none');

    // DEF-32-05 & DEF-32-06: Viewport overlap, fixed scrim, mobile landscape, touch custom-layout & credits focus
    expect(titleCss).toContain('@media (max-height: 780px) and (min-width: 860px)');
    expect(titleCss).toMatch(/\.title-scrim\s*\{[^}]*position:\s*fixed/);
    expect(modalsCss).toContain('width: min(640px, 100%)');
    expect(mainCss).toContain('@media (max-width: 1040px)');
    expect(mainCss).toContain('bottom: max(96px, calc(env(safe-area-inset-bottom) + 88px))');
    expect(mainCss).toContain('.mobile-controls.is-custom-layout .touch-action-btn.is-pressed');
    expect(mainCss).toContain('transform: translate(-50%, -50%) scale(0.94) !important');
    expect(mainCss).toMatch(/\.touch-editor-shell\s*\{[^}]*overflow-y:\s*auto/);
    expect(mainCss).toContain('.cinematic-menu-btn:focus-visible');
    expect(mainCss).toContain('.cinematic-control-btn:focus-visible');
  });

  it('freezes static TitleBackdropScene matrices, wraps PerformanceMonitor safely, and fixes RenderSystem multi-pass info telemetry', async () => {
    // 1. Static matrices frozen in TitleBackdropScene while dynamic elements stay active
    const backdrop = new TitleBackdropScene();
    let staticFrozenCount = 0;
    let dynamicActiveCount = 0;
    backdrop.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        if (obj.matrixAutoUpdate) dynamicActiveCount += 1;
        else staticFrozenCount += 1;
      }
    });
    expect(staticFrozenCount).toBeGreaterThanOrEqual(24);
    expect(dynamicActiveCount).toBe(4);
    backdrop.dispose();

    // 2. PerformanceMonitor overlay honors safe-area insets and wraps without overflowing 390px viewports
    const createdOverlay = makeMockEl([], {}, 'aside');
    vi.stubGlobal('document', {
      createElement: () => createdOverlay,
      body: {
        appendChild: () => {},
      },
    });
    const perf = new PerformanceMonitor(60);
    perf.setOverlayEnabled(true);
    expect(createdOverlay.style.cssText).toContain('env(safe-area-inset-top)');
    expect(createdOverlay.style.cssText).toContain('max-width:calc(100vw - 20px)');
    expect(createdOverlay.style.cssText).toContain('white-space:pre-wrap');
    perf.dispose();

    // 3. RenderSystem disables autoReset and resets info once per frame across world + viewmodel passes
    const renderSystemSrc = await readWorkspaceFile('src/render/RenderSystem.ts');
    expect(renderSystemSrc).toContain('this.renderer.info.autoReset = false');
    expect(renderSystemSrc).toContain('this.renderer.info.reset()');

    // 4. GameEngine skips 3D WebGL rendering during opaque credits / hidden tabs and formats dynamic prompts
    const engineSrc = await readWorkspaceFile('src/core/GameEngine.ts');
    expect(engineSrc).toContain('const skipWebGLRender =');
    expect(engineSrc).toContain('this.pausedVisualsSynced');
    expect(engineSrc).toContain("this.formatPrompt('EMPTY // [R] RELOAD')");
    expect(engineSrc).toContain(
      "this.formatPrompt('[E] INITIATE CORE OVERLOAD AT CENTRAL TERMINAL')",
    );
  });

  it('supports Safari webkit fullscreen fallback, journal scroll reset, confirmation focus restoration, and pointerlockerror notifications', async () => {
    const docListeners = new Map<string, Set<(ev?: unknown) => void>>();
    const winListeners = new Map<string, Set<(ev?: unknown) => void>>();

    const mockDoc = {
      fullscreenEnabled: false,
      fullscreenElement: null as unknown,
      webkitFullscreenEnabled: true,
      webkitFullscreenElement: null as unknown,
      pointerLockElement: null as unknown,
      activeElement: null as unknown,
      addEventListener: (ev: string, fn: (e?: unknown) => void) => {
        let s = docListeners.get(ev);
        if (!s) {
          s = new Set();
          docListeners.set(ev, s);
        }
        s.add(fn);
      },
      removeEventListener: (ev: string, fn: (e?: unknown) => void) => {
        docListeners.get(ev)?.delete(fn);
      },
      createElement: (tag: string) => makeMockEl([], {}, tag),
      exitPointerLock: () => {},
    };
    vi.stubGlobal('document', mockDoc);
    vi.stubGlobal('window', {
      innerWidth: 1280,
      innerHeight: 720,
      addEventListener: (ev: string, fn: (e?: unknown) => void) => {
        let s = winListeners.get(ev);
        if (!s) {
          s = new Set();
          winListeners.set(ev, s);
        }
        s.add(fn);
      },
      removeEventListener: (ev: string, fn: (e?: unknown) => void) => {
        winListeners.get(ev)?.delete(fn);
      },
      matchMedia: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }),
    });

    const journalScrollArea = makeMockEl(['journal-scroll-area']);
    journalScrollArea.scrollTop = 240;

    const titleNewGameBtn = makeMockEl([], {}, 'button');
    const pauseFullscreenBtn = makeMockEl(['hidden'], {}, 'button');
    const confirmCancelBtn = makeMockEl([], {}, 'button');

    const dom: UIScreenDomElements = {
      loadingOverlay: makeMockEl() as unknown as HTMLElement,
      loadingStageText: makeMockEl() as unknown as HTMLElement,
      loadingBar: makeMockEl() as unknown as HTMLElement,
      loadingPercent: makeMockEl() as unknown as HTMLElement,
      loadingError: makeMockEl(['hidden']) as unknown as HTMLElement,
      loadingRetryBtn: makeMockEl(['hidden'], {}, 'button') as unknown as HTMLButtonElement,
      titleScreen: makeMockEl() as unknown as HTMLElement,
      titleNewGameBtn: titleNewGameBtn as unknown as HTMLButtonElement,
      titleContinueBtn: makeMockEl(['hidden'], {}, 'button') as unknown as HTMLButtonElement,
      titleSettingsBtn: makeMockEl([], {}, 'button') as unknown as HTMLButtonElement,
      titleHowToPlayBtn: makeMockEl([], {}, 'button') as unknown as HTMLButtonElement,
      titleCreditsBtn: makeMockEl([], {}, 'button') as unknown as HTMLButtonElement,
      titleDifficultySelect: makeMockEl([], {}, 'select') as unknown as HTMLSelectElement,
      pauseScreen: makeMockEl(['hidden']) as unknown as HTMLElement,
      pauseResumeBtn: makeMockEl([], {}, 'button') as unknown as HTMLButtonElement,
      pauseCheckpointBtn: makeMockEl([], {}, 'button') as unknown as HTMLButtonElement,
      pauseSettingsBtn: makeMockEl([], {}, 'button') as unknown as HTMLButtonElement,
      pauseJournalBtn: makeMockEl([], {}, 'button') as unknown as HTMLButtonElement,
      pauseHowToPlayBtn: makeMockEl([], {}, 'button') as unknown as HTMLButtonElement,
      pauseTitleBtn: makeMockEl([], {}, 'button') as unknown as HTMLButtonElement,
      pauseFullscreenBtn: pauseFullscreenBtn as unknown as HTMLButtonElement,
      settingsModal: makeMockEl(['hidden']) as unknown as HTMLElement,
      settingsCloseBtn: makeMockEl([], {}, 'button') as unknown as HTMLButtonElement,
      settingsTabs: [makeMockEl([], { tab: 'AUDIO' }, 'button') as unknown as HTMLButtonElement],
      settingsPanels: {
        AUDIO: makeMockEl() as unknown as HTMLElement,
        GRAPHICS: makeMockEl(['hidden']) as unknown as HTMLElement,
        CONTROLS: makeMockEl(['hidden']) as unknown as HTMLElement,
        ACCESSIBILITY: makeMockEl(['hidden']) as unknown as HTMLElement,
      },
      gfxPresetSelect: makeMockEl([], {}, 'select') as unknown as HTMLSelectElement,
      gfxScaleSlider: makeMockEl([], {}, 'input') as unknown as HTMLInputElement,
      gfxScaleValue: makeMockEl() as unknown as HTMLElement,
      gfxShadowsToggle: makeMockEl([], {}, 'input') as unknown as HTMLInputElement,
      gfxShadowSizeSelect: makeMockEl([], {}, 'select') as unknown as HTMLSelectElement,
      gfxParticlesSlider: makeMockEl([], {}, 'input') as unknown as HTMLInputElement,
      gfxParticlesValue: makeMockEl() as unknown as HTMLElement,
      gfxEffectsSelect: makeMockEl([], {}, 'select') as unknown as HTMLSelectElement,
      gfxFovSlider: makeMockEl([], {}, 'input') as unknown as HTMLInputElement,
      gfxFovValue: makeMockEl() as unknown as HTMLElement,
      gfxResetBtn: makeMockEl([], {}, 'button') as unknown as HTMLButtonElement,
      ctrlInvertYToggle: makeMockEl([], {}, 'input') as unknown as HTMLInputElement,
      ctrlResetBtn: makeMockEl([], {}, 'button') as unknown as HTMLButtonElement,
      a11yOpacitySlider: makeMockEl([], {}, 'input') as unknown as HTMLInputElement,
      a11yOpacityValue: makeMockEl() as unknown as HTMLElement,
      a11yHighContrastToggle: makeMockEl([], {}, 'input') as unknown as HTMLInputElement,
      a11yReducedMotionToggle: makeMockEl([], {}, 'input') as unknown as HTMLInputElement,
      a11yReducedShakeToggle: makeMockEl([], {}, 'input') as unknown as HTMLInputElement,
      a11yReducedFlashToggle: makeMockEl([], {}, 'input') as unknown as HTMLInputElement,
      a11yResetBtn: makeMockEl([], {}, 'button') as unknown as HTMLButtonElement,
      journalModal: makeMockEl(['hidden'], {}, 'div', {
        '.journal-scroll-area': journalScrollArea,
      }) as unknown as HTMLElement,
      journalCloseBtn: makeMockEl([], {}, 'button') as unknown as HTMLButtonElement,
      journalTabs: [
        makeMockEl([], { tab: 'ARCHIVES' }, 'button') as unknown as HTMLButtonElement,
        makeMockEl([], { tab: 'CHAPTER' }, 'button') as unknown as HTMLButtonElement,
      ],
      journalPanels: {
        ARCHIVES: makeMockEl() as unknown as HTMLElement,
        RECORDS: makeMockEl(['hidden']) as unknown as HTMLElement,
        CORES: makeMockEl(['hidden']) as unknown as HTMLElement,
        CHAPTER: makeMockEl(['hidden']) as unknown as HTMLElement,
      },
      journalRecordsList: makeMockEl() as unknown as HTMLElement,
      journalCoresList: makeMockEl() as unknown as HTMLElement,
      journalChapterBox: makeMockEl() as unknown as HTMLElement,
      howToPlayModal: makeMockEl(['hidden']) as unknown as HTMLElement,
      howToPlayCloseBtn: makeMockEl([], {}, 'button') as unknown as HTMLButtonElement,
      standaloneCreditsModal: makeMockEl(['hidden']) as unknown as HTMLElement,
      standaloneCreditsCloseBtn: makeMockEl([], {}, 'button') as unknown as HTMLButtonElement,
      confirmModal: makeMockEl(['hidden']) as unknown as HTMLElement,
      confirmTitle: makeMockEl() as unknown as HTMLElement,
      confirmBody: makeMockEl() as unknown as HTMLElement,
      confirmAcceptBtn: makeMockEl([], {}, 'button') as unknown as HTMLButtonElement,
      confirmCancelBtn: confirmCancelBtn as unknown as HTMLButtonElement,
    };

    const settings = new UserSettingsManager(new MemoryStorage(), false);
    const ui = new UIScreenController(dom, settings, {
      onNewGame: () => {},
      onContinueSession: () => {},
      onResumeGame: () => {},
      onRestartCheckpoint: () => {},
      onReturnToTitle: () => {},
      onRetryInit: () => {},
      getJournalContext: () => ({
        discoveredRecords: [],
        cores: [],
        chapterLabel: 'PROLOGUE',
        objectiveTitle: 'AWAKEN',
        objectiveDetail: '',
        chapterSummary: '',
      }),
    });

    // Safari webkitFullscreenEnabled shows the button and toggles label on webkitfullscreenchange
    ui.showPauseMenu();
    expect(pauseFullscreenBtn.classList.contains('hidden')).toBe(false);
    expect(pauseFullscreenBtn.textContent).toBe('ENTER FULLSCREEN');
    mockDoc.webkitFullscreenElement = {};
    for (const fn of docListeners.get('webkitfullscreenchange') ?? []) fn({});
    expect(pauseFullscreenBtn.textContent).toBe('EXIT FULLSCREEN');

    // Journal tab switch resets scrollTop cleanly
    ui.openJournal('ARCHIVES');
    journalScrollArea.scrollTop = 180;
    ui.selectJournalTab('CHAPTER');
    expect(journalScrollArea.scrollTop).toBe(0);
    ui.closeSubModal();

    // Confirm modal restores focus explicitly to titleNewGameBtn when cancelled
    ui.setSessionStatus(true, true);
    ui.showTitleScreen();
    const beforeFocus = titleNewGameBtn.focusCount;
    titleNewGameBtn.click();
    expect(ui.getActiveSubModal()).toBe('CONFIRM');
    confirmCancelBtn.click();
    expect(titleNewGameBtn.focusCount).toBe(beforeFocus + 1);

    ui.dispose();

    // InputManager surfaces pointerlockerror & rejected requestPointerLock promises
    const onPlError = vi.fn();
    const targetEl = {
      addEventListener: () => {},
      removeEventListener: () => {},
      requestPointerLock: () => Promise.reject(new Error('Pointer lock cooldown')),
    } as unknown as HTMLElement;
    const input = new InputManager(targetEl);
    input.setPointerLockErrorHandler(onPlError);
    input.attach();
    input.requestPointerLock();
    await Promise.resolve();
    expect(onPlError).toHaveBeenCalledTimes(1);
    for (const fn of docListeners.get('pointerlockerror') ?? []) fn({});
    expect(onPlError).toHaveBeenCalledTimes(2);
    input.detach();
  });
});
