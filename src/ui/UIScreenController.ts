import type {
  GraphicsPreset,
  JournalContextData,
  JournalTabId,
  LoadingStageId,
  SettingsTabId,
  UserSettingsSnapshot,
} from './UITypes';
import type { UserSettingsManager } from './UserSettingsManager';

export interface LoadingStageInfo {
  readonly id: LoadingStageId;
  readonly label: string;
  readonly percent: number;
}

export const LOADING_STAGE_MAP: Readonly<Record<LoadingStageId, LoadingStageInfo>> = {
  core: { id: 'core', label: 'INITIALIZING CORE ENGINE', percent: 15 },
  physics: { id: 'physics', label: 'COMPILING RAPIER 3D PHYSICS', percent: 35 },
  environment: { id: 'environment', label: 'CONSTRUCTING AETHERION FACILITY', percent: 60 },
  audio: { id: 'audio', label: 'REGISTERING AUDIO & VOICE MANIFESTS', percent: 80 },
  campaign: { id: 'campaign', label: 'STABILIZING SUBJECT NK-07', percent: 95 },
  ready: { id: 'ready', label: 'SIMULATION READY', percent: 100 },
};

export interface UIScreenCallbacks {
  readonly onNewGame: () => void;
  readonly onContinueSession: () => void;
  readonly onResumeGame: () => void;
  readonly onRestartCheckpoint: () => void;
  readonly onReturnToTitle: () => void;
  readonly onRetryInit: () => void;
  readonly onDifficultyChange?: (difficulty: 'STORY' | 'STANDARD' | 'HARD') => void;
  readonly getJournalContext: () => JournalContextData;
  readonly onUiClickSound?: () => void;
}

export interface UIScreenDomElements {
  readonly loadingOverlay: HTMLElement;
  readonly loadingStageText: HTMLElement;
  readonly loadingBar: HTMLElement;
  readonly loadingPercent: HTMLElement;
  readonly loadingError: HTMLElement;
  readonly loadingRetryBtn: HTMLButtonElement;

  readonly titleScreen: HTMLElement;
  readonly titleNewGameBtn: HTMLButtonElement;
  readonly titleContinueBtn: HTMLButtonElement;
  readonly titleSettingsBtn: HTMLButtonElement;
  readonly titleHowToPlayBtn: HTMLButtonElement;
  readonly titleCreditsBtn: HTMLButtonElement;
  readonly titleDifficultySelect: HTMLSelectElement | null;

  readonly pauseScreen: HTMLElement;
  readonly pauseResumeBtn: HTMLButtonElement;
  readonly pauseCheckpointBtn: HTMLButtonElement;
  readonly pauseSettingsBtn: HTMLButtonElement;
  readonly pauseJournalBtn: HTMLButtonElement;
  readonly pauseHowToPlayBtn: HTMLButtonElement;
  readonly pauseTitleBtn: HTMLButtonElement;

  readonly settingsModal: HTMLElement;
  readonly settingsCloseBtn: HTMLButtonElement;
  readonly settingsTabs: readonly HTMLButtonElement[];
  readonly settingsPanels: Readonly<Record<SettingsTabId, HTMLElement>>;

  readonly gfxPresetSelect: HTMLSelectElement;
  readonly gfxScaleSlider: HTMLInputElement;
  readonly gfxScaleValue: HTMLElement;
  readonly gfxShadowsToggle: HTMLInputElement;
  readonly gfxShadowSizeSelect: HTMLSelectElement;
  readonly gfxParticlesSlider: HTMLInputElement;
  readonly gfxParticlesValue: HTMLElement;
  readonly gfxEffectsSelect: HTMLSelectElement;
  readonly gfxFovSlider: HTMLInputElement;
  readonly gfxFovValue: HTMLElement;
  readonly gfxResetBtn: HTMLButtonElement;

  readonly ctrlInvertYToggle: HTMLInputElement;
  readonly ctrlResetBtn: HTMLButtonElement;

  readonly a11yOpacitySlider: HTMLInputElement;
  readonly a11yOpacityValue: HTMLElement;
  readonly a11yHighContrastToggle: HTMLInputElement;
  readonly a11yReducedMotionToggle: HTMLInputElement;
  readonly a11yReducedShakeToggle: HTMLInputElement;
  readonly a11yReducedFlashToggle: HTMLInputElement;
  readonly a11yResetBtn: HTMLButtonElement;

