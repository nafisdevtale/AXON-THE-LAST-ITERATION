import { afterEach, describe, expect, it, vi } from 'vitest';
import { TypedEventBus } from '../src/core/TypedEventBus';
import { SubtitleController } from '../src/narrative/presentation/SubtitleController';
import {
  assignDesktopBinding,
  DEFAULT_DESKTOP_KEYBINDINGS,
} from '../src/player/input/KeybindingConfig';
import {
  LOADING_STAGE_MAP,
  UIScreenController,
  type UIScreenDomElements,
} from '../src/ui/UIScreenController';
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
  className: string;
  textContent: string;
  value: string;
  checked: boolean;
  disabled: boolean;
  scrollTop: number;
  dataset: Record<string, string>;
  style: Record<string, string> & { setProperty: (k: string, v: string) => void };
  children: MockEl[];
  attrs: Map<string, string>;
  listeners: Map<string, Array<(ev?: unknown) => void>>;
  classList: {
    add: (...c: string[]) => void;
    remove: (...c: string[]) => void;
    toggle: (c: string, force?: boolean) => boolean;
    contains: (c: string) => boolean;
  };
  addEventListener: (ev: string, fn: (ev?: unknown) => void) => void;
  click: () => void;
  dispatch: (ev: string, payload?: unknown) => void;
  setAttribute: (k: string, v: string) => void;
  replaceChildren: () => void;
  appendChild: (child: MockEl) => void;
  focus: () => void;
  focusCount: number;
}

function makeMockEl(
  initialClasses: string[] = [],
  dataset: Record<string, string> = {},
  tagName = 'div',
): MockEl {
  const classes = new Set<string>(initialClasses);
  const listeners = new Map<string, Array<(ev?: unknown) => void>>();
  const attrs = new Map<string, string>();
  const styleObj: Record<string, string> & { setProperty: (k: string, v: string) => void } = {
    setProperty(k: string, v: string) {
      styleObj[k] = v;
    },
  } as Record<string, string> & { setProperty: (k: string, v: string) => void };

  const el: MockEl = {
    tagName: tagName.toUpperCase(),
    className: initialClasses.join(' '),
    textContent: '',
    value: '',
    checked: false,
    disabled: false,
    scrollTop: 0,
    dataset,
    style: styleObj,
    children: [],
    attrs,
    listeners,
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
      const list = listeners.get(ev) ?? [];
      list.push(fn);
      listeners.set(ev, list);
    },
    click: () => {
      for (const fn of listeners.get('click') ?? []) fn();
    },
    dispatch: (ev, payload) => {
      for (const fn of listeners.get(ev) ?? []) fn(payload);
    },
    setAttribute: (k, v) => attrs.set(k, v),
    replaceChildren: () => {
      el.children.length = 0;
    },
    appendChild: (child) => {
      el.children.push(child);
    },
    focus: () => {
      el.focusCount += 1;
      if (typeof document !== 'undefined') {
        (document as unknown as { activeElement: unknown }).activeElement = el;
      }
    },
  };
  return el;
}

