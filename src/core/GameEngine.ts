import { GameLoop } from './GameLoop';
import { GameStateMachine } from './GameStateMachine';
import { TimeManager } from './TimeManager';
import { TypedEventBus, type EngineEventMap, type GameState } from './TypedEventBus';
import { PhysicsWorld } from '../physics/PhysicsWorld';
import { InputManager } from '../player/InputManager';
import { PlayerController } from '../player/PlayerController';
import { RenderSystem } from '../render/RenderSystem';
import { SceneManager } from '../render/SceneManager';
import { createGreyboxLabLayout } from '../world/GreyboxLabLayout';

export interface EngineUIDom {
  readonly canvas: HTMLCanvasElement;
  readonly hud: HTMLElement;
  readonly hudStatus: HTMLElement;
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
 * Rapier PhysicsWorld, NK-07 PlayerController, Three.js Scene/Renderer, and UI overlay.
 */
export class GameEngine {
  readonly eventBus = new TypedEventBus<EngineEventMap>();
  readonly stateMachine: GameStateMachine;
  readonly timeManager = new TimeManager({ fixedDt: 1 / 60, maxFrameDelta: 0.05, maxSubStepsPerFrame: 4 });
  readonly loop: GameLoop;
  readonly physics = new PhysicsWorld();

  private readonly dom: EngineUIDom;
  private readonly renderSystem: RenderSystem;
  private readonly sceneManager: SceneManager;
  private readonly input: InputManager;
  private playerController: PlayerController | null = null;
  private readonly unsubscribers: Array<() => void> = [];
  private disposed = false;

  constructor(dom: EngineUIDom) {
    this.dom = dom;
    this.stateMachine = new GameStateMachine('BOOT', this.eventBus);

    this.sceneManager = new SceneManager(window.innerWidth / Math.max(1, window.innerHeight));
    this.renderSystem = new RenderSystem(dom.canvas, (width, height) => {
      this.sceneManager.setAspect(width, height);
    });
    this.input = new InputManager(dom.canvas, this.eventBus, Number(dom.sensitivitySlider.value) || 1.0);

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

  /** Asynchronously initialize Rapier physics, greybox environment, and transition to READY. */
  async init(): Promise<void> {
    try {
      const layout = createGreyboxLabLayout();
      this.sceneManager.buildGreyboxLab(layout);

      await this.physics.init(layout.spawnPoint);
      this.physics.addStaticLayout(layout);

      this.playerController = new PlayerController(
        this.physics,
        layout.spawnYawRad,
        {},
        this.eventBus,
      );
      this.syncCameraPose();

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

  /** Clean up loops, listeners, GPU resources, and Rapier WASM memory. */
  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    this.loop.stop();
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
