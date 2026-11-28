import { AbilityController } from '../abilities/AbilityController';
import { PhaseDashAbility } from '../abilities/PhaseDashAbility';
import { AnchorActionExecutor } from '../anchors/AnchorActionExecutor';
import { computeViewForward, AnchorInteractionSystem } from '../anchors/AnchorInteractionSystem';
import { GeometryAnchorManager } from '../anchors/GeometryAnchorManager';
import {
  COMBAT_CALIBRATION_ANCHORS,
  COMBAT_CALIBRATION_TARGET_DEFS,
} from '../combat/CombatConfig';
import { CombatSystem } from '../combat/CombatSystem';
import { EnergyPulseAbility } from '../combat/EnergyPulseAbility';
import { TrainingTarget } from '../combat/TrainingTarget';
import {
  ENCOUNTER_ANCHOR_DEFINITIONS,
  PHASE_08_ENCOUNTERS,
} from '../encounters/EncounterDefinitions';
import { EncounterManager } from '../encounters/EncounterManager';
import { EnemyEntity } from '../enemies/EnemyEntity';
import { EnemyManager } from '../enemies/EnemyManager';
import { EnemyProjectileManager } from '../enemies/EnemyProjectileManager';
import { EnemyVisualFactory } from '../enemies/EnemyVisualFactory';
import { PhysicsWorld } from '../physics/PhysicsWorld';
import { InputManager } from '../player/InputManager';
import { PlayerController } from '../player/PlayerController';
import {
  CALIBRATION_SEQUENCE_01_ANCHORS,
  CALIBRATION_SEQUENCE_01_PUZZLE,
} from '../puzzles/CalibrationSequence01';
import { PuzzleManager } from '../puzzles/PuzzleManager';
import { RealityManager } from '../reality/RealityManager';
import type { RealityMode } from '../reality/RealityTypes';
import { CombatEffectsManager } from '../render/CombatEffectsManager';
import { RendererDeviceViewmodel } from '../render/RendererDeviceViewmodel';
import { RenderSystem } from '../render/RenderSystem';
import { SceneManager } from '../render/SceneManager';
import { createGreyboxLabLayout, type GreyboxLabLayout } from '../world/GreyboxLabLayout';
import { GameLoop } from './GameLoop';
import { GameStateMachine } from './GameStateMachine';
import { TimeManager } from './TimeManager';
import { TypedEventBus, type EngineEventMap, type GameState } from './TypedEventBus';

export interface EngineUIDom {
  readonly canvas: HTMLCanvasElement;
  readonly hud: HTMLElement;
  readonly hudStatus: HTMLElement;
  readonly hudReality: HTMLElement;
  readonly hudHealthValue: HTMLElement;
  readonly hudHealthBar: HTMLElement;
  readonly hudPuzzle: HTMLElement;
  readonly hudCombat: HTMLElement;
  readonly hudEncounter: HTMLElement;
  readonly hudWarning: HTMLElement;
  readonly hudTarget: HTMLElement;
  readonly hudTargetName: HTMLElement;
  readonly hudTargetHealth: HTMLElement;
  readonly hudTargetBar: HTMLElement;
  readonly hudTargetTag: HTMLElement;
  readonly hudPrompt: HTMLElement;
  readonly hudReticle: HTMLElement;
  readonly realityFx: HTMLElement;
  readonly dashFx: HTMLElement;
  readonly damageFx: HTMLElement;
  readonly hudDashState: HTMLElement;
  readonly hudDashBar: HTMLElement;
  readonly hudWeaponState: HTMLElement;
  readonly hudWeaponBar: HTMLElement;
  readonly overlay: HTMLElement;
  readonly overlayTitle: HTMLElement;
  readonly overlaySubtitle: HTMLElement;
  readonly startButton: HTMLButtonElement;
  readonly defeatOverlay: HTMLElement;
  readonly restartButton: HTMLButtonElement;
  readonly sensitivitySlider: HTMLInputElement;
  readonly sensitivityValue: HTMLElement;
  readonly overlayError: HTMLElement;
}

/**
 * Top-level orchestrator binding Core Loop, State Machine, Input,
 * Dual Reality Manager, Geometry Anchors, Puzzle Manager, Abilities (Phase Dash & Energy Pulse),
 * Combat System, RENDERER Viewmodel, Rapier PhysicsWorld, NK-07 PlayerController, and HUD.
 */