function createPhase31BDom(): {
  dom: UIScreenDomElements;
  raw: Record<string, MockEl>;
  loadingSegments: MockEl[];
} {
  const loadingSegments = [1, 2, 3, 4, 5].map((n) =>
    makeMockEl([], { loadingStep: String(n) }),
  );
  const raw: Record<string, MockEl> = {
    loadingOverlay: makeMockEl(),
    loadingStageText: makeMockEl(),
    loadingBar: makeMockEl(),
    loadingPercent: makeMockEl(),
    loadingBootNote: makeMockEl(),
    loadingError: makeMockEl(['hidden']),
    loadingRetryBtn: makeMockEl(['hidden']),
    titleScreen: makeMockEl(['hidden']),
    titleNewGameBtn: makeMockEl(),
    titleContinueBtn: makeMockEl(['hidden']),
    titleSettingsBtn: makeMockEl(),
    titleHowToPlayBtn: makeMockEl(),
    titleCreditsBtn: makeMockEl(),
    titleDifficultySelect: makeMockEl(),
    pauseScreen: makeMockEl(['hidden']),
    pauseResumeBtn: makeMockEl(),
    pauseCheckpointBtn: makeMockEl(),
    pauseJournalBtn: makeMockEl(),
    pauseSettingsBtn: makeMockEl(),
    pauseHowToPlayBtn: makeMockEl(),
    pauseFullscreenBtn: makeMockEl(['hidden']),
    pauseTitleBtn: makeMockEl(),
    pauseSubtitle: makeMockEl(),
    settingsModal: makeMockEl(['hidden']),
    settingsCloseBtn: makeMockEl(),
    settingsBody: makeMockEl(),
    tabAudio: makeMockEl(['is-active'], { tab: 'AUDIO' }),
    tabGraphics: makeMockEl([], { tab: 'GRAPHICS' }),
    tabControls: makeMockEl([], { tab: 'CONTROLS' }),
    tabAccessibility: makeMockEl([], { tab: 'ACCESSIBILITY' }),
    panelAudio: makeMockEl(),
    panelGraphics: makeMockEl(['hidden']),
    panelControls: makeMockEl(['hidden']),
    panelAccessibility: makeMockEl(['hidden']),
    gfxPresetSelect: makeMockEl(),
    gfxScaleSlider: makeMockEl(),
    gfxScaleValue: makeMockEl(),
    gfxShadowsToggle: makeMockEl(),
    gfxShadowSizeSelect: makeMockEl(),
    gfxParticlesSlider: makeMockEl(),
    gfxParticlesValue: makeMockEl(),
    gfxEffectsSelect: makeMockEl(),
    gfxFovSlider: makeMockEl(),
    gfxFovValue: makeMockEl(),
    gfxResetBtn: makeMockEl(),
    ctrlInvertYToggle: makeMockEl(),
    ctrlResetBtn: makeMockEl(),
    a11yOpacitySlider: makeMockEl(),
    a11yOpacityValue: makeMockEl(),
    a11yHighContrastToggle: makeMockEl(),
    a11yReducedMotionToggle: makeMockEl(),
    a11yReducedShakeToggle: makeMockEl(),
    a11yReducedFlashToggle: makeMockEl(),
    a11yResetBtn: makeMockEl(),
    journalModal: makeMockEl(['hidden']),
    journalCloseBtn: makeMockEl(),
    jTabArchives: makeMockEl(['is-active'], { tab: 'ARCHIVES' }),
    jTabRecords: makeMockEl([], { tab: 'RECORDS' }),
    jTabCores: makeMockEl([], { tab: 'CORES' }),
    jTabChapter: makeMockEl([], { tab: 'CHAPTER' }),
    jPanelArchives: makeMockEl(),
    jPanelRecords: makeMockEl(['hidden']),
    jPanelCores: makeMockEl(['hidden']),
    jPanelChapter: makeMockEl(['hidden']),
    journalRecordsList: makeMockEl(),
    journalCoresList: makeMockEl(),
    journalChapterBox: makeMockEl(),
    howToPlayModal: makeMockEl(['hidden']),
    howToPlayCloseBtn: makeMockEl(),
    howToPlayDesktopSummary: makeMockEl(),
    howToPlayKeycapsGrid: makeMockEl(),
    standaloneCreditsModal: makeMockEl(['hidden']),
    standaloneCreditsCloseBtn: makeMockEl(),
    confirmModal: makeMockEl(['hidden']),
    confirmTitle: makeMockEl(),
    confirmBody: makeMockEl(),
    confirmAcceptBtn: makeMockEl(),
    confirmCancelBtn: makeMockEl(),
  };

  const dom = {
    ...raw,
    loadingSegments,
    settingsTabs: [raw.tabAudio, raw.tabGraphics, raw.tabControls, raw.tabAccessibility],
    settingsPanels: {
      AUDIO: raw.panelAudio,
      GRAPHICS: raw.panelGraphics,
      CONTROLS: raw.panelControls,
      ACCESSIBILITY: raw.panelAccessibility,
    },
    journalTabs: [raw.jTabArchives, raw.jTabRecords, raw.jTabCores, raw.jTabChapter],
    journalPanels: {
      ARCHIVES: raw.jPanelArchives,
      RECORDS: raw.jPanelRecords,
      CORES: raw.jPanelCores,
      CHAPTER: raw.jPanelChapter,
    },
  } as unknown as UIScreenDomElements;

  return { dom, raw, loadingSegments };
}

