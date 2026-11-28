import { GameLoop } from './GameLoop';
import { GameStateMachine } from './GameStateMachine';
import { TimeManager } from './TimeManager';
import { TypedEventBus, type EngineEventMap, type GameState } from './TypedEventBus';
import { PhysicsWorld } from '../physics/PhysicsWorld';
import { InputManager } from '../player/InputManager';
import { PlayerController } from '../player/PlayerController';
import { RealityManager } from '../reality/RealityManager';
import type { RealityMode } from '../reality/RealityTypes';
import { RenderSystem } from '../render/RenderSystem';
import { SceneManager } from '../render/SceneManager';
import { createGreyboxLabLayout } from '../world/GreyboxLabLayout';

export interface EngineUIDom {
  readonly canvas: HTMLCanvasElement;
  readonly hud: HTMLElement;
  readonly hudStatus: HTMLElement;
  readonly hudReality: HTMLElement;
  readonly hudWarning: HTMLElement;
  readonly hudReticle: HTMLElement;
  readonly realityFx: HTMLElement;
  readonly overlay: HTMLElement;
  readonly overlayTitle: HTMLElement;
  readonly overlaySubtitle: HTMLElement;
  readonly startButton: HTMLButtonElement;
  readonly sensitivitySlider: HTMLInputElement;
  readonly sensitivityValue: HTMLElement;
  readonly overlayError: HTMLElement;
}

/**
 * Top-level orchestrator binding Core Loop, State Machine, Input,
 * Dual Reality Manager, Rapier PhysicsWorld, NK-07 PlayerController,
 * Three.js Scene/Renderer, and minimal HUD overlay.
 */
export class GameEngine {
  readonly eventBus = new TypedEventBus<EngineEventMap>();
  readonly stateMachine: GameStateMachine;
  readonly timeManager = new TimeManager({ fixedDt: 1 / 60, maxFrameDelta: 0.05, maxSubStepsPerFrame: 4 });
  readonly loop: GameLoop;
  readonly physics = new PhysicsWorld();
  readonly realityManager: RealityManager;

  private readonly dom: EngineUIDom;
  private readonly renderSystem: RenderSystem;
  private readonly sceneManager: SceneManager;
  private readonly input: InputManager;
  private playerController: PlayerController | null = null;
  private readonly unsubscribers: Array<() => void> = [];
  private warningTimerId: number | null = null;
  private disposed = false;

  constructor(dom: EngineUIDom) {
    this.dom = dom;
    this.stateMachine = new GameStateMachine('BOOT', this.eventBus);

    this.sceneManager = new SceneManager(window.innerWidth / Math.max(1, window.innerHeight));
    this.renderSystem = new RenderSystem(dom.canvas, (width, height) => {
      this.sceneManager.setAspect(width, height);
    });
    this.input = new InputManager(dom.canvas, this.eventBus, Number(dom.sensitivitySlider.value) || 1.0);

    this.realityManager = new RealityManager({
      eventBus: this.eventBus,
      canSwitch: () => this.stateMachine.isPlaying(),
      validateTransition: (targetMode) => {
        if (!this.physics.isInitialized) {
          return { allowed: false, reason: 'Physics world not ready' };
        }
        if (this.physics.wouldEmbedInReality(targetMode)) {
          return {
            allowed: false,
            reason: 'TRANSITION BLOCKED // OBSTRUCTION DETECTED',
          };
        }
        return { allowed: true };
      },
    });

    this.loop = new GameLoop(
      {
        onFixedUpdate: (dt) => this.handleFixedUpdate(dt),
        onRender: (_alpha, frameDelta) => this.handleRender(frameDelta),
        isPaused: () => !this.stateMachine.isPlaying(),
      },
      this.timeManager,
    );

    this.bindEvents();
  }

  /** Asynchronously initialize Rapier physics, AETHERION facility, and transition to READY. */
  async init(): Promise<void> {
    try {
      const layout = createGreyboxLabLayout();
      this.sceneManager.buildGreyboxLab(layout);

      await this.physics.init(layout.spawnPoint);
      this.physics.addStaticLayout(layout);

      this.physics.setActiveReality(this.realityManager.mode);
      this.sceneManager.applyRealityMode(this.realityManager.mode, false);
      this.updateRealityHud(this.realityManager.mode);

      this.playerController = new PlayerController(
        this.physics,
        layout.spawnYawRad,
        {},
        this.eventBus,
      );
      this.syncCameraPose();

      this.input.setRealityToggleHandler(() => {
        this.realityManager.toggle();
      });
      this.input.attach();
      this.stateMachine.transition('READY');
      this.loop.start();
    } catch (error) {
      this.stateMachine.transition('ERROR');
      const message = error instanceof Error ? error.message : 'Failed to initialize engine';
      this.dom.overlayError.textContent = message;
      this.dom.overlayError.classList.remove('hidden');
      this.eventBus.emit('engine:error', { message, error });
    }
  }

  /** Clean up loops, listeners, timers, GPU resources, and Rapier WASM memory. */
  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    this.clearWarningTimer();
    this.loop.stop();
    this.input.setRealityToggleHandler(undefined);
    this.input.detach();

    for (const unsub of this.unsubscribers) {
      unsub();
    }
    this.unsubscribers.length = 0;

    this.dom.startButton.removeEventListener('click', this.handleStartClick);
    this.dom.sensitivitySlider.removeEventListener('input', this.handleSensitivityInput);

