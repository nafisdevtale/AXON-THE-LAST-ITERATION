import * as THREE from 'three';
import type { PlayerJumpState } from '../player/PlayerController';
import type { RealityMode } from '../reality/RealityTypes';

export interface ViewmodelUpdateState {
  readonly isMoving: boolean;
  readonly isSprinting: boolean;
  readonly isDashing: boolean;
  readonly realityMode: RealityMode;
  readonly visible: boolean;
  readonly reducedMotion?: boolean;
  readonly chargeRatio?: number;
  readonly jumpState?: PlayerJumpState;
  readonly landingCompression?: number;
  readonly isHealing?: boolean;
  readonly healProgress?: number;
}

/**
 * NK-07's first-person RENDERER manipulation tool rendered in a dedicated
 * depth-cleared camera-relative scene so it never clips walls or interferes
 * with Rapier physics / world raycasts.
 *
 * Uses realistic white-ceramic, brushed-steel, dark-grip, and brass-accented
 * industrial materials with restrained emitters and smooth damped spring motion
 * across idle, walk, sprint, jump, airborne, landing, healing, dash, and pulse states.
 */
export class RendererDeviceViewmodel {
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;

  private readonly rootGroup = new THREE.Group();
  private readonly devicePivot = new THREE.Group();
  private readonly energyCore: THREE.Mesh;
  private readonly emitterRing: THREE.Mesh;
  private readonly muzzleFlash: THREE.Mesh;

  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];

  private readonly chamberMat: THREE.MeshStandardMaterial;
  private readonly channelMat: THREE.MeshStandardMaterial;
  private readonly indicatorMat: THREE.MeshStandardMaterial;
  private readonly muzzleFlashMat: THREE.MeshBasicMaterial;

  private bobPhase = 0;
  private coreAngle = 0;
  private recoilOffset = 0;
  private recoilPitch = 0;
  private muzzleFlashRemaining = 0;
  private realityTwitchRemaining = 0;
  private jumpImpulse = 0;
  private lastReality: RealityMode = 'RENDERED';

  // Damped spring state for organic transitions without abrupt snapping
  private smoothedPosX = 0;
  private smoothedPosY = 0;
  private smoothedPosZ = 0;
  private smoothedPitch = 0;
  private smoothedYaw = 0;
  private smoothedRoll = 0;

  private visible = true;
  private disposed = false;

  constructor(aspect = 16 / 9) {
    this.camera = new THREE.PerspectiveCamera(58, aspect, 0.05, 5);

    const hemiLight = new THREE.HemisphereLight(0xeef5fc, 0x4d5966, 1.15);
    this.scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf6f9fd, 1.65);
    keyLight.position.set(1.4, 2.4, 1.6);
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xc2d5e8, 0.65);
    fillLight.position.set(-1.2, 0.6, 0.8);
    this.scene.add(fillLight);

    // Realistic industrial sci-fi material families
    const ceramicHousingMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd6dfe8, roughness: 0.38, metalness: 0.14 }),
    );
    const brushedSteelMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x8f9ba8, roughness: 0.32, metalness: 0.78 }),
    );
    const darkGripMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x262f38, roughness: 0.82, metalness: 0.12 }),
    );
    const brassAccentMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xb5955a, roughness: 0.36, metalness: 0.72 }),
    );
    this.chamberMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xaad2e6,
        emissive: 0x2b8db8,
        emissiveIntensity: 0.28,
        roughness: 0.14,
        metalness: 0.1,
        transparent: true,
        opacity: 0.44,
      }),
    );
    this.channelMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x9ce4f5,
        emissive: 0x3baad4,
        emissiveIntensity: 0.62,
        roughness: 0.24,
        metalness: 0.15,
      }),
    );
    this.indicatorMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf2c672,
        emissive: 0xd69630,
        emissiveIntensity: 0.58,
        roughness: 0.3,
        metalness: 0.18,
      }),
    );
    this.muzzleFlashMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xc8f4ff,
        transparent: true,
        opacity: 0,
      }),
    );

    // Lower-right camera-relative rest placement (leaves center crosshair uncluttered)
    this.rootGroup.position.set(0.31, -0.265, -0.56);
    this.rootGroup.rotation.set(0.025, -0.085, 0.015);
    this.rootGroup.add(this.devicePivot);
    this.scene.add(this.rootGroup);

    // 1. Matte white ceramic main chassis
    const bodyGeo = this.trackGeo(new THREE.BoxGeometry(0.105, 0.112, 0.42));
    const body = new THREE.Mesh(bodyGeo, ceramicHousingMat);
    this.devicePivot.add(body);

    // 2. Dark matte rubberized structural grip
    const gripGeo = this.trackGeo(new THREE.BoxGeometry(0.08, 0.13, 0.105));
    const grip = new THREE.Mesh(gripGeo, darkGripMat);
    grip.position.set(0, -0.09, 0.105);
    grip.rotation.x = 0.24;
    this.devicePivot.add(grip);

    // 3. Brushed stainless steel side shroud plates
    const panelGeo = this.trackGeo(new THREE.BoxGeometry(0.02, 0.078, 0.33));
    for (const sx of [-0.06, 0.06]) {
      const panel = new THREE.Mesh(panelGeo, brushedSteelMat);
      panel.position.set(sx, 0.004, -0.02);
      this.devicePivot.add(panel);
    }

    // Top steel guide rails framing the optical chamber
    const railGeo = this.trackGeo(new THREE.BoxGeometry(0.02, 0.024, 0.36));
    for (const sx of [-0.04, 0.04]) {
      const rail = new THREE.Mesh(railGeo, brushedSteelMat);
      rail.position.set(sx, 0.068, -0.025);
      this.devicePivot.add(rail);
    }

    // 4. Translucent glass optical chamber + stabilized inner capacitor core
    const chamberGeo = this.trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.17, 14));
    const chamber = new THREE.Mesh(chamberGeo, this.chamberMat);
    chamber.rotation.x = Math.PI / 2;
    chamber.position.set(0, 0.044, -0.03);
    this.devicePivot.add(chamber);

    const coreGeo = this.trackGeo(new THREE.OctahedronGeometry(0.022, 0));
    this.energyCore = new THREE.Mesh(coreGeo, this.channelMat);
    this.energyCore.position.set(0, 0.044, -0.03);
    this.devicePivot.add(this.energyCore);

    // 5. Subtle recessed diagnostic strips along side shrouds
    const channelGeo = this.trackGeo(new THREE.BoxGeometry(0.006, 0.01, 0.24));
    for (const sx of [-0.071, 0.071]) {
      const channel = new THREE.Mesh(channelGeo, this.channelMat);
      channel.position.set(sx, 0.008, -0.04);
      this.devicePivot.add(channel);
    }

    // 6. Status indicator readout (amber/clinical emerald for healing) + brass calibration pins
    const indGeo = this.trackGeo(new THREE.BoxGeometry(0.042, 0.01, 0.032));
    const rearInd = new THREE.Mesh(indGeo, this.indicatorMat);
    rearInd.position.set(0, 0.063, 0.135);
    this.devicePivot.add(rearInd);

    const pinGeo = this.trackGeo(new THREE.CylinderGeometry(0.006, 0.006, 0.13, 8));
    for (const pz of [-0.12, 0.05]) {
      const pin = new THREE.Mesh(pinGeo, brassAccentMat);
      pin.rotation.z = Math.PI / 2;
      pin.position.set(0, -0.025, pz);
      this.devicePivot.add(pin);
    }

    // 7. Precision machined front emitter collar & focusing prongs
    const emitterGeo = this.trackGeo(new THREE.TorusGeometry(0.039, 0.008, 8, 20));
    this.emitterRing = new THREE.Mesh(emitterGeo, brushedSteelMat);
    this.emitterRing.position.set(0, 0.018, -0.235);
    this.devicePivot.add(this.emitterRing);

    const prongGeo = this.trackGeo(new THREE.BoxGeometry(0.012, 0.012, 0.065));
    for (const [px, py] of [
      [-0.04, 0.018],
      [0.04, 0.018],
      [0, 0.058],
    ] as const) {
      const prong = new THREE.Mesh(prongGeo, brushedSteelMat);
      prong.position.set(px, py, -0.232);
      this.devicePivot.add(prong);
    }

    // Rear thermal dissipation fins (matte dark metal)
    const finGeo = this.trackGeo(new THREE.BoxGeometry(0.112, 0.008, 0.015));
    for (let i = 0; i < 4; i++) {
      const fin = new THREE.Mesh(finGeo, darkGripMat);
      fin.position.set(0, 0.062, 0.035 + i * 0.024);
      this.devicePivot.add(fin);
    }

    // Compact brass emitter coils
    const coilGeo = this.trackGeo(new THREE.TorusGeometry(0.015, 0.0035, 6, 14));
    for (const sx of [-0.066, 0.066]) {
      const coil = new THREE.Mesh(coilGeo, brassAccentMat);
      coil.rotation.y = Math.PI / 2;
      coil.position.set(sx, 0.032, -0.145);
      this.devicePivot.add(coil);
    }

    // 8. Compact emitter discharge flash (hidden unless firing)
    const flashGeo = this.trackGeo(new THREE.SphereGeometry(0.038, 10, 8));
    this.muzzleFlash = new THREE.Mesh(flashGeo, this.muzzleFlashMat);
    this.muzzleFlash.position.set(0, 0.018, -0.262);
    this.muzzleFlash.visible = false;
    this.devicePivot.add(this.muzzleFlash);
  }

  get isVisible(): boolean {
    return this.visible;
  }

  setAspect(width: number, height: number): void {
    this.camera.aspect = width / Math.max(1, height);
    this.camera.updateProjectionMatrix();
  }

  /** Trigger compact mechanical recoil kick and brief emitter flash on Energy Pulse fire. */
  triggerPulseRecoil(): void {
    if (this.disposed) return;
    this.recoilOffset = 0.052;
    this.recoilPitch = 0.072;
    this.muzzleFlashRemaining = 0.065;
    this.muzzleFlash.visible = true;
    this.muzzleFlashMat.opacity = 0.78;
  }

  /** Trigger subtle vertical inertia response on grounded/coyote jump takeoff. */
  triggerJumpTakeoff(): void {
    if (this.disposed) return;
    this.jumpImpulse = 1.0;
  }

  reset(): void {
    this.recoilOffset = 0;
    this.recoilPitch = 0;
    this.muzzleFlashRemaining = 0;
    this.realityTwitchRemaining = 0;
    this.jumpImpulse = 0;
    this.smoothedPosX = 0;
    this.smoothedPosY = 0;
    this.smoothedPosZ = 0;
    this.smoothedPitch = 0;
    this.smoothedYaw = 0;
    this.smoothedRoll = 0;
    this.muzzleFlash.visible = false;
    this.muzzleFlashMat.opacity = 0;
    this.devicePivot.position.set(0, 0, 0);
    this.devicePivot.rotation.set(0, 0, 0);
  }

  update(deltaSeconds: number, state: ViewmodelUpdateState): void {
    if (this.disposed) return;
    this.visible = state.visible;
    this.rootGroup.visible = state.visible;
    if (!state.visible) return;

    const dt = Math.min(0.05, Math.max(0, deltaSeconds));
    if (dt === 0) return;

    if (state.realityMode !== this.lastReality) {
      this.lastReality = state.realityMode;
      this.realityTwitchRemaining = 0.16;
    }

    const isDiagnostic = state.realityMode === 'DIAGNOSTIC';
    const isHealing = state.isHealing ?? false;
    const healProgress = Math.max(0, Math.min(1, state.healProgress ?? 0));
    const charge = Math.max(0.3, Math.min(1, state.chargeRatio ?? 1));
    const motionScale = state.reducedMotion ? 0.18 : 1.0;

    // Purposeful, restrained emitters: clinical neutral in Rendered, crisp cyan in Diagnostic,
    // soft medical emerald-white while channeling Vitality Recovery.
    if (isHealing) {
      const healGlow = 0.55 + healProgress * 0.45;
      this.indicatorMat.color.setHex(0x88f0cc);
      this.indicatorMat.emissive.setHex(0x46c99b);
      this.indicatorMat.emissiveIntensity = healGlow;
      this.channelMat.color.setHex(0x9ff0d6);
      this.channelMat.emissive.setHex(0x3ec496);
      this.channelMat.emissiveIntensity = 0.65 + healProgress * 0.4;
      this.chamberMat.emissive.setHex(0x2fa87d);
      this.chamberMat.emissiveIntensity = 0.45 + healProgress * 0.3;
    } else {
      this.indicatorMat.color.setHex(0xf2c672);
      this.indicatorMat.emissive.setHex(0xd69630);
      this.indicatorMat.emissiveIntensity = (isDiagnostic ? 1.15 : 0.48) * charge;
      this.channelMat.color.setHex(isDiagnostic ? 0x8ef4ff : 0xa5d8eb);
      this.channelMat.emissive.setHex(isDiagnostic ? 0x3ec8ea : 0x368eb0);
      this.channelMat.emissiveIntensity = (isDiagnostic ? 1.25 : 0.52) * charge;
      this.chamberMat.emissive.setHex(isDiagnostic ? 0x26b6e0 : 0x2a7696);
      this.chamberMat.emissiveIntensity = (isDiagnostic ? 0.65 : 0.24) * charge;
    }

    // Measured mechanical capacitor stabilization (no frenetic constant spinning in Rendered idle)
    const coreRate =
      (state.isDashing
        ? 4.2
        : isHealing
          ? 2.2
          : isDiagnostic
            ? 1.5
            : 0.45) * (state.reducedMotion ? 0.25 : 1);
    this.coreAngle += coreRate * dt;
    this.energyCore.rotation.y = this.coreAngle;
    this.energyCore.rotation.x = Math.sin(this.coreAngle * 0.6) * 0.14 * motionScale;

    // Grounded walk/sprint gait (halted smoothly while airborne)
    const jumpState = state.jumpState ?? 'GROUNDED';
    const groundedGait = jumpState === 'GROUNDED' || jumpState === 'LANDING';
    const bobRate = state.isSprinting ? 10.2 : state.isMoving ? 7.2 : 1.4;
    const bobAmpX =
      (groundedGait ? (state.isSprinting ? 0.009 : state.isMoving ? 0.0052 : 0.001) : 0.0012) *
      motionScale;
    const bobAmpY =
      (groundedGait ? (state.isSprinting ? 0.0075 : state.isMoving ? 0.0042 : 0.0012) : 0.0012) *
      motionScale;
    this.bobPhase += bobRate * dt;

    const swayX = Math.cos(this.bobPhase * 0.5) * bobAmpX;
    const swayY = Math.abs(Math.sin(this.bobPhase * 0.5)) * bobAmpY;

    // Jump takeoff inertia, airborne poise, and weighted landing compression
    this.jumpImpulse *= Math.exp(-9.5 * dt);
    const landingComp = Math.max(0, Math.min(1, state.landingCompression ?? 0));

    let airOffsetY = 0;
    let airPitch = 0;
    if (jumpState === 'ASCENDING') {
      airOffsetY = -0.022 * motionScale;
      airPitch = -0.045 * motionScale;
    } else if (jumpState === 'AIRBORNE') {
      airOffsetY = 0.012 * motionScale;
      airPitch = 0.025 * motionScale;
    }
    airOffsetY -= this.jumpImpulse * 0.018 * motionScale;
    airOffsetY -= landingComp * 0.032 * motionScale;
    airPitch -= landingComp * 0.055 * motionScale;

    // Vitality Recovery slight inward stabilization tuck
    const healOffsetX = (isHealing ? -0.042 : 0) * motionScale;
    const healOffsetY = (isHealing ? -0.024 : 0) * motionScale;
    const healYaw = (isHealing ? 0.16 : 0) * motionScale;
    const healRoll = (isHealing ? 0.11 : 0) * motionScale;

    // Phase Dash tuck
    const dashPullZ = (state.isDashing ? 0.038 : 0) * motionScale;
    const dashRoll = (state.isDashing ? -0.095 : 0) * motionScale;

    // Reality Shift mechanical micro-calibration tilt
    let twitchRoll = 0;
    if (this.realityTwitchRemaining > 0) {
      this.realityTwitchRemaining = Math.max(0, this.realityTwitchRemaining - dt);
      twitchRoll = Math.sin((this.realityTwitchRemaining / 0.16) * Math.PI) * 0.08 * motionScale;
    }

    // Energy Pulse recoil decay
    const recoilDecay = Math.exp(-18 * dt);
    this.recoilOffset *= recoilDecay;
    this.recoilPitch *= recoilDecay;

    if (this.muzzleFlashRemaining > 0) {
      this.muzzleFlashRemaining = Math.max(0, this.muzzleFlashRemaining - dt);
      const t = this.muzzleFlashRemaining / 0.065;
      this.muzzleFlashMat.opacity = t * 0.78;
      this.muzzleFlash.scale.setScalar(0.75 + (1 - t) * 0.45);
      if (this.muzzleFlashRemaining <= 0) {
        this.muzzleFlash.visible = false;
      }
    }

    // Damped spring smoothing toward target pose
    const alpha = 1 - Math.exp(-14 * dt);
    const targetX = swayX + healOffsetX;
    const targetY = -swayY + airOffsetY + healOffsetY;
    const targetZ = this.recoilOffset + dashPullZ;
    const targetPitch = this.recoilPitch + airPitch;
    const targetYaw = healYaw;
    const targetRoll = dashRoll + twitchRoll + healRoll;

    this.smoothedPosX += (targetX - this.smoothedPosX) * alpha;
    this.smoothedPosY += (targetY - this.smoothedPosY) * alpha;
    this.smoothedPosZ += (targetZ - this.smoothedPosZ) * alpha;
    this.smoothedPitch += (targetPitch - this.smoothedPitch) * alpha;
    this.smoothedYaw += (targetYaw - this.smoothedYaw) * alpha;
    this.smoothedRoll += (targetRoll - this.smoothedRoll) * alpha;

    this.devicePivot.position.set(this.smoothedPosX, this.smoothedPosY, this.smoothedPosZ);
    this.devicePivot.rotation.set(this.smoothedPitch, this.smoothedYaw, this.smoothedRoll);
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.scene.clear();
    for (const geo of this.geometries) geo.dispose();
    this.geometries.length = 0;
    for (const mat of this.materials) mat.dispose();
    this.materials.length = 0;
  }

  private trackGeo<T extends THREE.BufferGeometry>(geo: T): T {
    this.geometries.push(geo);
    return geo;
  }

  private trackMat<T extends THREE.Material>(mat: T): T {
    this.materials.push(mat);
    return mat;
  }
}