  readonly journalModal: HTMLElement;
  readonly journalCloseBtn: HTMLButtonElement;
  readonly journalTabs: readonly HTMLButtonElement[];
  readonly journalPanels: Readonly<Record<JournalTabId, HTMLElement>>;
  readonly journalRecordsList: HTMLElement;
  readonly journalCoresList: HTMLElement;
  readonly journalChapterBox: HTMLElement;

  readonly howToPlayModal: HTMLElement;
  readonly howToPlayCloseBtn: HTMLButtonElement;

  readonly standaloneCreditsModal: HTMLElement;
  readonly standaloneCreditsCloseBtn: HTMLButtonElement;

  readonly confirmModal: HTMLElement;
  readonly confirmTitle: HTMLElement;
  readonly confirmBody: HTMLElement;
  readonly confirmAcceptBtn: HTMLButtonElement;
  readonly confirmCancelBtn: HTMLButtonElement;
}

/**
 * Coordinates Phase 13 screen navigation, loading stages, unified tabbed settings,
 * spoiler-protected Research Journal, How-To-Play, Credits, confirmation dialogs,
 * and keyboard focus management without owning gameplay simulation state.
 */
export class UIScreenController {
  private readonly dom: UIScreenDomElements;
  private readonly settings: UserSettingsManager;
  private readonly callbacks: UIScreenCallbacks;

  private activeMode: 'LOADING' | 'TITLE' | 'GAMEPLAY' | 'PAUSE' | 'DEFEAT' | 'COMPLETE' =
    'LOADING';
  private activeSubModal:
    | 'NONE'
    | 'SETTINGS'
    | 'JOURNAL'
    | 'HOW_TO_PLAY'
    | 'CREDITS'
    | 'CONFIRM' = 'NONE';
  private activeSettingsTab: SettingsTabId = 'AUDIO';
  private activeJournalTab: JournalTabId = 'ARCHIVES';
  private hasActiveSession = false;
  private hasCheckpoint = false;
  private pendingConfirmAction: (() => void) | null = null;
  private disposed = false;

  public constructor(
    dom: UIScreenDomElements,
    settings: UserSettingsManager,
    callbacks: UIScreenCallbacks,
  ) {
    this.dom = dom;
    this.settings = settings;
    this.callbacks = callbacks;

    this.bindEvents();
    this.syncSettingsControls(this.settings.getSnapshot());
    this.setLoadingStage('core');
  }

  public getActiveSubModal(): string {
    return this.activeSubModal;
  }

  public getActiveMode(): string {
    return this.activeMode;
  }

  public getActiveSettingsTab(): SettingsTabId {
    return this.activeSettingsTab;
  }

  public getActiveJournalTab(): JournalTabId {
    return this.activeJournalTab;
  }

  public setLoadingStage(stage: LoadingStageId): void {
    const info = LOADING_STAGE_MAP[stage];
    this.dom.loadingStageText.textContent = info.label;
    this.dom.loadingBar.style.width = `${info.percent}%`;
    this.dom.loadingPercent.textContent = `${info.percent}%`;
    this.dom.loadingError.classList.add('hidden');
    this.dom.loadingRetryBtn.classList.add('hidden');

    if (stage === 'ready') {
      this.dom.loadingOverlay.classList.add('hidden');
      this.showTitleScreen();
    } else {
      this.activeMode = 'LOADING';
      this.dom.loadingOverlay.classList.remove('hidden');
    }
  }

  public showLoadingError(message: string): void {
    this.activeMode = 'LOADING';
    this.dom.loadingOverlay.classList.remove('hidden');
    this.dom.loadingStageText.textContent = 'INITIALIZATION ERROR';
    this.dom.loadingError.textContent = message;
    this.dom.loadingError.classList.remove('hidden');
    this.dom.loadingRetryBtn.classList.remove('hidden');
    this.focusSafe(this.dom.loadingRetryBtn);
  }

  public setSessionStatus(hasSession: boolean, hasCheckpoint: boolean): void {
    this.hasActiveSession = hasSession;
    this.hasCheckpoint = hasCheckpoint;
    this.dom.titleContinueBtn.classList.toggle('hidden', !hasSession);
    this.dom.titleContinueBtn.disabled = !hasSession;
    this.dom.pauseCheckpointBtn.disabled = !hasCheckpoint;
    this.dom.pauseCheckpointBtn.classList.toggle('is-disabled', !hasCheckpoint);
  }

