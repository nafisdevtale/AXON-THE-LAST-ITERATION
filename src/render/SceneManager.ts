import * as THREE from 'three';
import type { AnchorVisualDriver } from '../anchors/AnchorActionExecutor';
import type { RealityMode } from '../reality/RealityTypes';
import type { GraphicsSettingsSnapshot } from '../ui/UITypes';
import type { GreyboxLabLayout, Vec3Tuple } from '../world/GreyboxLabLayout';
import type { WorldLayoutBundle } from '../world/WorldLayout';
import type { WorldRegionId } from '../world/WorldTypes';
import {
  buildAetherionFacility,
  type BuiltFacility,
  type FacilityBuildStats,
} from './environment/AetherionFacilityBuilder';
import type { TrainingTargetVisualHandle } from './environment/CombatTargetsVisualBuilder';
import {
  SECTOR_POOLED_LIGHTS,
  getSectorLightingProfile,
} from './environment/EnvironmentLightingRegistry';

const BASE_FOV = 75;
const TRANSITION_FOV_PULSE_DURATION = 0.18;
const DASH_FOV_EXPANSION = 7.0;

/**
 * Owns the Three.js Scene, PerspectiveCamera, calibrated sci-fi lighting rig,
 * atmospheric fog, Dual-Reality material/lighting switching, and GPU disposal.
 */
export class SceneManager {
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;

  private facility: BuiltFacility | null = null;
  private readonly lightTargets: THREE.Object3D[] = [];
  private hemiLight!: THREE.HemisphereLight;
  private dirLight!: THREE.DirectionalLight;
  private spotMain!: THREE.SpotLight;
  private spotRamp!: THREE.SpotLight;
  private readonly regionalPointLights: THREE.PointLight[] = [];

  private activeRegionId: WorldRegionId = 'research-sector';
  private activeRealityMode: RealityMode = 'RENDERED';
  private readonly renderedBg = new THREE.Color(0x222e3a);
  private readonly targetBgColor = new THREE.Color(0x222e3a);
  private readonly targetHemiSky = new THREE.Color(0xf0f5fa);
  private readonly targetHemiGround = new THREE.Color(0x627280);
  private readonly targetDirColor = new THREE.Color(0xf7f9fc);
  private targetFogDensity = 0.008;
  private targetSpotMainIntensity = 32;
  private targetSpotRampIntensity = 28;
  private readonly targetPointPositions = [
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3(),
  ];
  private readonly targetPointColors = [
    new THREE.Color(),
    new THREE.Color(),
    new THREE.Color(),
  ];
  private readonly targetPointIntensities = [0, 0, 0];
  private lightingBlending = false;
  private baseFov = BASE_FOV;
  private aimFovDelta = 0;
  private fogDensityScale = 1.0;
  private reducedMotion = false;
  private shadowsEnabled = true;
  private shadowsDirty = true;
  private transitionPulseRemaining = 0;
  private dashFovOffset = 0;
  private dashFovActive = false;
  private shadowAnchorX = 0;
  private shadowAnchorZ = 0;
  private disposed = false;

  constructor(aspect = 16 / 9) {
    this.scene = new THREE.Scene();
    this.scene.background = this.renderedBg.clone();
    this.scene.fog = new THREE.FogExp2(0x222e3a, 0.008);

    this.camera = new THREE.PerspectiveCamera(BASE_FOV, aspect, 0.1, 260);
    this.camera.rotation.order = 'YXZ';

    this.setupLighting();
  }

  get facilityStats(): FacilityBuildStats | null {
    return this.facility?.stats ?? null;
  }

  getAnchorVisualDriver(): AnchorVisualDriver {
    if (!this.facility) {
      throw new Error('Facility must be built before accessing AnchorVisualDriver');
    }
    return this.facility.anchorVisualDriver;
  }

  getCombatTargetVisualHandles(): Map<string, TrainingTargetVisualHandle> {
    if (!this.facility) {
      throw new Error('Facility must be built before accessing combat target visual handles');
    }
    return this.facility.combatTargetVisuals;
  }

  getRealityRegistry() {
    if (!this.facility) {
      throw new Error('Facility must be built before accessing RealityRenderRegistry');
    }
    return this.facility.realityRegistry;
  }

