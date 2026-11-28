import RAPIER from '@dimforge/rapier3d-compat';
import type { RealityCollisionMode, RealityMode } from '../reality/RealityTypes';
import type { GreyboxLabLayout, LabBoxDefinition, Vec3Tuple } from '../world/GreyboxLabLayout';

const GROUP_PLAYER = 0x0001;
const GROUP_ALWAYS = 0x0002;
const GROUP_RENDERED_ONLY = 0x0004;
const GROUP_DIAGNOSTIC_ONLY = 0x0008;
const GROUP_INACTIVE_ANCHOR = 0x0010;

const IDENTITY_ROTATION = { x: 0, y: 0, z: 0, w: 1 };

function packCollisionGroups(membership: number, filter: number): number {
  return ((membership & 0xffff) << 16) | (filter & 0xffff);
}

function getRealityFilterMask(mode: RealityMode): number {
  return mode === 'RENDERED'
    ? GROUP_ALWAYS | GROUP_RENDERED_ONLY
    : GROUP_ALWAYS | GROUP_DIAGNOSTIC_ONLY;
}

function getColliderMembership(mode: RealityCollisionMode, activated: boolean): number {
  switch (mode) {
    case 'ALWAYS':
      return GROUP_ALWAYS;
    case 'RENDERED_ONLY':
      return GROUP_RENDERED_ONLY;
    case 'DIAGNOSTIC_ONLY':
      return GROUP_DIAGNOSTIC_ONLY;
    case 'ANCHOR_ACTIVATED':
      return activated ? GROUP_ALWAYS : GROUP_INACTIVE_ANCHOR;
  }
}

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

interface TrackedRealityCollider {
  readonly collider: RAPIER.Collider;
  readonly mode: RealityCollisionMode;
  activated: boolean;
}

/**
 * Isolated Rapier 3D physics subsystem owning world initialization,
 * static environment colliders, reality-masked collision queries, and the player's
 * KinematicCharacterController. Intentionally decoupled from Three.js rendering.
 */
export class PhysicsWorld implements CharacterPhysicsDriver {
  readonly config: PhysicsPlayerConfig;

  private world: RAPIER.World | null = null;
  private characterController: RAPIER.KinematicCharacterController | null = null;
  private playerBody: RAPIER.RigidBody | null = null;
  private playerCollider: RAPIER.Collider | null = null;
  private playerQueryShape: RAPIER.Capsule | null = null;
  private readonly realityColliders = new Map<string, TrackedRealityCollider>();

  private activeReality: RealityMode = 'RENDERED';
  private initialized = false;
  private disposed = false;

  constructor(config: Partial<PhysicsPlayerConfig> = {}) {
    this.config = { ...DEFAULT_PHYSICS_PLAYER_CONFIG, ...config };
  }

  get isInitialized(): boolean {
    return this.initialized && !this.disposed;
  }

  get currentReality(): RealityMode {
    return this.activeReality;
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

    const initialGroups = packCollisionGroups(
      GROUP_PLAYER,
      getRealityFilterMask(this.activeReality),
    );
    const colliderDesc = RAPIER.ColliderDesc.capsule(
      this.config.capsuleHalfHeight,
      this.config.capsuleRadius,
    ).setCollisionGroups(initialGroups);
    const playerCollider = world.createCollider(colliderDesc, playerBody);

    this.world = world;
    this.characterController = controller;
    this.playerBody = playerBody;
    this.playerCollider = playerCollider;
    this.playerQueryShape = new RAPIER.Capsule(
      this.config.capsuleHalfHeight,
      this.config.capsuleRadius,
    );
    this.initialized = true;
  }

  /** Build static colliders for structural geometry and reality-aware demo elements. */
  addStaticLayout(layout: GreyboxLabLayout): void {
    for (const box of layout.boxes) {
      this.addStaticBox(box, 'ALWAYS', true);
    }
    for (const realityBox of layout.realityBoxes) {
      this.addStaticBox(
        realityBox,
        realityBox.collisionMode,
        realityBox.activated ?? false,
      );
    }
    // Commit new static colliders into Rapier's BVH immediately for intersection queries.
    this.requireWorld().step();
  }

