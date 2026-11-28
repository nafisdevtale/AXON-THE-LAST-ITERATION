import type { EngineEventMap, TypedEventBus } from '../core/TypedEventBus';
import type { CharacterPhysicsDriver } from '../physics/PhysicsWorld';
import type { Vec3Tuple } from '../world/GreyboxLabLayout';
import type { LookDelta, MovementAxes } from './InputManager';

export interface PlayerMovementConfig {
  readonly maxSpeed: number;
  readonly acceleration: number;
  readonly damping: number;
  readonly gravity: number;
  readonly groundedDownBias: number;
  readonly maxFallSpeed: number;
  readonly maxPitchRad: number;
}

export const DEFAULT_PLAYER_MOVEMENT_CONFIG: PlayerMovementConfig = {
  maxSpeed: 7.0,
  acceleration: 48.0,
  damping: 12.0,
  gravity: -20.0,
  // Rely on Rapier's enableSnapToGround() when grounded; downward bias causes TOI=0 floor stutters.
  groundedDownBias: 0,
  maxFallSpeed: -30.0,
  maxPitchRad: (85 * Math.PI) / 180,
};

export interface PlayerCameraPose {
  readonly position: Vec3Tuple;
  readonly yaw: number;
  readonly pitch: number;
}

/**
 * Pure TypeScript first-person controller for NK-07.
 * Computes accelerated/damped horizontal movement, gravity, and clamped mouse look,
 * delegating collision resolution to Rapier's KinematicCharacterController.
 */
export class PlayerController {
  readonly config: PlayerMovementConfig;

  private readonly physics: CharacterPhysicsDriver;
  private readonly eventBus: TypedEventBus<EngineEventMap> | undefined;

  private yaw = 0;
  private pitch = 0;
  private velocity: Vec3Tuple = { x: 0, y: 0, z: 0 };
  private grounded = false;
  private currentPosition: Vec3Tuple;

  constructor(
    physics: CharacterPhysicsDriver,
    initialYawRad = 0,
    config: Partial<PlayerMovementConfig> = {},
    eventBus?: TypedEventBus<EngineEventMap>,
  ) {
    this.physics = physics;
    this.yaw = initialYawRad;
    this.config = { ...DEFAULT_PLAYER_MOVEMENT_CONFIG, ...config };
    this.eventBus = eventBus;
    this.currentPosition = physics.getPlayerPosition();
  }

  get isGrounded(): boolean {
    return this.grounded;
  }

  get currentVelocity(): Vec3Tuple {
    return { ...this.velocity };
  }

  get bodyPosition(): Vec3Tuple {
    return { ...this.currentPosition };
  }

  /** Apply pointer-lock mouse deltas to yaw/pitch with vertical pitch clamping. */
  applyLookDelta(delta: LookDelta): void {
    this.yaw -= delta.x;
    const nextPitch = this.pitch - delta.y;
    this.pitch = Math.max(-this.config.maxPitchRad, Math.min(this.config.maxPitchRad, nextPitch));
  }

  /** Return world-space eye pose matching Three.js YXZ camera rotation convention. */
  getCameraPose(): PlayerCameraPose {
    return {
      position: {
        x: this.currentPosition.x,
        y: this.currentPosition.y + this.physics.config.eyeOffsetFromCenter,
        z: this.currentPosition.z,
      },
      yaw: this.yaw,
      pitch: this.pitch,
    };
  }

  /** Advance grounded movement, gravity, and Rapier collision by one fixed timestep. */
  step(fixedDt: number, axes: MovementAxes): void {
    const wishDir = this.computeHorizontalWishDirection(axes);
    let vx = this.velocity.x;
    let vz = this.velocity.z;

    if (wishDir.x !== 0 || wishDir.z !== 0) {
      const targetVx = wishDir.x * this.config.maxSpeed;
      const targetVz = wishDir.z * this.config.maxSpeed;
      const maxDelta = this.config.acceleration * fixedDt;

      vx = moveToward(vx, targetVx, maxDelta);
      vz = moveToward(vz, targetVz, maxDelta);
    } else {
      const decay = Math.exp(-this.config.damping * fixedDt);
      vx *= decay;
      vz *= decay;

      if (Math.hypot(vx, vz) < 0.01) {
        vx = 0;
        vz = 0;
      }
    }

    let vy = this.grounded
      ? this.config.groundedDownBias
      : Math.max(this.config.maxFallSpeed, this.velocity.y + this.config.gravity * fixedDt);

    const desiredTranslation: Vec3Tuple = {
      x: vx * fixedDt,
      y: vy * fixedDt,
      z: vz * fixedDt,
    };

    const result = this.physics.movePlayer(desiredTranslation);
    this.currentPosition = result.position;

    // Synchronize horizontal velocity with collision-resolved displacement to avoid wall speed buildup.
    const actualVx = fixedDt > 0 ? result.correctedDelta.x / fixedDt : 0;
    const actualVz = fixedDt > 0 ? result.correctedDelta.z / fixedDt : 0;

    if (Math.abs(actualVx) < Math.abs(vx) * 0.5) {
      vx = actualVx;
    }
    if (Math.abs(actualVz) < Math.abs(vz) * 0.5) {
      vz = actualVz;
    }

    if (result.grounded) {
      vy = 0;
    }

    if (result.grounded !== this.grounded) {
      this.grounded = result.grounded;
      this.eventBus?.emit('player:grounded', { grounded: result.grounded });
    }

    this.velocity = { x: vx, y: vy, z: vz };
  }

  /** Reset velocity and move player cleanly to a spawn/checkpoint position. */
  resetTo(position: Vec3Tuple, yawRad = 0): void {
    this.velocity = { x: 0, y: 0, z: 0 };
    this.yaw = yawRad;
    this.pitch = 0;
    this.grounded = false;
    this.physics.setPlayerPosition(position);
    this.currentPosition = this.physics.getPlayerPosition();
  }

  private computeHorizontalWishDirection(axes: MovementAxes): { x: number; z: number } {
    const forwardInput = axes.forward;
    const rightInput = axes.right;
    if (forwardInput === 0 && rightInput === 0) {
      return { x: 0, z: 0 };
    }

    const sinYaw = Math.sin(this.yaw);
    const cosYaw = Math.cos(this.yaw);

    // Three.js YXZ forward is (-sin(yaw), 0, -cos(yaw)); right is (cos(yaw), 0, -sin(yaw)).
    const rawX = -sinYaw * forwardInput + cosYaw * rightInput;
    const rawZ = -cosYaw * forwardInput - sinYaw * rightInput;

    const length = Math.hypot(rawX, rawZ);
    if (length < 1e-6) {
      return { x: 0, z: 0 };
    }
    return { x: rawX / length, z: rawZ / length };
  }
}

function moveToward(current: number, target: number, maxDelta: number): number {
  const diff = target - current;
  if (Math.abs(diff) <= maxDelta) {
    return target;
  }
  return current + Math.sign(diff) * maxDelta;
}