  setAspect(width: number, height: number): void {
    this.camera.aspect = width / Math.max(1, height);
    this.camera.updateProjectionMatrix();
  }

  /** Apply validated graphics settings (FOV, shadow casting, shadow map size, atmosphere density). */
  applyGraphicsSettings(settings: GraphicsSettingsSnapshot): void {
    if (this.disposed) return;
    this.baseFov = Math.max(60, Math.min(100, settings.fov));
    this.camera.fov = Math.max(40, this.baseFov + this.aimFovDelta + this.dashFovOffset);
    this.camera.updateProjectionMatrix();

    this.shadowsEnabled = settings.shadowsEnabled;
    this.dirLight.castShadow = settings.shadowsEnabled;
    if (
      this.dirLight.shadow.mapSize.x !== settings.shadowMapSize ||
      this.dirLight.shadow.mapSize.y !== settings.shadowMapSize
    ) {
      this.dirLight.shadow.mapSize.set(settings.shadowMapSize, settings.shadowMapSize);
      if (this.dirLight.shadow.map) {
        this.dirLight.shadow.map.dispose();
        this.dirLight.shadow.map = null;
      }
      this.dirLight.shadow.needsUpdate = true;
    }

    this.fogDensityScale =
      settings.effectsQuality === 'LOW' ? 0.85 : settings.effectsQuality === 'MEDIUM' ? 0.95 : 1.0;
    this.applyRegionLightingProfile(this.activeRegionId, this.activeRealityMode, true);
    this.shadowsDirty = true;
  }

  /** Reset transient FOV pulses and dash offsets cleanly on checkpoint restore or session reset. */
  resetTransientEffects(): void {
    this.transitionPulseRemaining = 0;
    this.dashFovOffset = 0;
    this.dashFovActive = false;
    this.aimFovDelta = 0;
    if (Math.abs(this.camera.fov - this.baseFov) > 0.005) {
      this.camera.fov = this.baseFov;
      this.camera.updateProjectionMatrix();
    }
  }

  markShadowsDirty(): void {
    if (this.shadowsEnabled) {
      this.shadowsDirty = true;
    }
  }

  consumeShadowsDirty(): boolean {
    if (!this.shadowsDirty) return false;
    this.shadowsDirty = false;
    return this.shadowsEnabled;
  }

  setVisibleRegions(visibleRegions: ReadonlySet<WorldRegionId>): void {
    if (this.disposed) return;
    this.facility?.setVisibleRegions?.(visibleRegions);
    this.shadowsDirty = true;
  }

