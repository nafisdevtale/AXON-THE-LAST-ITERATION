import RAPIER from '@dimforge/rapier3d-compat';
import type { GreyboxLabLayout, LabBoxDefinition, Vec3Tuple } from '../world/GreyboxLabLayout';

export interface PhysicsPlayerConfig {
  readonly capsuleRadius: number;
  readonly capsuleHalfHeight: number;
  readonly eyeOffsetFromCenter: number;
  readonly characterOffset: number;
  readonly autostepMaxHeight: number;
  readonly autostepMinWidth: number;
  readonly snapToGroundDistance: number;
  readonly maxSlopeClimbAngleDeg: number;
  readonly minSlopeSlideAngleDeg: number;
}

export const DEFAULT_PHYSICS_PLAYER_CONFIG: PhysicsPlayerConfig = {
  capsuleRadius: 0.35,
  capsuleHalfHeight: 0.55, // Total height = 2 * 0.55 + 2 * 0.35 = 1.80 m
  eyeOffsetFromCenter: 0.7, // Center at 0.90 m + 0.70 m = 1.60 m standing eye height
  characterOffset: 0.02,
  autostepMaxHeight: 0.35,
  autostepMinWidth: 0.25,
  snapToGroundDistance: 0.25,
  maxSlopeClimbAngleDeg: 45,
  minSlopeSlideAngleDeg: 50,
};

export interface CharacterMoveResult {
  readonly position: Vec3Tuple;
  readonly correctedDelta: Vec3Tuple;
  readonly grounded: boolean;
}

export interface CharacterPhysicsDriver {
  movePlayer(desiredTranslation: Vec3Tuple): CharacterMoveResult;
  getPlayerPosition(): Vec3Tuple;
  setPlayerPosition(position: Vec3Tuple): void;
  readonly config: PhysicsPlayerConfig;
}

/**
 * Isolated Rapier 3D physics subsystem owning world initialization,
 * static environment colliders, and the player's KinematicCharacterController.
 * Intentionally decoupled from Three.js rendering.
 */
export class PhysicsWorld implements CharacterPhysicsDriver {
  readonly config: PhysicsPlayerConfig;

  private world: RAPIER.World | null = null;
  private characterController: RAPIER.KinematicCharacterController | null = null;
  private playerBody: RAPIER.RigidBody | null = null;
  private playerCollider: RAPIER.Collider | null = null;
  private initialized = false;
  private disposed = false;

  constructor(config: Partial<PhysicsPlayerConfig> = {}) {
    this.config = { ...DEFAULT_PHYSICS_PLAYER_CONFIG, ...config };
  }

  get isInitialized(): boolean {
    return this.initialized && !this.disposed;
  }

  /** Asynchronously initialize Rapier WASM and instantiate the physics world + player body. */
  async init(spawnPosition: Vec3Tuple = { x: 0, y: 0.9, z: 0 }): Promise<void> {
    if (this.initialized) return;
    if (this.disposed) {
      throw new Error('Cannot initialize a disposed PhysicsWorld');
    }

    await RAPIER.init();

    const world = new RAPIER.World({ x: 0, y: -20, z: 0 });
    const controller = world.createCharacterController(this.config.characterOffset);

    controller.enableAutostep(
      this.config.autostepMaxHeight,
      this.config.autostepMinWidth,
      false,
    );
    controller.enableSnapToGround(this.config.snapToGroundDistance);
    controller.setMaxSlopeClimbAngle((this.config.maxSlopeClimbAngleDeg * Math.PI) / 180);
    controller.setMinSlopeSlideAngle((this.config.minSlopeSlideAngleDeg * Math.PI) / 180);
    controller.setApplyImpulsesToDynamicBodies(false);

    const bodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(
      spawnPosition.x,
      spawnPosition.y,
      spawnPosition.z,
    );
    const playerBody = world.createRigidBody(bodyDesc);

    const colliderDesc = RAPIER.ColliderDesc.capsule(
      this.config.capsuleHalfHeight,
      this.config.capsuleRadius,
    );
    const playerCollider = world.createCollider(colliderDesc, playerBody);

    this.world = world;
    this.characterController = controller;
    this.playerBody = playerBody;
    this.playerCollider = playerCollider;
    this.initialized = true;
  }

  /** Build static colliders for every box/ramp in a greybox layout. */
  addStaticLayout(layout: GreyboxLabLayout): void {
    for (const box of layout.boxes) {
      this.addStaticBox(box);
    }
  }

  /** Add a single static cuboid collider (supports arbitrary orientation for ramps). */
  addStaticBox(box: LabBoxDefinition): RAPIER.Collider {
    const world = this.requireWorld();
    const colliderDesc = RAPIER.ColliderDesc.cuboid(
      box.size.x * 0.5,
      box.size.y * 0.5,
      box.size.z * 0.5,
    ).setTranslation(box.center.x, box.center.y, box.center.z);

    if (box.rotation) {
      colliderDesc.setRotation(box.rotation);
    }

    return world.createCollider(colliderDesc);
  }

  /**
   * Compute collision-resolved player movement using Rapier's KinematicCharacterController
   * and advance the physics world for the current fixed step.
   */
  movePlayer(desiredTranslation: Vec3Tuple): CharacterMoveResult {
    const world = this.requireWorld();
    const controller = this.requireController();
    const playerBody = this.requirePlayerBody();
    const playerCollider = this.requirePlayerCollider();

    controller.computeColliderMovement(playerCollider, desiredTranslation);
    const corrected = controller.computedMovement();
    const grounded = controller.computedGrounded();

    const current = playerBody.translation();
    const nextPos: Vec3Tuple = {
      x: current.x + corrected.x,
      y: current.y + corrected.y,
      z: current.z + corrected.z,
    };

    playerBody.setNextKinematicTranslation(nextPos);
    world.step();

    const committed = playerBody.translation();
    return {
      position: { x: committed.x, y: committed.y, z: committed.z },
      correctedDelta: { x: corrected.x, y: corrected.y, z: corrected.z },
      grounded,
    };
  }

  getPlayerPosition(): Vec3Tuple {
    const body = this.requirePlayerBody();
    const pos = body.translation();
    return { x: pos.x, y: pos.y, z: pos.z };
  }

  setPlayerPosition(position: Vec3Tuple): void {
    const world = this.requireWorld();
    const body = this.requirePlayerBody();
    body.setTranslation(position, true);
    body.setNextKinematicTranslation(position);
    world.step();
  }

  /** Release Rapier WASM resources cleanly. */
  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    if (this.world && this.characterController) {
      this.world.removeCharacterController(this.characterController);
    }
    this.characterController = null;
    this.playerCollider = null;
    this.playerBody = null;

    if (this.world) {
      this.world.free();
      this.world = null;
    }
    this.initialized = false;
  }

  private requireWorld(): RAPIER.World {
    if (!this.world || !this.initialized || this.disposed) {
      throw new Error('PhysicsWorld has not been initialized or was disposed');
    }
    return this.world;
  }

  private requireController(): RAPIER.KinematicCharacterController {
    if (!this.characterController) {
      throw new Error('Character controller unavailable');
    }
    return this.characterController;
  }

  private requirePlayerBody(): RAPIER.RigidBody {
    if (!this.playerBody) {
      throw new Error('Player rigid body unavailable');
    }
    return this.playerBody;
  }

  private requirePlayerCollider(): RAPIER.Collider {
    if (!this.playerCollider) {
      throw new Error('Player collider unavailable');
    }
    return this.playerCollider;
  }
}