describe('Phase 31B — UI/UX Modernization, Pause/Settings Redesign, Subtitles & Cinematic Loading', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('drives real loading stages, segmented indicators, contextual boot telemetry, error recovery, and immediate ready transition', () => {
    vi.stubGlobal('document', {
      activeElement: null,
      createElement: (tag: string) => makeMockEl([], {}, tag),
    });

    const onRetryInit = vi.fn();
    const { dom, raw, loadingSegments } = createPhase31BDom();
    const ui = new UIScreenController(dom, new UserSettingsManager(new MemoryStorage(), false), {
      onNewGame: () => {},
      onContinueSession: () => {},
      onResumeGame: () => {},
      onRestartCheckpoint: () => {},
      onReturnToTitle: () => {},
      onRetryInit,
      getJournalContext: () => ({
        chapterLabel: 'PROLOGUE',
        chapterSummary: '',
        objectiveTitle: 'AWAKEN',
        objectiveDetail: '',
        discoveredRecords: [],
        cores: [],
      }),
    });

    // Stage 1 initial state
    expect(raw.loadingStageText!.textContent).toBe(LOADING_STAGE_MAP.core.label);
    expect(raw.loadingBootNote!.textContent).toBe(LOADING_STAGE_MAP.core.bootNote);
    expect(loadingSegments[0]!.classList.contains('is-active')).toBe(true);
    expect(loadingSegments[0]!.classList.contains('is-complete')).toBe(false);

    // Stage 3 marks stages 1-2 complete, stage 3 active, stages 4-5 pending
    ui.setLoadingStage('physics');
    expect(raw.loadingPercent!.textContent).toBe('STAGE 3/5 (EST. 60%)');
    expect(raw.loadingBootNote!.textContent).toBe(LOADING_STAGE_MAP.physics.bootNote);
    expect(loadingSegments[0]!.classList.contains('is-complete')).toBe(true);
    expect(loadingSegments[1]!.classList.contains('is-complete')).toBe(true);
    expect(loadingSegments[2]!.classList.contains('is-active')).toBe(true);
    expect(loadingSegments[3]!.classList.contains('is-active')).toBe(false);
    expect(raw.loadingBar!.classList.contains('is-indeterminate')).toBe(true);

    // Error state surfaces retry button and actionable note cleanly
    ui.showLoadingError('WebGL2 context unavailable.');
    expect(raw.loadingOverlay!.classList.contains('is-error')).toBe(true);
    expect(raw.loadingError!.classList.contains('hidden')).toBe(false);
    expect(raw.loadingRetryBtn!.classList.contains('hidden')).toBe(false);
    expect(raw.loadingRetryBtn!.focusCount).toBeGreaterThan(0);
    raw.loadingRetryBtn!.click();
    expect(onRetryInit).toHaveBeenCalledTimes(1);

    // Ready transitions immediately to Title Screen without artificial delay
    ui.setLoadingStage('ready');
    expect(raw.loadingOverlay!.classList.contains('is-error')).toBe(false);
    expect(raw.loadingOverlay!.classList.contains('hidden')).toBe(true);
    expect(raw.titleScreen!.classList.contains('hidden')).toBe(false);
    expect(raw.loadingPercent!.textContent).toBe('100% READY');
    expect(loadingSegments.every((s) => s.classList.contains('is-complete'))).toBe(true);

    ui.dispose();
  });

  it('hides gameplay subtitles when paused or on title/settings and restores active subtitle cleanly on resume', () => {
    const bus = new TypedEventBus();
    const container = makeMockEl(['hidden']);
    const channelBadge = makeMockEl();
    const speakerLabel = makeMockEl();
    const textBody = makeMockEl();

    const sub = new SubtitleController(bus, {
      container: container as unknown as HTMLElement,
      channelBadge: channelBadge as unknown as HTMLElement,
      speakerLabel: speakerLabel as unknown as HTMLElement,
      textBody: textBody as unknown as HTMLElement,
    });

    // Gameplay dialogue starts and displays subtitle
    bus.emit('dialogue:lineStarted', {
      lineId: 'prologue-01',
      sequenceId: 'seq-prologue',
      speaker: 'EVE',
      speakerLabel: 'EVE',
      channel: 'EVE_COMMS',
      text: 'Subject NK-07, containment diagnostics are online.',
      subtitleSegments: ['Subject NK-07, containment diagnostics are online.'],
      durationSeconds: 4.0,
      voiceAssetId: 'eve_prologue_01',
      chapterId: 'prologue',
    });
    expect(container.classList.contains('hidden')).toBe(false);
    expect(textBody.textContent).toContain('Subject NK-07');

    // Entering PAUSED suppresses subtitle without erasing active line
    sub.setSuppressed(true);
    expect(sub.isSuppressed()).toBe(true);
    expect(container.classList.contains('hidden')).toBe(true);

    // Toggling settings while paused must not reveal subtitles over Settings/Pause
    sub.updateSettings({ size: 'LARGE' });
    expect(container.classList.contains('hidden')).toBe(true);

    // Resuming PLAYING restores the exact active subtitle
    sub.setSuppressed(false);
    expect(sub.isSuppressed()).toBe(false);
    expect(container.classList.contains('hidden')).toBe(false);
    expect(textBody.textContent).toContain('Subject NK-07');

    // Returning to TITLE clears and suppresses subtitles
    sub.clear();
    sub.setSuppressed(true);
    expect(container.classList.contains('hidden')).toBe(true);

    // Any line emitted while suppressed remains hidden
    bus.emit('dialogue:lineStarted', {
      lineId: 'stray-line',
      sequenceId: 'seq-system',
      speaker: 'SYSTEM',
      speakerLabel: 'SYSTEM',
      channel: 'SYSTEM',
      text: 'Stray system notice.',
      subtitleSegments: ['Stray system notice.'],
      durationSeconds: 2.0,
      voiceAssetId: 'sys_notice_01',
      chapterId: 'prologue',
    });
    expect(container.classList.contains('hidden')).toBe(true);

    sub.dispose();
  });

  it('supports Pause menu keyboard navigation, Settings scroll reset, dynamic How-to-Play keycaps, and spoiler-safe Journal', () => {
    vi.stubGlobal('document', {
      activeElement: null,
      fullscreenEnabled: false,
      createElement: (tag: string) => makeMockEl([], {}, tag),
    });

    const storage = new MemoryStorage();
    const settings = new UserSettingsManager(storage, false);
    const onHover = vi.fn();
    const onReturnToTitle = vi.fn();
    const onOpenCinematicCredits = vi.fn();
    const { dom, raw } = createPhase31BDom();

    const ui = new UIScreenController(dom, settings, {
      onNewGame: () => {},
      onContinueSession: () => {},
      onResumeGame: () => {},
      onRestartCheckpoint: () => {},
      onReturnToTitle,
      onRetryInit: () => {},
      onOpenCinematicCredits,
      onUiHoverSound: onHover,
      getJournalContext: () => ({
        chapterLabel: 'CHAPTER 01 — BREACH',
        chapterSummary: 'Active Checkpoint: Sector 01.',
        objectiveTitle: 'DISABLE LOCKDOWN',
        objectiveDetail: 'Stabilize Geometry Anchors.',
        discoveredRecords: [],
        cores: [
          { id: 'sentinel-core', name: 'ACCESS CORE (SENTINEL)', collected: true },
          { id: 'mason-core', name: 'STRUCTURE CORE (MASON)', collected: false },
        ],
      }),
    });

    // Pause menu keyboard traversal skips disabled checkpoint button cleanly
    ui.setSessionStatus(true, false);
    ui.showPauseMenu();
    expect(ui.getActiveMode()).toBe('PAUSE');
    expect(raw.pauseCheckpointBtn!.disabled).toBe(true);

    const preventDefault = vi.fn();
    const handledDown = ui.handlePauseKeyDown({
      key: 'ArrowDown',
      preventDefault,
    } as unknown as KeyboardEvent);
    expect(handledDown).toBe(true);
    expect(preventDefault).toHaveBeenCalledTimes(1);
    expect((document as unknown as { activeElement: unknown }).activeElement).toBe(
      raw.pauseJournalBtn,
    );
    expect(onHover).toHaveBeenCalled();

    // End key jumps to Return to Title, and clicking opens confirmation dialog
    ui.handlePauseKeyDown({ key: 'End', preventDefault } as unknown as KeyboardEvent);
    expect((document as unknown as { activeElement: unknown }).activeElement).toBe(
      raw.pauseTitleBtn,
    );
    raw.pauseTitleBtn!.click();
    expect(ui.getActiveSubModal()).toBe('CONFIRM');
    raw.confirmAcceptBtn!.click();
    expect(onReturnToTitle).toHaveBeenCalledTimes(1);

    // Settings category switching resets scrollable settingsBody to top
    ui.openSettings('AUDIO', raw.pauseSettingsBtn as unknown as HTMLElement);
    raw.settingsBody!.scrollTop = 340;
    ui.selectSettingsTab('CONTROLS');
    expect(raw.settingsBody!.scrollTop).toBe(0);
    expect(raw.panelControls!.classList.contains('hidden')).toBe(false);
    expect(raw.panelAudio!.classList.contains('hidden')).toBe(true);

    // Tablist keyboard navigation (ArrowDown from AUDIO -> GRAPHICS)
    ui.selectSettingsTab('AUDIO');
    raw.tabAudio!.dispatch('keydown', { key: 'ArrowDown', preventDefault });
    expect(ui.getActiveSettingsTab()).toBe('GRAPHICS');
    expect((document as unknown as { activeElement: unknown }).activeElement).toBe(
      raw.tabGraphics,
    );

    // Backdrop click outside card closes Settings cleanly; inner clicks do not
    raw.settingsModal!.dispatch('click', { target: raw.settingsBody });
    expect(ui.getActiveSubModal()).toBe('SETTINGS');
    raw.settingsModal!.dispatch('click', { target: raw.settingsModal });
    expect(ui.getActiveSubModal()).toBe('NONE');
    expect(raw.pauseSettingsBtn!.focusCount).toBeGreaterThan(0);

    // Custom keybinding dynamically updates How-to-Play keycaps grid & summary
    const rebound = assignDesktopBinding(
      DEFAULT_DESKTOP_KEYBINDINGS,
      'UNRENDER',
      0,
      'KeyV',
      'REJECT_CONFLICT',
    );
    expect(rebound.ok).toBe(true);
    ui.syncSettingsControls(settings.updateControls({ keybindings: rebound.map }));
    expect(raw.howToPlayDesktopSummary!.textContent).toContain('UNRENDER with V');
    const renderedKeycaps = raw.howToPlayKeycapsGrid!.children.map(
      (item) => `${item.children[0]?.textContent}:${item.children[1]?.textContent}`,
    );
    expect(renderedKeycaps).toContain('UNRENDER:V');

    // Journal spoiler protection keeps uncollected core sealed
    ui.openJournal('CORES', raw.pauseJournalBtn as unknown as HTMLElement);
    const coreTexts = raw.journalCoresList!.children.map((el) => el.textContent);
    expect(coreTexts[0]).toContain('[ACQUIRED] ACCESS CORE (SENTINEL)');
    expect(coreTexts[1]).toContain('[UNDISCOVERED] STRUCTURE CORE (MASON) — Signal Sealed');

    // Credits launch callback remains intact from Title Screen
    ui.showTitleScreen();
    raw.titleCreditsBtn!.click();
    expect(onOpenCinematicCredits).toHaveBeenCalledTimes(1);

    ui.dispose();
  });

  it('preserves Phase 31 title screen, removes legacy loading card/sigil, avoids glassmorphism, and wires responsive + subtitle rules', async () => {
    const [html, tokensCss, loadingCss, menusCss, titleCss, engineSrc] = await Promise.all([
      readWorkspaceFile('index.html'),
      readWorkspaceFile('src/styles/design-tokens.css'),
      readWorkspaceFile('src/styles/loading-screen.css'),
      readWorkspaceFile('src/styles/menus-and-modals.css'),
      readWorkspaceFile('src/styles/title-screen.css'),
      readWorkspaceFile('src/core/GameEngine.ts'),
    ]);

    // Old loading card and geometric core-sigil emblem removed
    expect(html).not.toContain('class="loading-card"');
    expect(html).not.toContain('class="core-sigil"');
    expect(html).toContain('id="loading-overlay"');
    expect(html).toContain('id="loading-boot-note"');
    expect(html).toContain('data-loading-step="5"');

    // Phase 31 title screen preserved intact
    expect(html).toContain('id="title-screen"');
    expect(html).toContain('Every escape has happened before.');
    expect(titleCss).toContain('#overlay.is-title-active');

    // New Pause, Settings, Journal & How to Play structures present
    expect(html).toContain('id="pause-nav"');
    expect(html).toContain('id="settings-body"');
    expect(html).toContain('class="settings-sidebar"');
    expect(html).toContain('id="how-to-play-keycaps-grid"');
    expect(html).toContain('class="journal-workspace"');

    // Unified design tokens & zero glassmorphism across new stylesheets
    expect(tokensCss).toContain('--axon-graphite-950');
    expect(tokensCss).toContain('--axon-accent-amber');
    expect(tokensCss).toContain('--axon-accent-cyan');
    expect(tokensCss).not.toContain('backdrop-filter');
    expect(loadingCss).not.toContain('backdrop-filter');
    expect(menusCss).not.toContain('backdrop-filter');

    // Responsive, safe-area, high-contrast & reduced-motion support
    expect(loadingCss).toContain('prefers-reduced-motion: reduce');
    expect(loadingCss).toContain('body.a11y-high-contrast');
    expect(loadingCss).toContain('env(safe-area-inset-bottom)');
    expect(menusCss).toContain('@media (max-width: 760px)');
    expect(menusCss).toContain('@media (max-height: 520px) and (orientation: landscape)');
    expect(menusCss).toContain('body.a11y-high-contrast');
    expect(menusCss).toContain('env(safe-area-inset-bottom)');

    // GameEngine wires pause overlay framing, keyboard nav & subtitle suppression
    expect(engineSrc).toContain("this.dom.overlay.classList.toggle('is-pause-active', state === 'PAUSED')");
    expect(engineSrc).toContain('this.subtitleController?.setSuppressed(true)');
    expect(engineSrc).toContain('this.subtitleController?.setSuppressed(false)');
    expect(engineSrc).toContain('handlePauseKeyDown(event)');
  });
});