  /** Suppress rapid FOV pulses and animated facility drift under Reduced Motion accessibility mode. */
  setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced;
    if (reduced) {
      this.transitionPulseRemaining = 0;
      this.dashFovOffset = 0;
      const target = Math.max(40, this.baseFov + this.aimFovDelta);
      if (Math.abs(this.camera.fov - target) > 0.005) {
        this.camera.fov = target;
        this.camera.updateProjectionMatrix();
      }
    }
  }

  getReducedMotion(): boolean {
    return this.reducedMotion;
  }

  getBaseFov(): number {
    return this.baseFov;
  }

  /** Build the detailed AETHERION research facility aligned to the layout colliders. */
  buildGreyboxLab(layout: GreyboxLabLayout, worldBundle?: WorldLayoutBundle): void {
    if (this.disposed) return;
    if (this.facility) {
      this.scene.remove(this.facility.root);
      this.facility.dispose();
      this.facility = null;
    }

    const built = buildAetherionFacility(layout, worldBundle);
    this.facility = built;
    this.scene.add(built.root);
  }

  /**
   * Apply calibrated lighting & atmosphere adjustments for the currently occupied sector
   * using pooled lights. Pass `immediate = false` during walking sector crossings to
   * cross-fade atmosphere and regional lights smoothly without abrupt single-frame pops.
   */
  applyRegionLightingProfile(
    regionId: WorldRegionId,
    mode: RealityMode = this.activeRealityMode,
    immediate = true,
  ): void {
    if (this.disposed) return;
    this.activeRegionId = regionId;
    this.activeRealityMode = mode;
    const profile = getSectorLightingProfile(regionId);
    const isDiagnostic = mode === 'DIAGNOSTIC';
    const snapNow = immediate || this.reducedMotion;

    const bgHex = isDiagnostic ? profile.diagnosticBgHex : profile.renderedBgHex;
    this.targetBgColor.setHex(bgHex);
    this.targetFogDensity =
      (isDiagnostic ? profile.diagnosticFogDensity : profile.renderedFogDensity) *
      this.fogDensityScale;

    if (!isDiagnostic) {
      this.targetHemiSky.setHex(profile.renderedHemiSkyHex);
      this.targetHemiGround.setHex(profile.renderedHemiGroundHex);
      this.targetDirColor.setHex(profile.renderedDirColorHex);
    } else {
      this.targetHemiSky.setHex(0x49c6ff);
      this.targetHemiGround.setHex(0x06101c);
      this.targetDirColor.setHex(0x7ad8ff);
    }

    const nearResearch = regionId === 'research-sector' || regionId === 'awakening-sector';
    this.targetSpotMainIntensity = nearResearch ? (isDiagnostic ? 10 : 32) : 0;
    this.targetSpotRampIntensity = nearResearch ? (isDiagnostic ? 10 : 28) : 0;

    const specs = SECTOR_POOLED_LIGHTS[regionId];
    for (let i = 0; i < this.regionalPointLights.length; i++) {
      const light = this.regionalPointLights[i]!;
      const spec = specs[i];
      if (spec) {
        this.targetPointPositions[i]!.set(spec.position.x, spec.position.y, spec.position.z);
        this.targetPointColors[i]!.setHex(
          isDiagnostic ? spec.diagnosticColorHex : spec.renderedColorHex,
        );
        this.targetPointIntensities[i] = isDiagnostic
          ? spec.diagnosticIntensity
          : spec.renderedIntensity;
        light.distance = spec.distance;
        light.decay = spec.decay;
      } else {
        this.targetPointIntensities[i] = 0;
      }
    }

    if (snapNow) {
      this.lightingBlending = false;
      if (this.scene.background instanceof THREE.Color) {
        this.scene.background.copy(this.targetBgColor);
      }
      if (this.scene.fog instanceof THREE.FogExp2) {
        this.scene.fog.color.copy(this.targetBgColor);
        this.scene.fog.density = this.targetFogDensity;
      }
      this.hemiLight.color.copy(this.targetHemiSky);
      this.hemiLight.groundColor.copy(this.targetHemiGround);
      this.dirLight.color.copy(this.targetDirColor);
      this.spotMain.intensity = this.targetSpotMainIntensity;
      this.spotRamp.intensity = this.targetSpotRampIntensity;
      for (let i = 0; i < this.regionalPointLights.length; i++) {
        const light = this.regionalPointLights[i]!;
        light.position.copy(this.targetPointPositions[i]!);
        light.color.copy(this.targetPointColors[i]!);
        light.intensity = this.targetPointIntensities[i]!;
      }
    } else {
      this.lightingBlending = true;
    }
  }

  /** Switch facility materials, visibility, fog, and lighting for the target RealityMode. */
  applyRealityMode(mode: RealityMode, triggerPulse = true): void {
    if (this.disposed) return;
    this.activeRealityMode = mode;

    this.facility?.applyRealityMode(mode);
    this.shadowsDirty = true;

    const isDiagnostic = mode === 'DIAGNOSTIC';
    if (isDiagnostic) {
      this.hemiLight.color.setHex(0x49c6ff);
      this.hemiLight.groundColor.setHex(0x06101c);
      this.hemiLight.intensity = 0.42;
      this.dirLight.color.setHex(0x7ad8ff);
      this.dirLight.intensity = 0.48;
      this.spotMain.color.setHex(0x49c6ff);
      this.spotRamp.color.setHex(0x49c6ff);
    } else {
      this.hemiLight.intensity = 1.25;
      this.dirLight.intensity = 1.95;
      this.spotMain.color.setHex(0xf4f8fc);
      this.spotRamp.color.setHex(0xf0f5fb);
    }

    this.applyRegionLightingProfile(this.activeRegionId, mode);

    if (triggerPulse && !this.reducedMotion) {
      this.transitionPulseRemaining = TRANSITION_FOV_PULSE_DURATION;
    }
  }

  /** Toggle smooth temporary FOV expansion for Phase Dash without altering camera rotation. */
  setDashFovActive(active: boolean): void {
    this.dashFovActive = active;
  }

  /** Apply smooth optical ADS FOV delta (negative degrees when aiming down sights). */
  setAimFovDelta(deltaDegrees: number): void {
    this.aimFovDelta = Math.max(-35, Math.min(0, deltaDegrees));
  }

  /**
   * Anchor the directional shadow frustum to a texel-snapped world grid around NK-07
   * so dynamic directional shadows render cleanly across all five campaign sectors
   * (z in [-181, +42]) without shadow swimming.
   */
  updateShadowAnchor(worldPos: Vec3Tuple): void {
    if (this.disposed) return;
    const snapX = Math.round(worldPos.x * 0.5) * 2;
    const snapZ = Math.round(worldPos.z * 0.5) * 2;
    if (snapX === this.shadowAnchorX && snapZ === this.shadowAnchorZ) {
      return;
    }
    this.shadowAnchorX = snapX;
    this.shadowAnchorZ = snapZ;
    this.dirLight.target.position.set(snapX, 0, snapZ);
    this.dirLight.position.set(snapX + 12, 22, snapZ + 14);
    this.dirLight.target.updateMatrixWorld();
    this.shadowsDirty = true;
  }

  /** Return current directional light shadow anchor coordinates (for diagnostics/tests). */
  getShadowAnchor(): { readonly x: number; readonly z: number } {
    return { x: this.shadowAnchorX, z: this.shadowAnchorZ };
  }

  /** Advance subtle animated facility details, smooth lighting cross-fades, and FOV effects. */
  update(deltaSeconds: number, decorativeCadenceHz = 60): void {
    if (this.disposed) return;
    if (deltaSeconds <= 0) return;
    const dt = Math.min(0.05, deltaSeconds);
    this.facility?.update(this.reducedMotion ? dt * 0.15 : dt, decorativeCadenceHz);

    if (this.lightingBlending) {
      const blend = 1 - Math.exp(-6.5 * dt);
      let stillBlending = false;

      if (this.scene.background instanceof THREE.Color) {
        this.scene.background.lerp(this.targetBgColor, blend);
        if (
          Math.abs(this.scene.background.r - this.targetBgColor.r) +
            Math.abs(this.scene.background.g - this.targetBgColor.g) +
            Math.abs(this.scene.background.b - this.targetBgColor.b) >
          0.002
        ) {
          stillBlending = true;
        }
      }
      if (this.scene.fog instanceof THREE.FogExp2) {
        this.scene.fog.color.lerp(this.targetBgColor, blend);
        this.scene.fog.density += (this.targetFogDensity - this.scene.fog.density) * blend;
        if (Math.abs(this.scene.fog.density - this.targetFogDensity) > 0.0001) {
          stillBlending = true;
        }
      }

      this.hemiLight.color.lerp(this.targetHemiSky, blend);
      this.hemiLight.groundColor.lerp(this.targetHemiGround, blend);
      this.dirLight.color.lerp(this.targetDirColor, blend);
      this.spotMain.intensity += (this.targetSpotMainIntensity - this.spotMain.intensity) * blend;
      this.spotRamp.intensity += (this.targetSpotRampIntensity - this.spotRamp.intensity) * blend;

      for (let i = 0; i < this.regionalPointLights.length; i++) {
        const light = this.regionalPointLights[i]!;
        const targetPos = this.targetPointPositions[i]!;
        const targetColor = this.targetPointColors[i]!;
        const targetInt = this.targetPointIntensities[i]!;
        light.position.lerp(targetPos, blend);
        light.color.lerp(targetColor, blend);
        light.intensity += (targetInt - light.intensity) * blend;
        if (
          light.position.distanceToSquared(targetPos) > 0.01 ||
          Math.abs(light.intensity - targetInt) > 0.05
        ) {
          stillBlending = true;
        }
      }

      if (!stillBlending) {
        this.applyRegionLightingProfile(this.activeRegionId, this.activeRealityMode, true);
      }
    }

    let realityFovOffset = 0;
    if (!this.reducedMotion && this.transitionPulseRemaining > 0) {
      this.transitionPulseRemaining = Math.max(0, this.transitionPulseRemaining - dt);
      const t = this.transitionPulseRemaining / TRANSITION_FOV_PULSE_DURATION;
      realityFovOffset = Math.sin(t * Math.PI) * 1.6;
    }

    const targetDashFov = !this.reducedMotion && this.dashFovActive ? DASH_FOV_EXPANSION : 0;
    const rate = this.dashFovActive ? 28 : 14;
    this.dashFovOffset += (targetDashFov - this.dashFovOffset) * (1 - Math.exp(-rate * dt));
    if ((!this.dashFovActive || this.reducedMotion) && Math.abs(this.dashFovOffset) < 0.01) {
      this.dashFovOffset = 0;
    }

    const targetFov = Math.max(
      40,
      this.baseFov + this.aimFovDelta + realityFovOffset + this.dashFovOffset,
    );
    if (Math.abs(this.camera.fov - targetFov) > 0.005) {
      this.camera.fov = targetFov;
      this.camera.updateProjectionMatrix();
    }
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    if (this.facility) {
      this.scene.remove(this.facility.root);
      this.facility.dispose();
      this.facility = null;
    }

    if (this.dirLight?.shadow?.map) {
      this.dirLight.shadow.map.dispose();
      this.dirLight.shadow.map = null;
    }
    this.dirLight?.dispose?.();
    this.hemiLight?.dispose?.();
    this.spotMain?.dispose?.();
    this.spotRamp?.dispose?.();
    for (const pl of this.regionalPointLights) {
      pl.dispose?.();
    }

    for (const target of this.lightTargets) {
      this.scene.remove(target);
    }
    this.lightTargets.length = 0;
    this.regionalPointLights.length = 0;

    this.scene.clear();
  }

  private setupLighting(): void {
    this.hemiLight = new THREE.HemisphereLight(0xf0f5fa, 0x627280, 1.25);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(0xf7f9fc, 1.95);
    this.dirLight.position.set(12, 22, 14);
    this.dirLight.target.position.set(0, 0, 0);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.set(1024, 1024);
    this.dirLight.shadow.camera.near = 2;
    this.dirLight.shadow.camera.far = 68;
    this.dirLight.shadow.camera.left = -22;
    this.dirLight.shadow.camera.right = 22;
    this.dirLight.shadow.camera.top = 22;
    this.dirLight.shadow.camera.bottom = -22;
    this.dirLight.shadow.bias = -0.0004;
    this.dirLight.shadow.normalBias = 0.02;
    this.lightTargets.push(this.dirLight.target);
    this.scene.add(this.dirLight);
    this.scene.add(this.dirLight.target);

    this.spotMain = this.addSpotLight(
      0xf4f8fc,
      32,
      30,
      Math.PI / 3.6,
      0.7,
      1.35,
      new THREE.Vector3(2.5, 5.7, 1.5),
      new THREE.Vector3(2.5, 0.8, -2.5),
    );

    this.spotRamp = this.addSpotLight(
      0xf0f5fb,
      28,
      28,
      Math.PI / 3.6,
      0.65,
      1.35,
      new THREE.Vector3(-8.0, 5.6, -7.0),
      new THREE.Vector3(-8.0, 1.2, -10.5),
    );

    // 3 pooled non-shadow regional PointLights (cut simultaneous point lights from 12 -> 3)
    for (let i = 0; i < 3; i++) {
      const pointLight = new THREE.PointLight(0xf2f6fa, 18.0, 32, 1.2);
      pointLight.castShadow = false;
      this.scene.add(pointLight);
      this.regionalPointLights.push(pointLight);
    }
    this.applyRegionLightingProfile(this.activeRegionId, this.activeRealityMode);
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
  ): THREE.SpotLight {
    const spot = new THREE.SpotLight(color, intensity, distance, angle, penumbra, decay);
    spot.position.copy(position);
    spot.target.position.copy(targetPosition);
    this.lightTargets.push(spot.target);
    this.scene.add(spot);
    this.scene.add(spot.target);
    return spot;
  }
}