  public showTitleScreen(): void {
    this.activeMode = 'TITLE';
    this.closeSubModal();
    this.dom.loadingOverlay.classList.add('hidden');
    this.dom.pauseScreen.classList.add('hidden');
    this.dom.titleScreen.classList.remove('hidden');
    this.setSessionStatus(this.hasActiveSession, this.hasCheckpoint);
    this.focusSafe(this.hasActiveSession ? this.dom.titleContinueBtn : this.dom.titleNewGameBtn);
  }

  public showGameplay(): void {
    this.activeMode = 'GAMEPLAY';
    this.closeSubModal();
    this.dom.loadingOverlay.classList.add('hidden');
    this.dom.titleScreen.classList.add('hidden');
    this.dom.pauseScreen.classList.add('hidden');
  }

  public showPauseMenu(): void {
    this.activeMode = 'PAUSE';
    this.closeSubModal();
    this.dom.loadingOverlay.classList.add('hidden');
    this.dom.titleScreen.classList.add('hidden');
    this.dom.pauseScreen.classList.remove('hidden');
    this.setSessionStatus(this.hasActiveSession, this.hasCheckpoint);
    this.focusSafe(this.dom.pauseResumeBtn);
  }

  public showEndOverlay(kind: 'DEFEAT' | 'COMPLETE'): void {
    this.activeMode = kind;
    this.closeSubModal();
    this.dom.loadingOverlay.classList.add('hidden');
    this.dom.titleScreen.classList.add('hidden');
    this.dom.pauseScreen.classList.add('hidden');
  }

  public openSettings(tab: SettingsTabId = 'AUDIO'): void {
    this.closeSubModal();
    this.activeSubModal = 'SETTINGS';
    this.selectSettingsTab(tab);
    this.syncSettingsControls(this.settings.getSnapshot());
    this.dom.settingsModal.classList.remove('hidden');
    this.focusSafe(this.dom.settingsCloseBtn);
  }

  public openJournal(tab: JournalTabId = 'ARCHIVES'): void {
    this.closeSubModal();
    this.activeSubModal = 'JOURNAL';
    this.refreshJournalData();
    this.selectJournalTab(tab);
    this.dom.journalModal.classList.remove('hidden');
    this.focusSafe(this.dom.journalCloseBtn);
  }

  public openHowToPlay(): void {
    this.closeSubModal();
    this.activeSubModal = 'HOW_TO_PLAY';
    this.dom.howToPlayModal.classList.remove('hidden');
    this.focusSafe(this.dom.howToPlayCloseBtn);
  }

  public openStandaloneCredits(): void {
    this.closeSubModal();
    this.activeSubModal = 'CREDITS';
    this.dom.standaloneCreditsModal.classList.remove('hidden');
    this.focusSafe(this.dom.standaloneCreditsCloseBtn);
  }

  public openConfirm(title: string, body: string, onAccept: () => void): void {
    this.closeSubModal();
    this.activeSubModal = 'CONFIRM';
    this.pendingConfirmAction = onAccept;
    this.dom.confirmTitle.textContent = title;
    this.dom.confirmBody.textContent = body;
    this.dom.confirmModal.classList.remove('hidden');
    this.focusSafe(this.dom.confirmCancelBtn);
  }

  public closeSubModal(): boolean {
    if (this.activeSubModal === 'NONE') return false;
    this.activeSubModal = 'NONE';
    this.pendingConfirmAction = null;
    this.dom.settingsModal.classList.add('hidden');
    this.dom.journalModal.classList.add('hidden');
    this.dom.howToPlayModal.classList.add('hidden');
    this.dom.standaloneCreditsModal.classList.add('hidden');
    this.dom.confirmModal.classList.add('hidden');
    return true;
  }

  /** Handle Escape key cleanly inside open modals before gameplay pause toggling. */
  public handleEscapeKey(): boolean {
    if (this.activeSubModal !== 'NONE') {
      this.closeSubModal();
      return true;
    }
    return false;
  }