    this.physics.dispose();
    this.sceneManager.dispose();
    this.renderSystem.dispose();
    this.eventBus.clear();
  }

  private bindEvents(): void {
    this.dom.startButton.addEventListener('click', this.handleStartClick);
    this.dom.sensitivitySlider.addEventListener('input', this.handleSensitivityInput);

    this.unsubscribers.push(
      this.eventBus.on('state:changed', ({ to }) => {
        this.updateUIForState(to);
      }),
      this.eventBus.on('input:pointerlock', ({ locked }) => {
        if (locked) {
          if (this.stateMachine.state === 'READY' || this.stateMachine.state === 'PAUSED') {
            this.loop.resetClock();
            this.stateMachine.transition('PLAYING');
          }
        } else if (this.stateMachine.state === 'PLAYING') {
          this.stateMachine.transition('PAUSED');
        }
      }),
      this.eventBus.on('player:grounded', ({ grounded }) => {
        this.dom.hudStatus.textContent = grounded ? 'GROUNDED' : 'AIRBORNE';
      }),
      this.eventBus.on('reality:changed', ({ to }) => {
        this.physics.setActiveReality(to);
        this.sceneManager.applyRealityMode(to, true);
        this.updateRealityHud(to);
        this.triggerRealityFx('is-sweeping');
      }),
      this.eventBus.on('reality:transitionRejected', ({ reason }) => {
        this.showRejectionWarning(reason);
        this.triggerRealityFx('is-rejected');
      }),
    );
  }

  private handleFixedUpdate(fixedDt: number): void {
    if (!this.playerController || !this.stateMachine.isPlaying()) return;
    const axes = this.input.getMovementAxes();
    this.playerController.step(fixedDt, axes);
  }

  private handleRender(frameDelta: number): void {
    if (this.playerController && this.stateMachine.isPlaying()) {
      const lookDelta = this.input.consumeLookDelta();
      if (lookDelta.x !== 0 || lookDelta.y !== 0) {
        this.playerController.applyLookDelta(lookDelta);
      }
      this.syncCameraPose();
      this.sceneManager.update(frameDelta);
    }

    this.renderSystem.render(this.sceneManager.scene, this.sceneManager.camera);
  }

  private syncCameraPose(): void {
    if (!this.playerController) return;
    const pose = this.playerController.getCameraPose();
    this.sceneManager.camera.position.set(pose.position.x, pose.position.y, pose.position.z);
    this.sceneManager.camera.rotation.set(pose.pitch, pose.yaw, 0, 'YXZ');
  }

  private updateRealityHud(mode: RealityMode): void {
    const isDiagnostic = mode === 'DIAGNOSTIC';
    this.dom.hudReality.textContent = isDiagnostic ? 'DIAGNOSTIC MODE' : 'RENDERED MODE';
    this.dom.hudReality.classList.toggle('is-diagnostic', isDiagnostic);
    this.dom.hudReality.classList.toggle('is-rendered', !isDiagnostic);
    this.dom.hudReticle.classList.toggle('is-diagnostic', isDiagnostic);
  }

  private triggerRealityFx(cssClass: 'is-sweeping' | 'is-rejected'): void {
    const fx = this.dom.realityFx;
    fx.classList.remove('is-sweeping', 'is-rejected');
    // Force layout reflow so rapid valid switches re-trigger the CSS scan animation cleanly.
    void fx.offsetWidth;
    fx.classList.add(cssClass);
  }

  private showRejectionWarning(message: string): void {
    this.clearWarningTimer();
    this.dom.hudWarning.textContent = message;
    this.dom.hudWarning.classList.remove('hidden');
    this.warningTimerId = window.setTimeout(() => {
      this.dom.hudWarning.classList.add('hidden');
      this.warningTimerId = null;
    }, 1800);
  }

  private clearWarningTimer(): void {
    if (this.warningTimerId !== null) {
      window.clearTimeout(this.warningTimerId);
      this.warningTimerId = null;
    }
  }

  private updateUIForState(state: GameState): void {
    switch (state) {
      case 'READY':
        this.dom.hud.classList.add('hidden');
        this.dom.overlay.classList.remove('hidden');
        this.dom.overlayTitle.textContent = 'AXON: THE LAST ITERATION';
        this.dom.overlaySubtitle.textContent = 'Every escape has happened before.';
        this.dom.startButton.textContent = 'ENTER SIMULATION';
        break;
      case 'PLAYING':
        this.dom.overlay.classList.add('hidden');
        this.dom.hud.classList.remove('hidden');
        this.dom.hudStatus.textContent = this.playerController?.isGrounded ? 'GROUNDED' : 'AIRBORNE';
        break;
      case 'PAUSED':
        this.clearWarningTimer();
        this.dom.hudWarning.classList.add('hidden');
        this.dom.hud.classList.add('hidden');
        this.dom.overlay.classList.remove('hidden');
        this.dom.overlayTitle.textContent = 'SIMULATION PAUSED';
        this.dom.overlaySubtitle.textContent = 'Pointer lock released. Resume when ready.';
        this.dom.startButton.textContent = 'RESUME SIMULATION';
        break;
      case 'BOOT':
      case 'ERROR':
        this.dom.hud.classList.add('hidden');
        this.dom.overlay.classList.remove('hidden');
        break;
    }
  }

  private readonly handleStartClick = (): void => {
    if (this.stateMachine.state !== 'READY' && this.stateMachine.state !== 'PAUSED') return;
    this.input.requestPointerLock();
  };

  private readonly handleSensitivityInput = (): void => {
    const val = Number(this.dom.sensitivitySlider.value);
    if (!Number.isFinite(val)) return;
    this.input.setMouseSensitivity(val);
    this.dom.sensitivityValue.textContent = `${val.toFixed(2)}x`;
  };
}