  /** Add a single static cuboid collider with optional reality-dependent collision masking. */
  addStaticBox(
    box: LabBoxDefinition,
    collisionMode: RealityCollisionMode = 'ALWAYS',
    activated = true,
  ): RAPIER.Collider {
    const world = this.requireWorld();
    const membership = getColliderMembership(collisionMode, activated);
    const colliderDesc = RAPIER.ColliderDesc.cuboid(
      box.size.x * 0.5,
      box.size.y * 0.5,
      box.size.z * 0.5,
    )
      .setTranslation(box.center.x, box.center.y, box.center.z)
      .setCollisionGroups(packCollisionGroups(membership, GROUP_PLAYER));

    if (box.rotation) {
      colliderDesc.setRotation(box.rotation);
    }

    const collider = world.createCollider(colliderDesc);
    this.realityColliders.set(box.id, {
      collider,
      mode: collisionMode,
      activated,
    });
    return collider;
  }

  /**
   * Check via Rapier's native intersection query whether switching to `targetMode`
   * would embed the player character inside newly enabled solid geometry.
   */
  wouldEmbedInReality(targetMode: RealityMode): boolean {
    const world = this.requireWorld();
    const playerBody = this.requirePlayerBody();
    const playerCollider = this.requirePlayerCollider();
    const shape = this.playerQueryShape;
    if (!shape) {
      throw new Error('Player query shape unavailable');
    }

    const pos = playerBody.translation();
    // Query only the newly enabled reality-specific colliders (ALWAYS colliders are solid in both modes).
    const realitySpecificMask =
      targetMode === 'RENDERED' ? GROUP_RENDERED_ONLY : GROUP_DIAGNOSTIC_ONLY;
    const targetGroups = packCollisionGroups(GROUP_PLAYER, realitySpecificMask);
    const hit = world.intersectionWithShape(
      { x: pos.x, y: pos.y, z: pos.z },
      IDENTITY_ROTATION,
      shape,
      undefined,
      targetGroups,
      playerCollider,
    );

    return hit !== null;
  }

  /** Update active reality collision filter mask on the player collider. */
  setActiveReality(mode: RealityMode): void {
    this.activeReality = mode;
    const playerCollider = this.requirePlayerCollider();
    playerCollider.setCollisionGroups(
      packCollisionGroups(GROUP_PLAYER, getRealityFilterMask(mode)),
    );
  }

  /**
   * Future Geometry Anchor hook: toggle solidification of an `ANCHOR_ACTIVATED` collider.
   * Hidden platforms remain non-solid until `activated` is set to `true`.
   */
  setAnchorColliderActivated(colliderId: string, activated: boolean): void {
    const tracked = this.realityColliders.get(colliderId);
    if (!tracked || tracked.mode !== 'ANCHOR_ACTIVATED') return;
    tracked.activated = activated;
    const membership = getColliderMembership(tracked.mode, activated);
    tracked.collider.setCollisionGroups(packCollisionGroups(membership, GROUP_PLAYER));
  }

  /**
   * Compute collision-resolved player movement using Rapier's KinematicCharacterController
   * filtered by the active reality collision mask, then advance the physics world.
   */
  movePlayer(desiredTranslation: Vec3Tuple): CharacterMoveResult {
    const world = this.requireWorld();
    const controller = this.requireController();
    const playerBody = this.requirePlayerBody();
    const playerCollider = this.requirePlayerCollider();

    const activeGroups = packCollisionGroups(
      GROUP_PLAYER,
      getRealityFilterMask(this.activeReality),
    );
    controller.computeColliderMovement(
      playerCollider,
      desiredTranslation,
      undefined,
      activeGroups,
    );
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

    this.realityColliders.clear();
    this.playerQueryShape = null;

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