  public syncSettingsControls(snap: UserSettingsSnapshot): void {
    this.dom.gfxPresetSelect.value = snap.graphics.preset;
    this.dom.gfxScaleSlider.value = String(snap.graphics.renderScale);
    this.dom.gfxScaleValue.textContent = `${Math.round(snap.graphics.renderScale * 100)}%`;
    this.dom.gfxShadowsToggle.checked = snap.graphics.shadowsEnabled;
    this.dom.gfxShadowSizeSelect.value = String(snap.graphics.shadowMapSize);
    this.dom.gfxShadowSizeSelect.disabled = !snap.graphics.shadowsEnabled;
    this.dom.gfxParticlesSlider.value = String(snap.graphics.particleDensity);
    this.dom.gfxParticlesValue.textContent = `${Math.round(snap.graphics.particleDensity * 100)}%`;
    this.dom.gfxEffectsSelect.value = snap.graphics.effectsQuality;
    this.dom.gfxFovSlider.value = String(snap.graphics.fov);
    this.dom.gfxFovValue.textContent = `${snap.graphics.fov}°`;

    this.dom.ctrlInvertYToggle.checked = snap.controls.invertY;

    this.dom.a11yOpacitySlider.value = String(snap.accessibility.subtitleOpacity);
    this.dom.a11yOpacityValue.textContent = `${Math.round(snap.accessibility.subtitleOpacity * 100)}%`;
    this.dom.a11yHighContrastToggle.checked = snap.accessibility.highContrast;
    this.dom.a11yReducedMotionToggle.checked = snap.accessibility.reducedMotion;
    this.dom.a11yReducedShakeToggle.checked = snap.accessibility.reducedCameraShake;
    this.dom.a11yReducedFlashToggle.checked = snap.accessibility.reducedScreenFlash;
  }

  public selectSettingsTab(tab: SettingsTabId): void {
    this.activeSettingsTab = tab;
    for (const btn of this.dom.settingsTabs) {
      const isSelected = btn.dataset.tab === tab;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-selected', String(isSelected));
    }
    for (const [key, panel] of Object.entries(this.dom.settingsPanels)) {
      panel.classList.toggle('hidden', key !== tab);
    }
  }

  public selectJournalTab(tab: JournalTabId): void {
    this.activeJournalTab = tab;
    for (const btn of this.dom.journalTabs) {
      const isSelected = btn.dataset.tab === tab;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-selected', String(isSelected));
    }
    for (const [key, panel] of Object.entries(this.dom.journalPanels)) {
      panel.classList.toggle('hidden', key !== tab);
    }
  }

  public refreshJournalData(): void {
    const data = this.callbacks.getJournalContext();

    // Discovered narrative records only (zero spoiler leakage)
    this.dom.journalRecordsList.replaceChildren();
    if (data.discoveredRecords.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'journal-empty';
      empty.textContent = 'No transmissions logged in the current session yet.';
      this.dom.journalRecordsList.appendChild(empty);
    } else {
      for (const rec of data.discoveredRecords) {
        const item = document.createElement('div');
        item.className = 'journal-record-item';
        const head = document.createElement('div');
        head.className = 'journal-record-head';
        head.textContent = `${rec.speaker} // ${rec.chapterId.toUpperCase()}`;
        const body = document.createElement('div');
        body.className = 'journal-record-body';
        body.textContent = rec.text;
        item.appendChild(head);
        item.appendChild(body);
        this.dom.journalRecordsList.appendChild(item);
      }
    }

    // Guardian Core status (only shows collected status; hides unrevealed details)
    this.dom.journalCoresList.replaceChildren();
    for (const core of data.cores) {
      const row = document.createElement('div');
      row.className = `journal-core-row ${core.collected ? 'is-collected' : 'is-pending'}`;
      row.textContent = core.collected
        ? `[ACQUIRED] ${core.name}`
        : `[UNDISCOVERED] ${core.name} — Signal Sealed`;
      this.dom.journalCoresList.appendChild(row);
    }

    // Active chapter status only
    this.dom.journalChapterBox.replaceChildren();
    const h = document.createElement('div');
    h.className = 'journal-chapter-title';
    h.textContent = data.chapterLabel;
    const obj = document.createElement('div');
    obj.className = 'journal-chapter-obj';
    obj.textContent = `PRIMARY OBJECTIVE: ${data.objectiveTitle}`;
    const det = document.createElement('p');
    det.className = 'journal-chapter-detail';
    det.textContent = `${data.objectiveDetail} ${data.chapterSummary}`.trim();
    this.dom.journalChapterBox.appendChild(h);
    this.dom.journalChapterBox.appendChild(obj);
    this.dom.journalChapterBox.appendChild(det);
  }