export class GameEngine {
  readonly eventBus = new TypedEventBus<EngineEventMap>();
  readonly stateMachine: GameStateMachine;
  readonly timeManager = new TimeManager({ fixedDt: 1 / 60, maxFrameDelta: 0.05, maxSubStepsPerFrame: 4 });
  readonly loop: GameLoop;
  readonly physics = new PhysicsWorld();
  readonly realityManager: RealityManager;
  readonly abilityController = new AbilityController();
  readonly phaseDash: PhaseDashAbility;
  readonly energyPulse: EnergyPulseAbility;

  private readonly dom: EngineUIDom;
  private readonly renderSystem: RenderSystem;
  private readonly sceneManager: SceneManager;
  private readonly viewmodel: RendererDeviceViewmodel;
  private readonly combatEffects: CombatEffectsManager;
  private readonly enemyVisualFactory = new EnemyVisualFactory();
  private readonly enemyProjectiles = new EnemyProjectileManager();
  private readonly input: InputManager;

  private layout: GreyboxLabLayout | null = null;
  private playerController: PlayerController | null = null;
  private anchorManager: GeometryAnchorManager | null = null;
  private anchorInteraction: AnchorInteractionSystem | null = null;
  private puzzleManager: PuzzleManager | null = null;
  private combatSystem: CombatSystem | null = null;
  private enemyManager: EnemyManager | null = null;
  private encounterManager: EncounterManager | null = null;

  private readonly unsubscribers: Array<() => void> = [];
  private reticleScanAccum = 0;
  private statusTimerId: number | null = null;
  private disposed = false;

