import * as THREE from 'three';
import type { GreyboxLabLayout } from '../world/GreyboxLabLayout';
import {
  buildAetherionFacility,
  type BuiltFacility,
  type FacilityBuildStats,
} from './environment/AetherionFacilityBuilder';

/**
 * Owns the Three.js Scene, PerspectiveCamera, calibrated sci-fi lighting rig,
 * atmospheric fog, modular AETHERION facility, and deterministic GPU disposal.
 */
export class SceneManager {
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;

  private facility: BuiltFacility | null = null;
  private readonly lightTargets: THREE.Object3D[] = [];
  private disposed = false;

  constructor(aspect = 16 / 9) {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x080f18);
    this.scene.fog = new THREE.FogExp2(0x080f18, 0.024);

    this.camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 160);
    this.camera.rotation.order = 'YXZ';

    this.setupLighting();
  }

  get facilityStats(): FacilityBuildStats | null {
    return this.facility?.stats ?? null;
  }

  setAspect(width: number, height: number): void {
    this.camera.aspect = width / Math.max(1, height);
    this.camera.updateProjectionMatrix();
  }

  /** Build the detailed AETHERION research facility aligned to the layout colliders. */
  buildGreyboxLab(layout: GreyboxLabLayout): void {
    if (this.disposed) return;
    if (this.facility) {
      this.scene.remove(this.facility.root);
      this.facility.dispose();
      this.facility = null;
    }

    const built = buildAetherionFacility(layout);
    this.facility = built;
    this.scene.add(built.root);
  }

  /** Advance subtle animated facility details (fans, telemetry pulses). */
  update(deltaSeconds: number): void {
    if (this.disposed || !this.facility) return;
    this.facility.update(deltaSeconds);
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    if (this.facility) {
      this.scene.remove(this.facility.root);
      this.facility.dispose();
      this.facility = null;
    }

    for (const target of this.lightTargets) {
      this.scene.remove(target);
    }
    this.lightTargets.length = 0;

    this.scene.clear();
  }

  private setupLighting(): void {
    // Cool ambient sky / deep industrial floor bounce
    const hemi = new THREE.HemisphereLight(0x88b5da, 0x101822, 0.58);
    this.scene.add(hemi);

    // Primary overhead directional key light with crisp PCFSoft shadows
    const dir = new THREE.DirectionalLight(0xe4f3ff, 1.15);
    dir.position.set(12, 22, 14);
    dir.castShadow = true;
    dir.shadow.mapSize.set(2048, 2048);
    dir.shadow.camera.near = 2;
    dir.shadow.camera.far = 70;
    dir.shadow.camera.left = -22;
    dir.shadow.camera.right = 22;
    dir.shadow.camera.top = 22;
    dir.shadow.camera.bottom = -22;
    dir.shadow.bias = -0.0004;
    dir.shadow.normalBias = 0.02;
    this.scene.add(dir);

    // SpotLight 1: Central Telemetry Console & Spawn Atrium highlight
    this.addSpotLight(
      0x88e2ff,
      28,
      26,
      Math.PI / 4,
      0.65,
      1.5,
      new THREE.Vector3(2.5, 5.7, 1.5),
      new THREE.Vector3(2.5, 0.8, -2.5),
    );

    // SpotLight 2: Ramp & Elevated Kinematic Platform Bay
    this.addSpotLight(
      0x6cd6ff,
      24,
      24,
      Math.PI / 4,
      0.6,
      1.5,
      new THREE.Vector3(-8.0, 5.6, -7.0),
      new THREE.Vector3(-8.0, 1.2, -10.5),
    );

    // Strategic PointLight 1: East Corridor cool cyan illumination
    const corridorLight = new THREE.PointLight(0x45c8ff, 8.5, 18, 1.5);
    corridorLight.position.set(8.1, 4.1, -4.0);
    this.scene.add(corridorLight);

    // Strategic PointLight 2: Doorway Bulkhead warm amber indicator wash
    const doorwayAmber = new THREE.PointLight(0xffa630, 5.5, 11, 1.7);
    doorwayAmber.position.set(8.0, 2.8, 4.0);
    this.scene.add(doorwayAmber);
  }

  private addSpotLight(
    color: number,
    intensity: number,
    distance: number,
    angle: number,
    penumbra: number,
    decay: number,
    position: THREE.Vector3,
    targetPosition: THREE.Vector3,
  ): void {
    const spot = new THREE.SpotLight(color, intensity, distance, angle, penumbra, decay);
    spot.position.copy(position);
    spot.target.position.copy(targetPosition);
    this.lightTargets.push(spot.target);
    this.scene.add(spot);
    this.scene.add(spot.target);
  }
}