  public dispose(): void {
    this.disposed = true;
    this.pendingConfirmAction = null;
  }

  private focusSafe(el: HTMLElement | null | undefined): void {
    if (!el || this.disposed) return;
    if (typeof el.focus === 'function') {
      try {
        el.focus();
      } catch {
        // Ignore non-DOM mock environments
      }
    }
  }

  private bindEvents(): void {
    const click = () => this.callbacks.onUiClickSound?.();

    this.dom.loadingRetryBtn.addEventListener('click', () => {
      click();
      this.callbacks.onRetryInit();
    });

    this.dom.titleNewGameBtn.addEventListener('click', () => {
      click();
      if (this.hasActiveSession) {
        this.openConfirm(
          'START NEW ITERATION?',
          'Current session progress will be reset and NK-07 will re-initialize inside Containment Wing NK-07.',
          () => this.callbacks.onNewGame(),
        );
      } else {
        this.callbacks.onNewGame();
      }
    });

    this.dom.titleContinueBtn.addEventListener('click', () => {
      click();
      if (this.hasActiveSession) this.callbacks.onContinueSession();
    });
    this.dom.titleSettingsBtn.addEventListener('click', () => {
      click();
      this.openSettings('AUDIO');
    });
    this.dom.titleHowToPlayBtn.addEventListener('click', () => {
      click();
      this.openHowToPlay();
    });
    this.dom.titleCreditsBtn.addEventListener('click', () => {
      click();
      this.openStandaloneCredits();
    });
    this.dom.titleDifficultySelect?.addEventListener('change', () => {
      const val = this.dom.titleDifficultySelect?.value;
      if (val === 'STORY' || val === 'STANDARD' || val === 'HARD') {
        this.callbacks.onDifficultyChange?.(val);
      }
    });

    // Pause actions
    this.dom.pauseResumeBtn.addEventListener('click', () => {
      click();
      this.callbacks.onResumeGame();
    });
    this.dom.pauseCheckpointBtn.addEventListener('click', () => {
      click();
      if (this.hasCheckpoint) {
        this.openConfirm(
          'RESTART FROM CHECKPOINT?',
          'Returns NK-07 to the latest active campaign or boss checkpoint.',
          () => this.callbacks.onRestartCheckpoint(),
        );
      }
    });
    this.dom.pauseSettingsBtn.addEventListener('click', () => {
      click();
      this.openSettings('AUDIO');
    });
    this.dom.pauseJournalBtn.addEventListener('click', () => {
      click();
      this.openJournal('ARCHIVES');
    });
    this.dom.pauseHowToPlayBtn.addEventListener('click', () => {
      click();
      this.openHowToPlay();
    });
    this.dom.pauseTitleBtn.addEventListener('click', () => {
      click();
      this.openConfirm(
        'RETURN TO TITLE SCREEN?',
        'Your active simulation remains resumable via CONTINUE (SESSION ONLY) until you start a New Game or close the tab.',
        () => this.callbacks.onReturnToTitle(),
      );
    });

    // Settings tabs & close
    this.dom.settingsCloseBtn.addEventListener('click', () => {
      click();
      this.closeSubModal();
    });
    for (const btn of this.dom.settingsTabs) {
      btn.addEventListener('click', () => {
        click();
        const t = btn.dataset.tab as SettingsTabId | undefined;
        if (t) this.selectSettingsTab(t);
      });
    }

    // Graphics controls
    this.dom.gfxPresetSelect.addEventListener('change', () => {
      const p = this.dom.gfxPresetSelect.value as GraphicsPreset;
      this.syncSettingsControls(this.settings.applyGraphicsPreset(p));
    });
    this.dom.gfxScaleSlider.addEventListener('input', () => {
      this.syncSettingsControls(
        this.settings.updateGraphics({ renderScale: Number.parseFloat(this.dom.gfxScaleSlider.value) }),
      );
    });
    this.dom.gfxShadowsToggle.addEventListener('change', () => {
      this.syncSettingsControls(
        this.settings.updateGraphics({ shadowsEnabled: this.dom.gfxShadowsToggle.checked }),
      );
    });
    this.dom.gfxShadowSizeSelect.addEventListener('change', () => {
      const sz = Number.parseInt(this.dom.gfxShadowSizeSelect.value, 10) as 512 | 1024 | 2048;
      this.syncSettingsControls(this.settings.updateGraphics({ shadowMapSize: sz }));
    });
    this.dom.gfxParticlesSlider.addEventListener('input', () => {
      this.syncSettingsControls(
        this.settings.updateGraphics({
          particleDensity: Number.parseFloat(this.dom.gfxParticlesSlider.value),
        }),
      );
    });
    this.dom.gfxEffectsSelect.addEventListener('change', () => {
      const q = this.dom.gfxEffectsSelect.value as 'LOW' | 'MEDIUM' | 'HIGH';
      this.syncSettingsControls(this.settings.updateGraphics({ effectsQuality: q }));
    });
    this.dom.gfxFovSlider.addEventListener('input', () => {
      this.syncSettingsControls(
        this.settings.updateGraphics({ fov: Number.parseInt(this.dom.gfxFovSlider.value, 10) }),
      );
    });
    this.dom.gfxResetBtn.addEventListener('click', () => {
      click();
      this.syncSettingsControls(this.settings.resetCategory('GRAPHICS'));
    });

    // Controls tab
    this.dom.ctrlInvertYToggle.addEventListener('change', () => {
      this.syncSettingsControls(
        this.settings.updateControls({ invertY: this.dom.ctrlInvertYToggle.checked }),
      );
    });
    this.dom.ctrlResetBtn.addEventListener('click', () => {
      click();
      this.syncSettingsControls(this.settings.resetCategory('CONTROLS'));
    });

    // Accessibility tab
    this.dom.a11yOpacitySlider.addEventListener('input', () => {
      this.syncSettingsControls(
        this.settings.updateAccessibility({
          subtitleOpacity: Number.parseFloat(this.dom.a11yOpacitySlider.value),
        }),
      );
    });
    this.dom.a11yHighContrastToggle.addEventListener('change', () => {
      this.syncSettingsControls(
        this.settings.updateAccessibility({
          highContrast: this.dom.a11yHighContrastToggle.checked,
        }),
      );
    });
    this.dom.a11yReducedMotionToggle.addEventListener('change', () => {
      this.syncSettingsControls(
        this.settings.updateAccessibility({
          reducedMotion: this.dom.a11yReducedMotionToggle.checked,
        }),
      );
    });
    this.dom.a11yReducedShakeToggle.addEventListener('change', () => {
      this.syncSettingsControls(
        this.settings.updateAccessibility({
          reducedCameraShake: this.dom.a11yReducedShakeToggle.checked,
        }),
      );
    });
    this.dom.a11yReducedFlashToggle.addEventListener('change', () => {
      this.syncSettingsControls(
        this.settings.updateAccessibility({
          reducedScreenFlash: this.dom.a11yReducedFlashToggle.checked,
        }),
      );
    });
    this.dom.a11yResetBtn.addEventListener('click', () => {
      click();
      this.syncSettingsControls(this.settings.resetCategory('ACCESSIBILITY'));
    });

    // Journal tabs & close
    this.dom.journalCloseBtn.addEventListener('click', () => {
      click();
      this.closeSubModal();
    });
    for (const btn of this.dom.journalTabs) {
      btn.addEventListener('click', () => {
        click();
        const t = btn.dataset.tab as JournalTabId | undefined;
        if (t) this.selectJournalTab(t);
      });
    }

    // How to play / Credits / Confirm
    this.dom.howToPlayCloseBtn.addEventListener('click', () => {
      click();
      this.closeSubModal();
    });
    this.dom.standaloneCreditsCloseBtn.addEventListener('click', () => {
      click();
      this.closeSubModal();
    });
    this.dom.confirmCancelBtn.addEventListener('click', () => {
      click();
      this.closeSubModal();
    });
    this.dom.confirmAcceptBtn.addEventListener('click', () => {
      click();
      const fn = this.pendingConfirmAction;
      this.closeSubModal();
      fn?.();
    });
  }
}