  constructor(dom: EngineUIDom) {
    this.dom = dom;
    this.stateMachine = new GameStateMachine('BOOT', this.eventBus);
    this.phaseDash = this.abilityController.register(new PhaseDashAbility({}, this.eventBus));
    this.energyPulse = this.abilityController.register(new EnergyPulseAbility());

    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    this.sceneManager = new SceneManager(aspect);
    this.viewmodel = new RendererDeviceViewmodel(aspect);
    this.combatEffects = new CombatEffectsManager();
    this.sceneManager.scene.add(this.combatEffects.group);
    this.sceneManager.scene.add(this.enemyVisualFactory.group);
    this.sceneManager.scene.add(this.enemyProjectiles.group);

    this.renderSystem = new RenderSystem(dom.canvas, (width, height) => {
      this.sceneManager.setAspect(width, height);
      this.viewmodel.setAspect(width, height);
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

  /** Asynchronously initialize Rapier physics, facility, anchors, puzzles, combat, and enter READY. */
  async init(): Promise<void> {
    try {
      const layout = createGreyboxLabLayout();
      this.layout = layout;
      this.sceneManager.buildGreyboxLab(layout);

      await this.physics.init(layout.spawnPoint);
      this.physics.addStaticLayout(layout);

      const executor = new AnchorActionExecutor(
        this.physics,
        this.sceneManager.getAnchorVisualDriver(),
      );
      this.anchorManager = new GeometryAnchorManager(
        executor,
        this.sceneManager.getAnchorVisualDriver(),
        this.eventBus,
      );
      this.anchorManager.registerAll([
        ...CALIBRATION_SEQUENCE_01_ANCHORS,
        ...COMBAT_CALIBRATION_ANCHORS,
        ...ENCOUNTER_ANCHOR_DEFINITIONS,
      ]);

      this.anchorInteraction = new AnchorInteractionSystem(
        this.anchorManager,
        this.physics,
        this.eventBus,
      );

      this.puzzleManager = new PuzzleManager(this.anchorManager, this.eventBus);
      this.puzzleManager.register(CALIBRATION_SEQUENCE_01_PUZZLE);

      this.combatSystem = new CombatSystem(this.physics, {
        eventBus: this.eventBus,
        energyPulse: this.energyPulse,
        isAnchorActivated: (anchorId) => this.anchorManager?.getState(anchorId) === 'ACTIVATED',
      });
      this.registerCombatCalibrationTargets();

      this.enemyManager = new EnemyManager({
        physics: this.physics,
        combatSystem: this.combatSystem,
        projectiles: this.enemyProjectiles,
        visualFactory: this.enemyVisualFactory,
        eventBus: this.eventBus,
      });

      this.encounterManager = new EncounterManager(
        this.enemyManager,
        this.enemyProjectiles,
        this.eventBus,
      );
      this.encounterManager.registerAll(PHASE_08_ENCOUNTERS);

      this.physics.setActiveReality(this.realityManager.mode);
      this.sceneManager.applyRealityMode(this.realityManager.mode, false);
      this.updateRealityHud(this.realityManager.mode);
      this.updateHealthHud();
      this.updateDashHud();
      this.updateWeaponHud();

      this.playerController = new PlayerController(
        this.physics,
        layout.spawnYawRad,
        {},
        this.eventBus,
        this.phaseDash,
      );
      this.syncCameraPose();

      this.input.setRealityToggleHandler(() => {
        this.realityManager.toggle();
      });
      this.input.setInteractHandler(() => {
        this.anchorInteraction?.tryInteract(
          this.realityManager.mode,
          this.stateMachine.isPlaying(),
        );
      });
      this.input.setPhaseDashHandler(() => {
        this.playerController?.triggerPhaseDash(
          this.input.getMovementAxes(),
          this.stateMachine.isPlaying(),
        );
      });
      this.input.setPrimaryFireHandler(() => {
        if (!this.playerController || !this.combatSystem) return;
        this.combatSystem.fireEnergyPulse(
          this.playerController.getCameraPose(),
          this.realityManager.mode,
          {
            isPlaying: this.stateMachine.isPlaying(),
            isPointerLocked: this.input.isPointerLocked,
          },
        );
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

  /**
   * Internal harness API for applying player damage in automated tests or dev verification
   * without introducing a permanent public debug keybind.
   */
  applyPlayerDamage(amount: number, sourceId = 'environment'): void {
    this.combatSystem?.damagePlayer(amount, sourceId);
  }

  /** Full game-session reset API restoring initial player, health, combat, enemies, encounters, abilities, reality, anchors, and puzzles. */
  resetSession(): void {
    if (!this.layout || !this.playerController) return;
    this.clearStatusTimer();
    this.dom.dashFx.classList.remove('is-active');
    this.dom.damageFx.classList.remove('is-hit');
    this.dom.hudEncounter.classList.add('hidden');
    this.dom.hudTarget.classList.add('hidden');
    this.sceneManager.setDashFovActive(false);
    this.combatEffects.reset();
    this.viewmodel.reset();
    this.anchorInteraction?.clearTarget();
    this.abilityController.resetAll();
    this.encounterManager?.resetAll();
    this.enemyProjectiles.clearAll();
    this.combatSystem?.reset();
    this.anchorManager?.resetAll();
    this.puzzleManager?.resetAll();
    this.realityManager.resetToDefault();
    this.physics.setActiveReality('RENDERED');
    this.sceneManager.applyRealityMode('RENDERED', false);
    this.playerController.resetTo(this.layout.spawnPoint, this.layout.spawnYawRad);
    this.syncCameraPose();
    this.updateRealityHud('RENDERED');
    this.updateHealthHud();
    this.updateDashHud();
    this.updateWeaponHud();
  }

  /** Clean up loops, listeners, timers, GPU resources, and Rapier WASM memory. */
  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    this.clearStatusTimer();
    this.loop.stop();
    this.input.setRealityToggleHandler(undefined);
    this.input.setInteractHandler(undefined);
    this.input.setPhaseDashHandler(undefined);
    this.input.setPrimaryFireHandler(undefined);
    this.input.detach();

    for (const unsub of this.unsubscribers) {
      unsub();
    }
    this.unsubscribers.length = 0;

    this.dom.startButton.removeEventListener('click', this.handleStartClick);
    this.dom.restartButton.removeEventListener('click', this.handleRestartClick);
    this.dom.sensitivitySlider.removeEventListener('input', this.handleSensitivityInput);

    this.encounterManager?.dispose();
    this.enemyManager?.dispose();
    this.enemyProjectiles.dispose();
    this.enemyVisualFactory.dispose();
    this.combatSystem?.dispose();
    this.puzzleManager?.dispose();
    this.physics.dispose();
    this.combatEffects.dispose();
    this.viewmodel.dispose();
    this.sceneManager.dispose();
    this.renderSystem.dispose();
    this.eventBus.clear();
  }

  private registerCombatCalibrationTargets(): void {
    if (!this.combatSystem) return;
    const visualHandles = this.sceneManager.getCombatTargetVisualHandles();

    for (const def of COMBAT_CALIBRATION_TARGET_DEFS) {
      const bodyHandle = this.physics.addCombatCollider(def.position, def.size);
      const wpHandle = def.weakPoint
        ? this.physics.addCombatCollider(
            {
              x: def.position.x + def.weakPoint.localOffset.x,
              y: def.position.y + def.weakPoint.localOffset.y,
              z: def.position.z + def.weakPoint.localOffset.z,
            },
            def.weakPoint.size,
          )
        : null;

      const visual = visualHandles.get(def.id);
      const target = new TrainingTarget(def, {
        onSetCollidersEnabled: (enabled) => {
          this.physics.setColliderEnabledByHandle(bodyHandle, enabled);
          if (wpHandle !== null) {
            this.physics.setColliderEnabledByHandle(wpHandle, enabled);
          }
        },
        onSetShieldVisual: (active) => {
          visual?.setShieldActive(active);
        },
        onSetDestroyedVisual: (destroyed) => {
          visual?.setDestroyed(destroyed);
        },
        onDamageFlash: (result) => {
          if (result.outcome === 'NORMAL_HIT' || result.outcome === 'WEAK_POINT_HIT') {
            visual?.flashHit();
          }
        },
      });

      this.combatSystem.registerTarget(target, true);
      this.combatSystem.bindCollider(bodyHandle, target.id, false);
      if (wpHandle !== null) {
        this.combatSystem.bindCollider(wpHandle, target.id, true);
      }
    }
  }

  private bindEvents(): void {
    this.dom.startButton.addEventListener('click', this.handleStartClick);
    this.dom.restartButton.addEventListener('click', this.handleRestartClick);
    this.dom.sensitivitySlider.addEventListener('input', this.handleSensitivityInput);

    this.unsubscribers.push(
      this.eventBus.on('state:changed', ({ to }) => {
        this.updateUIForState(to);
      }),
      this.eventBus.on('input:pointerlock', ({ locked }) => {
        if (locked) {
          if (
            this.stateMachine.state === 'READY' ||
            this.stateMachine.state === 'PAUSED' ||
            this.stateMachine.state === 'DEFEATED'
          ) {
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
        this.showStatusBanner(reason);
        this.triggerRealityFx('is-rejected');
      }),
      this.eventBus.on('dash:started', () => {
        this.dom.dashFx.classList.add('is-active');
        this.sceneManager.setDashFovActive(true);
        this.updateDashHud();
      }),
      this.eventBus.on('dash:ended', () => {
        this.dom.dashFx.classList.remove('is-active');
        this.sceneManager.setDashFovActive(false);
        this.updateDashHud();
      }),
      this.eventBus.on('dash:ready', () => {
        this.updateDashHud();
      }),
      this.eventBus.on('combat:pulseFired', ({ origin, impactPoint }) => {
        this.viewmodel.triggerPulseRecoil();
        const pose = this.playerController?.getCameraPose();
        this.combatEffects.spawnPulseTrace(
          origin,
          pose?.yaw ?? 0,
          pose?.pitch ?? 0,
          impactPoint,
        );
        this.updateWeaponHud();
      }),
      this.eventBus.on('combat:miss', ({ impactPoint, hitGeometry }) => {
        if (hitGeometry) {
          this.combatEffects.spawnImpact(impactPoint, 'MISS');
        }
      }),
      this.eventBus.on('combat:damageApplied', (result) => {
        this.combatEffects.spawnImpact(result.impactPoint, result.outcome);
        if (result.outcome === 'WEAK_POINT_HIT') {
          this.showStatusBanner('WEAK POINT EXPOSED // CRITICAL HIT');
        } else if (!result.targetDestroyed) {
          this.showStatusBanner('TARGET HIT');
        }
      }),
      this.eventBus.on('combat:damageBlocked', (result) => {
        this.combatEffects.spawnImpact(result.impactPoint, result.outcome);
        if (result.outcome === 'SHIELD_BLOCKED') {
          this.showStatusBanner('SHIELD ACTIVE');
        } else if (result.outcome === 'REALITY_BLOCKED') {
          this.showStatusBanner('REALITY MISMATCH');
        }
      }),
      this.eventBus.on('combat:shieldDisabled', () => {
        this.showStatusBanner('SHIELD DEACTIVATED');
      }),
      this.eventBus.on('combat:targetDestroyed', ({ position }) => {
        this.combatEffects.spawnTargetFragmentation(position);
        this.showStatusBanner('TARGET NEUTRALIZED');
      }),
      this.eventBus.on('combat:calibrationProgress', ({ destroyed, total, completed }) => {
        if (completed) {
          this.dom.hudCombat.textContent = 'COMBAT SECTOR 01 // COMPLETED';
          this.dom.hudCombat.classList.add('is-completed');
        } else {
          this.dom.hudCombat.textContent = `COMBAT SECTOR 01 // ${destroyed}/${total} TARGETS`;
          this.dom.hudCombat.classList.remove('is-completed');
        }
      }),
      this.eventBus.on('combat:calibrationCompleted', () => {
        this.showStatusBanner('COMBAT CALIBRATION SECTOR 01 // COMPLETED');
      }),
      this.eventBus.on('health:changed', () => {
        this.updateHealthHud();
      }),
      this.eventBus.on('combat:playerDamaged', ({ blockedByImmunity }) => {
        if (blockedByImmunity) return;
        const fx = this.dom.damageFx;
        fx.classList.remove('is-hit');
        void fx.offsetWidth;
        fx.classList.add('is-hit');
      }),
      this.eventBus.on('combat:playerDefeated', () => {
        this.enemyProjectiles.clearAll();
        this.dom.hudTarget.classList.add('hidden');
        if (this.stateMachine.canTransition('DEFEATED')) {
          this.stateMachine.transition('DEFEATED');
        }
        this.input.exitPointerLock();
      }),
      this.eventBus.on('enemy:detected', () => {
        this.showStatusBanner('SECURITY ENTITY DETECTED');
      }),
      this.eventBus.on('enemy:shieldDisabled', () => {
        this.showStatusBanner('STRUCTURAL SHIELD DEACTIVATED');
      }),
      this.eventBus.on('enemy:realityChanged', () => {
        this.showStatusBanner('DIMENSIONAL TRANSITION');
      }),
      this.eventBus.on('encounter:started', ({ name }) => {
        this.showStatusBanner(name);
      }),
      this.eventBus.on('encounter:progressChanged', ({ name, remainingEnemies, totalEnemies }) => {
        if (remainingEnemies === 0) {
          this.dom.hudEncounter.textContent = `${name} // CLEARED`;
          this.dom.hudEncounter.classList.add('is-completed');
          this.dom.hudEncounter.classList.remove('hidden');
        } else {
          this.dom.hudEncounter.textContent = `${name} // ${remainingEnemies}/${totalEnemies} ACTIVE`;
          this.dom.hudEncounter.classList.remove('is-completed');
          this.dom.hudEncounter.classList.remove('hidden');
        }
      }),
      this.eventBus.on('encounter:completed', ({ encounterId }) => {
        const msg =
          PHASE_08_ENCOUNTERS.find((e) => e.id === encounterId)?.completionMessage ??
          'ENCOUNTER COMPLETE';
        this.showStatusBanner(msg);
      }),
      this.eventBus.on('encounter:reset', () => {
        this.dom.hudEncounter.classList.add('hidden');
        this.dom.hudEncounter.classList.remove('is-completed');
      }),
      this.eventBus.on('anchor:targeted', (target) => {
        if (!target || !this.stateMachine.isPlaying()) {
          this.dom.hudPrompt.classList.add('hidden');
          this.dom.hudPrompt.classList.remove('is-locked');
          this.dom.hudReticle.classList.remove('is-anchor-targeted');
          return;
        }
        this.dom.hudPrompt.textContent = target.prompt;
        this.dom.hudPrompt.classList.remove('hidden');
        this.dom.hudPrompt.classList.toggle('is-locked', !target.canActivate);
        this.dom.hudReticle.classList.toggle('is-anchor-targeted', target.canActivate);
      }),
      this.eventBus.on('anchor:actionCompleted', ({ actionType }) => {
        if (actionType === 'MATERIALIZE') {
          this.showStatusBanner('ANCHOR ACTIVATED // STRUCTURE MATERIALIZED');
        } else if (actionType === 'UNLOCK') {
          this.showStatusBanner('ANCHOR ACTIVATED // PATHWAY UNLOCKED');
        } else if (actionType === 'TRANSLATE') {
          this.showStatusBanner('ANCHOR ACTIVATED // STRUCTURE REPOSITIONED');
        }
      }),
      this.eventBus.on('anchor:activationRejected', ({ reason }) => {
        this.showStatusBanner(reason);
        this.triggerRealityFx('is-rejected');
      }),
      this.eventBus.on('puzzle:progressChanged', ({ state, progress }) => {
        if (state === 'COMPLETED') {
          this.dom.hudPuzzle.textContent = 'CALIBRATION SEQUENCE 01 // COMPLETED';
          this.dom.hudPuzzle.classList.add('is-completed');
        } else {
          this.dom.hudPuzzle.textContent = `CALIBRATION SEQUENCE 01 // ${progress.completedSteps}/${progress.totalSteps}`;
          this.dom.hudPuzzle.classList.remove('is-completed');
        }
      }),
      this.eventBus.on('puzzle:completed', ({ name }) => {
        this.showStatusBanner(`${name} // COMPLETED`);
      }),
      this.eventBus.on('puzzle:reset', () => {
        this.dom.hudPuzzle.textContent = 'CALIBRATION SEQUENCE 01 // 0/3';
        this.dom.hudPuzzle.classList.remove('is-completed');
      }),
    );
  }

  private handleFixedUpdate(fixedDt: number): void {
    if (!this.playerController || !this.combatSystem || !this.stateMachine.isPlaying()) return;
    const axes = this.input.getMovementAxes();
    const sprinting = this.input.isSprinting();
    this.playerController.step(fixedDt, axes, sprinting);
    this.energyPulse.update(fixedDt);
    this.anchorManager?.update(fixedDt);

    const bodyPos = this.playerController.bodyPosition;
    const camPose = this.playerController.getCameraPose();
    const realityMode = this.realityManager.mode;

    this.puzzleManager?.checkPlayerPosition(bodyPos);
    this.encounterManager?.checkPlayerPosition(bodyPos);
    this.enemyManager?.updateFixed(fixedDt, camPose.position, bodyPos, realityMode, true);
    this.enemyProjectiles.update(fixedDt, this.physics, this.combatSystem, realityMode);

    this.anchorInteraction?.update(camPose, realityMode, true);
    this.updateReticleTargetHud(fixedDt, camPose.position, camPose.yaw, camPose.pitch, realityMode);
    this.updateDashHud();
    this.updateWeaponHud();
  }

  private handleRender(frameDelta: number): void {
    const isPlaying = this.stateMachine.isPlaying();
    if (this.playerController && isPlaying) {
      const lookDelta = this.input.consumeLookDelta();
      if (lookDelta.x !== 0 || lookDelta.y !== 0) {
        this.playerController.applyLookDelta(lookDelta);
      }
      this.syncCameraPose();
      this.sceneManager.update(frameDelta);
      this.combatEffects.update(frameDelta);
      this.enemyManager?.updateVisuals(frameDelta, this.realityManager.mode);

      const vel = this.playerController.currentVelocity;
      const moving = Math.hypot(vel.x, vel.z) > 0.35;
      this.viewmodel.update(frameDelta, {
        isMoving: moving,
        isSprinting: this.playerController.isSprinting,
        isDashing: this.playerController.isDashing,
        realityMode: this.realityManager.mode,
        visible: true,
      });
    } else {
      this.enemyManager?.updateVisuals(0, this.realityManager.mode);
      this.viewmodel.update(0, {
        isMoving: false,
        isSprinting: false,
        isDashing: false,
        realityMode: this.realityManager.mode,
        visible: isPlaying,
      });
    }

    this.renderSystem.render(
      this.sceneManager.scene,
      this.sceneManager.camera,
      isPlaying ? this.viewmodel.scene : undefined,
      isPlaying ? this.viewmodel.camera : undefined,
    );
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

  private updateHealthHud(): void {
    const hp = this.combatSystem?.playerHealth;
    if (!hp) return;
    const current = Math.ceil(hp.currentHealth);
    const pct = Math.max(0, Math.min(100, hp.normalizedHealth * 100));
    const isLow = current <= 30;

    this.dom.hudHealthValue.textContent = `${current} / ${hp.maxHealth} HP`;
    this.dom.hudHealthBar.style.width = `${pct.toFixed(1)}%`;
    this.dom.hudHealthBar.classList.toggle('is-low', isLow);
    this.dom.hudHealthBar.parentElement?.parentElement?.classList.toggle('is-low', isLow);
  }

  private updateDashHud(): void {
    const snap = this.phaseDash.getSnapshot();
    const stateEl = this.dom.hudDashState;
    const barEl = this.dom.hudDashBar;

    stateEl.classList.remove('is-ready', 'is-active', 'is-cooldown');
    barEl.classList.remove('is-cooldown');

    if (snap.state === 'READY') {
      stateEl.textContent = 'READY';
      stateEl.classList.add('is-ready');
      barEl.style.width = '100%';
    } else if (snap.state === 'ACTIVE') {
      stateEl.textContent = 'ACTIVE';
      stateEl.classList.add('is-active');
      barEl.style.width = '100%';
    } else {
      stateEl.textContent = `COOLDOWN ${snap.remainingCooldown.toFixed(1)}s`;
      stateEl.classList.add('is-cooldown');
      barEl.classList.add('is-cooldown');
      barEl.style.width = `${(snap.cooldownProgress * 100).toFixed(1)}%`;
    }
  }

  private updateWeaponHud(): void {
    const snap = this.energyPulse.getSnapshot();
    const stateEl = this.dom.hudWeaponState;
    const barEl = this.dom.hudWeaponBar;

    stateEl.classList.remove('is-ready', 'is-cooldown');
    barEl.classList.remove('is-cooldown');

    if (snap.state === 'READY') {
      stateEl.textContent = 'ENERGY PULSE READY';
      stateEl.classList.add('is-ready');
      barEl.style.width = '100%';
    } else {
      stateEl.textContent = 'RECHARGING';
      stateEl.classList.add('is-cooldown');
      barEl.classList.add('is-cooldown');
      barEl.style.width = `${(snap.cooldownProgress * 100).toFixed(1)}%`;
    }
  }

  private updateReticleTargetHud(
    fixedDt: number,
    origin: { x: number; y: number; z: number },
    yaw: number,
    pitch: number,
    realityMode: RealityMode,
  ): void {
    if (!this.combatSystem || !this.physics.isInitialized) return;
    this.reticleScanAccum += fixedDt;
    if (this.reticleScanAccum < 0.06) return;
    this.reticleScanAccum = 0;

    const dir = computeViewForward(yaw, pitch);
    const hit = this.physics.castCombatRay(origin, dir, 40, realityMode);
    const binding = hit ? this.combatSystem.registry.getBindingByColliderHandle(hit.colliderHandle) : undefined;
    const target = binding ? this.combatSystem.registry.getById(binding.targetId) : undefined;

    if (!target || target.health.isDefeated) {
      this.dom.hudTarget.classList.add('hidden');
      return;
    }

    const hp = Math.ceil(target.health.currentHealth);
    const maxHp = target.health.maxHealth;
    const pct = Math.max(0, Math.min(100, target.health.normalizedHealth * 100));
    const shielded = target.shield?.isActive ?? false;

    this.dom.hudTargetName.textContent = target.displayName;
    this.dom.hudTargetHealth.textContent = `${hp} / ${maxHp} HP`;
    this.dom.hudTargetBar.style.width = `${pct.toFixed(1)}%`;
    this.dom.hudTargetBar.classList.toggle('is-shielded', shielded);

    let tag = '';
    let isDiagTag = false;
    if (shielded) {
      tag = 'STRUCTURAL SHIELD ACTIVE';
    } else if (
      (target.vulnerabilityPolicy === 'DIAGNOSTIC_ONLY' && realityMode === 'RENDERED') ||
      (target.vulnerabilityPolicy === 'RENDERED_ONLY' && realityMode === 'DIAGNOSTIC')
    ) {
      tag = 'REALITY MISMATCH';
    } else if (
      (target instanceof EnemyEntity && target.classId === 'GLITCH_STALKER') ||
      (target.weakPointConfig?.eligibleInDiagnostic && realityMode === 'DIAGNOSTIC')
    ) {
      tag = realityMode === 'DIAGNOSTIC' ? 'DIAGNOSTIC VULNERABILITY' : '';
      isDiagTag = true;
    }

    if (tag) {
      this.dom.hudTargetTag.textContent = tag;
      this.dom.hudTargetTag.classList.toggle('is-diagnostic', isDiagTag);
      this.dom.hudTargetTag.classList.remove('hidden');
    } else {
      this.dom.hudTargetTag.classList.add('hidden');
    }

    this.dom.hudTarget.classList.remove('hidden');
  }

  private triggerRealityFx(cssClass: 'is-sweeping' | 'is-rejected'): void {
    const fx = this.dom.realityFx;
    fx.classList.remove('is-sweeping', 'is-rejected');
    void fx.offsetWidth;
    fx.classList.add(cssClass);
  }

  private showStatusBanner(message: string): void {
    this.clearStatusTimer();
    this.dom.hudWarning.textContent = message;
    this.dom.hudWarning.classList.remove('hidden');
    this.statusTimerId = window.setTimeout(() => {
      this.dom.hudWarning.classList.add('hidden');
      this.statusTimerId = null;
    }, 2200);
  }

  private clearStatusTimer(): void {
    if (this.statusTimerId !== null) {
      window.clearTimeout(this.statusTimerId);
      this.statusTimerId = null;
    }
  }

  private updateUIForState(state: GameState): void {
    switch (state) {
      case 'READY':
        this.dom.hud.classList.add('hidden');
        this.dom.defeatOverlay.classList.add('hidden');
        this.dom.overlay.classList.remove('hidden');
        this.dom.overlayTitle.textContent = 'AXON: THE LAST ITERATION';
        this.dom.overlaySubtitle.textContent = 'Every escape has happened before.';
        this.dom.startButton.textContent = 'ENTER SIMULATION';
        break;
      case 'PLAYING':
        this.dom.overlay.classList.add('hidden');
        this.dom.defeatOverlay.classList.add('hidden');
        this.dom.hud.classList.remove('hidden');
        this.dom.hudStatus.textContent = this.playerController?.isGrounded ? 'GROUNDED' : 'AIRBORNE';
        this.updateHealthHud();
        this.updateDashHud();
        this.updateWeaponHud();
        break;
      case 'PAUSED':
        this.clearStatusTimer();
        this.dom.dashFx.classList.remove('is-active');
        this.sceneManager.setDashFovActive(false);
        this.anchorInteraction?.clearTarget();
        this.dom.hudTarget.classList.add('hidden');
        this.dom.hudPrompt.classList.add('hidden');
        this.dom.hudWarning.classList.add('hidden');
        this.dom.hud.classList.add('hidden');
        this.dom.defeatOverlay.classList.add('hidden');
        this.dom.overlay.classList.remove('hidden');
        this.dom.overlayTitle.textContent = 'SIMULATION PAUSED';
        this.dom.overlaySubtitle.textContent = 'Pointer lock released. Resume when ready.';
        this.dom.startButton.textContent = 'RESUME SIMULATION';
        break;
      case 'DEFEATED':
        this.clearStatusTimer();
        this.dom.dashFx.classList.remove('is-active');
        this.sceneManager.setDashFovActive(false);
        this.anchorInteraction?.clearTarget();
        this.input.clearState();
        this.dom.hudTarget.classList.add('hidden');
        this.dom.hudPrompt.classList.add('hidden');
        this.dom.hudWarning.classList.add('hidden');
        this.dom.hud.classList.add('hidden');
        this.dom.overlay.classList.add('hidden');
        this.dom.defeatOverlay.classList.remove('hidden');
        break;
      case 'BOOT':
      case 'ERROR':
        this.dom.hud.classList.add('hidden');
        this.dom.defeatOverlay.classList.add('hidden');
        this.dom.overlay.classList.remove('hidden');
        break;
    }
  }

  private readonly handleStartClick = (): void => {
    if (this.stateMachine.state !== 'READY' && this.stateMachine.state !== 'PAUSED') return;
    this.dom.startButton.blur();
    this.input.requestPointerLock();
  };

  private readonly handleRestartClick = (): void => {
    if (this.stateMachine.state !== 'DEFEATED') return;
    this.dom.restartButton.blur();
    this.resetSession();
    this.input.requestPointerLock();
  };

  private readonly handleSensitivityInput = (): void => {
    const val = Number(this.dom.sensitivitySlider.value);
    if (!Number.isFinite(val)) return;
    this.input.setMouseSensitivity(val);
    this.dom.sensitivityValue.textContent = `${val.toFixed(2)}x`;
  };
}
