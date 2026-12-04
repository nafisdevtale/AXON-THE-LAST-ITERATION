import * as THREE from 'three';

/**
 * Dedicated lightweight 3D architectural backdrop rendered through the existing
 * RenderSystem WebGLRenderer strictly while the main title screen is active.
 *
 * Depicts AETHERION's monumental Containment Atrium — receding graphite-concrete
 * portal ribs, brushed-steel walkways, a slowly counter-rotating stabilization
 * aperture with oxidized-brass instrumentation, and vertical counterweight baffles.
 *
 * Framing shifts asymmetrically to the right on desktop to preserve calm negative
 * space behind the left-aligned title wordmark and navigation, and adapts to a
 * vertical panoramic composition on portrait mobile viewports.
 */
export class TitleBackdropScene {
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;

  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];
  private readonly lights: THREE.Light[] = [];

  private readonly outerRing: THREE.Mesh;
  private readonly innerRing: THREE.Mesh;
  private readonly coreSlitMat: THREE.MeshStandardMaterial;
  private readonly counterweightLeft: THREE.Mesh;
  private readonly counterweightRight: THREE.Mesh;

  private readonly baseLookAt = new THREE.Vector3(1.45, 2.6, -5.8);
  private readonly currentLookAt = new THREE.Vector3(1.45, 2.6, -5.8);

  private aspect = 16 / 9;
  private isPortrait = false;
  private reducedMotion = false;
  private elapsedSeconds = 0;

  private targetPointerX = 0;
  private targetPointerY = 0;
  private smoothedPointerX = 0;
  private smoothedPointerY = 0;
  private disposed = false;

  constructor() {
    this.scene = new THREE.Scene();
    this.scene.name = 'aetherion-title-backdrop-scene';
    this.scene.background = new THREE.Color(0x090c10);
    this.scene.fog = new THREE.FogExp2(0x090c10, 0.044);

    this.camera = new THREE.PerspectiveCamera(44, this.aspect, 0.2, 70);

    // Calibrated industrial architectural PBR materials (graphite, milled steel, ceramic, restrained brass & cyan)
    const floorMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x11151b,
        roughness: 0.62,
        metalness: 0.34,
      }),
    );
    const walkwayMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1e252e,
        roughness: 0.46,
        metalness: 0.52,
      }),
    );
    const concreteMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1a2028,
        roughness: 0.84,
        metalness: 0.12,
      }),
    );
    const ceramicColumnMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x2c343f,
        roughness: 0.48,
        metalness: 0.28,
      }),
    );
    const brushedSteelMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x6f7c8a,
        roughness: 0.32,
        metalness: 0.82,
      }),
    );
    const brassRingMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xb1894b,
        roughness: 0.36,
        metalness: 0.78,
      }),
    );
    const diffuserMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe6edf4,
        emissive: 0xcbd8e6,
        emissiveIntensity: 0.68,
        roughness: 0.3,
        metalness: 0.05,
      }),
    );
    const amberMarkerMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd89b42,
        emissive: 0xb87622,
        emissiveIntensity: 0.5,
        roughness: 0.35,
        metalness: 0.3,
      }),
    );
    this.coreSlitMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x8cd5e8,
        emissive: 0x4ca9c4,
        emissiveIntensity: 0.72,
        roughness: 0.25,
        metalness: 0.2,
      }),
    );

    // 1. Atrium Floor Deck, Brushed Walkway & Ceiling Soffit
    const floorGeo = this.trackGeo(new THREE.PlaneGeometry(34, 42));
    floorGeo.rotateX(-Math.PI * 0.5);
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.set(1.8, 0, -6);
    this.scene.add(floorMesh);

    const walkwayGeo = this.trackGeo(new THREE.BoxGeometry(3.8, 0.08, 32));
    const walkwayMesh = new THREE.Mesh(walkwayGeo, walkwayMat);
    walkwayMesh.position.set(2.3, 0.04, -5);
    this.scene.add(walkwayMesh);

    const railGeo = this.trackGeo(new THREE.BoxGeometry(0.14, 0.1, 32));
    for (const rx of [0.35, 4.25]) {
      const rail = new THREE.Mesh(railGeo, brushedSteelMat);
      rail.position.set(rx, 0.06, -5);
      this.scene.add(rail);
    }

    const thresholdGeo = this.trackGeo(new THREE.BoxGeometry(3.4, 0.03, 0.09));
    const thresholdStrip = new THREE.Mesh(thresholdGeo, amberMarkerMat);
    thresholdStrip.position.set(2.3, 0.085, 2.2);
    this.scene.add(thresholdStrip);

    const ceilingGeo = this.trackGeo(new THREE.BoxGeometry(24, 0.3, 38));
    const ceilingMesh = new THREE.Mesh(ceilingGeo, concreteMat);
    ceilingMesh.position.set(1.8, 7.65, -6);
    this.scene.add(ceilingMesh);

    // 2. Five Perspective-Receding Monolithic Portal Ribs & Neutral Daylight Diffusers
    const pillarGeo = this.trackGeo(new THREE.BoxGeometry(0.95, 7.5, 0.95));
    const lintelGeo = this.trackGeo(new THREE.BoxGeometry(11.6, 0.7, 0.95));
    const lightBarGeo = this.trackGeo(new THREE.BoxGeometry(5.8, 0.08, 0.24));
    const ribZs = [4.5, -0.5, -5.5, -10.5, -15.5];

    for (let i = 0; i < ribZs.length; i++) {
      const z = ribZs[i]!;
      const leftPillar = new THREE.Mesh(pillarGeo, concreteMat);
      leftPillar.position.set(-3.3, 3.75, z);
      const rightPillar = new THREE.Mesh(pillarGeo, concreteMat);
      rightPillar.position.set(7.9, 3.75, z);
      const lintel = new THREE.Mesh(lintelGeo, concreteMat);
      lintel.position.set(2.3, 7.15, z);
      const diffuser = new THREE.Mesh(lightBarGeo, diffuserMat);
      diffuser.position.set(2.3, 6.76, z);
      this.scene.add(leftPillar, rightPillar, lintel, diffuser);
    }

    // 3. Monumental AETHERION Containment Aperture (off-center right landmark)
    const apertureRoot = new THREE.Group();
    apertureRoot.name = 'title-aetherion-aperture';
    apertureRoot.position.set(2.3, 3.25, -6.8);

    const plinthGeo = this.trackGeo(new THREE.BoxGeometry(6.4, 0.42, 2.6));
    const plinth = new THREE.Mesh(plinthGeo, concreteMat);
    plinth.position.set(0, -3.04, 0);
    apertureRoot.add(plinth);

    const pylonGeo = this.trackGeo(new THREE.BoxGeometry(0.68, 6.1, 1.15));
    for (const px of [-2.85, 2.85]) {
      const pylon = new THREE.Mesh(pylonGeo, ceramicColumnMat);
      pylon.position.set(px, -0.2, 0);
      apertureRoot.add(pylon);
    }

    const outerRingGeo = this.trackGeo(new THREE.TorusGeometry(2.32, 0.095, 10, 48));
    this.outerRing = new THREE.Mesh(outerRingGeo, brushedSteelMat);
    apertureRoot.add(this.outerRing);

    const innerRingGeo = this.trackGeo(new THREE.TorusGeometry(1.74, 0.052, 10, 40));
    this.innerRing = new THREE.Mesh(innerRingGeo, brassRingMat);
    this.innerRing.rotation.x = 0.24;
    this.innerRing.rotation.y = -0.32;
    apertureRoot.add(this.innerRing);

    const coreSpireGeo = this.trackGeo(new THREE.CylinderGeometry(0.42, 0.52, 4.4, 8));
    const coreSpire = new THREE.Mesh(coreSpireGeo, concreteMat);
    coreSpire.position.set(0, -0.35, -0.25);
    apertureRoot.add(coreSpire);

    const coreSlitGeo = this.trackGeo(new THREE.BoxGeometry(0.085, 2.55, 0.08));
    const coreSlit = new THREE.Mesh(coreSlitGeo, this.coreSlitMat);
    coreSlit.position.set(0, -0.1, 0.24);
    apertureRoot.add(coreSlit);

    this.scene.add(apertureRoot);

    // 4. Slowly Moving Industrial Counterweight Baffles on Right Gantry
    const baffleGeo = this.trackGeo(new THREE.BoxGeometry(0.36, 1.9, 0.48));
    this.counterweightLeft = new THREE.Mesh(baffleGeo, ceramicColumnMat);
    this.counterweightLeft.position.set(5.65, 3.1, -3.2);
    this.counterweightRight = new THREE.Mesh(baffleGeo, ceramicColumnMat);
    this.counterweightRight.position.set(5.65, 3.6, -8.4);
    this.scene.add(this.counterweightLeft, this.counterweightRight);

    // 5. Controlled Neutral Industrial Lighting (zero shadow-map passes)
    const hemiLight = new THREE.HemisphereLight(0x9fb2c7, 0x141921, 1.05);
    const keyLight = new THREE.DirectionalLight(0xf1f5fa, 1.45);
    keyLight.position.set(7.5, 9.5, 6.0);
    const rimAmber = new THREE.PointLight(0xd89b42, 7.0, 16, 1.5);
    rimAmber.position.set(2.3, 1.4, -4.6);
    const coreFill = new THREE.PointLight(0x6ec8de, 6.0, 15, 1.5);
    coreFill.position.set(2.3, 3.3, -5.2);

    this.lights.push(hemiLight, keyLight, rimAmber, coreFill);
    this.scene.add(hemiLight, keyLight, rimAmber, coreFill);

    // Freeze static architectural matrices so only the aperture rings and counterweight baffles update per frame
    const dynamicMeshes = new Set<THREE.Object3D>([
      this.outerRing,
      this.innerRing,
      this.counterweightLeft,
      this.counterweightRight,
    ]);
    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh && !dynamicMeshes.has(obj)) {
        obj.updateMatrix();
        obj.matrixAutoUpdate = false;
      }
    });

    this.applyCameraPose();
  }

  get isReducedMotion(): boolean {
    return this.reducedMotion;
  }

  setReducedMotion(enabled: boolean): void {
    this.reducedMotion = enabled;
    if (enabled) {
      this.targetPointerX = 0;
      this.targetPointerY = 0;
      this.smoothedPointerX = 0;
      this.smoothedPointerY = 0;
      this.applyRestingPose();
    }
  }

  setPointerOffset(normalizedX: number, normalizedY: number): void {
    if (this.reducedMotion || this.isPortrait) {
      this.targetPointerX = 0;
      this.targetPointerY = 0;
      return;
    }
    this.targetPointerX = Number.isFinite(normalizedX)
      ? Math.max(-1, Math.min(1, normalizedX))
      : 0;
    this.targetPointerY = Number.isFinite(normalizedY)
      ? Math.max(-1, Math.min(1, normalizedY))
      : 0;
  }

  setAspect(width: number, height: number): void {
    if (this.disposed || width <= 0 || height <= 0) return;
    this.aspect = width / height;
    this.isPortrait = this.aspect < 0.95;
    this.camera.aspect = this.aspect;
    this.camera.fov = this.isPortrait ? 52 : 44;
    this.camera.updateProjectionMatrix();
    if (this.isPortrait) {
      this.targetPointerX = 0;
      this.targetPointerY = 0;
      this.smoothedPointerX = 0;
      this.smoothedPointerY = 0;
    }
    this.applyCameraPose();
  }

  update(deltaSeconds: number): void {
    if (this.disposed || this.reducedMotion) return;
    if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0) return;

    const dt = Math.min(0.05, deltaSeconds);
    this.elapsedSeconds += dt;

    // Smooth pointer parallax damping
    const damp = 1 - Math.exp(-3.2 * dt);
    this.smoothedPointerX += (this.targetPointerX - this.smoothedPointerX) * damp;
    this.smoothedPointerY += (this.targetPointerY - this.smoothedPointerY) * damp;

    // Slowly counter-rotating stabilization rings & counterweight baffles
    this.outerRing.rotation.z += dt * 0.075;
    this.innerRing.rotation.z -= dt * 0.055;
    this.innerRing.rotation.y = -0.32 + Math.sin(this.elapsedSeconds * 0.22) * 0.14;

    this.counterweightLeft.position.y = 3.1 + Math.sin(this.elapsedSeconds * 0.39) * 0.42;
    this.counterweightRight.position.y = 3.6 + Math.sin(this.elapsedSeconds * 0.39 + Math.PI) * 0.42;
    this.coreSlitMat.emissiveIntensity = 0.72 + Math.sin(this.elapsedSeconds * 0.85) * 0.08;

    this.applyCameraPose();
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    for (const geo of this.geometries) {
      geo.dispose();
    }
    for (const mat of this.materials) {
      mat.dispose();
    }
    for (const light of this.lights) {
      light.dispose?.();
    }
    this.geometries.length = 0;
    this.materials.length = 0;
    this.lights.length = 0;
    this.scene.clear();
  }

  private applyRestingPose(): void {
    this.outerRing.rotation.set(0, 0, 0.22);
    this.innerRing.rotation.set(0.24, -0.32, -0.18);
    this.counterweightLeft.position.y = 3.1;
    this.counterweightRight.position.y = 3.6;
    this.coreSlitMat.emissiveIntensity = 0.72;
    this.applyCameraPose();
  }

  private applyCameraPose(): void {
    const t = this.reducedMotion ? 0 : this.elapsedSeconds;
    const driftX = Math.sin(t * 0.24) * 0.14;
    const driftY = Math.cos(t * 0.19) * 0.05;

    if (this.isPortrait) {
      // Frame the monumental aperture cleanly in the upper panoramic window above vertical mobile nav
      this.camera.position.set(2.3 + driftX * 0.5, 2.05 + driftY, 13.6);
      this.baseLookAt.set(2.3, 3.05, -6.2);
      this.currentLookAt.copy(this.baseLookAt);
    } else {
      // Asymmetrical composition: shift AETHERION atrium right, keeping left 40% calm for typography
      const parallaxX = this.smoothedPointerX * 0.18;
      const parallaxY = -this.smoothedPointerY * 0.08;
      this.camera.position.set(-2.35 + driftX + parallaxX, 2.35 + driftY + parallaxY, 11.4);
      this.baseLookAt.set(0.65, 2.65, -6.2);
      this.currentLookAt.set(
        this.baseLookAt.x + parallaxX * 0.35,
        this.baseLookAt.y + parallaxY * 0.25,
        this.baseLookAt.z,
      );
    }

    this.camera.lookAt(this.currentLookAt);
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
