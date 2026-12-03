import * as THREE from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AnchorActionExecutor } from '../src/anchors/AnchorActionExecutor';
import { GeometryAnchorManager } from '../src/anchors/GeometryAnchorManager';
import { ArenaConfigurationRegistry } from '../src/bosses/arena/ArenaConfigurationRegistry';
import { ArenaReconstructionController } from '../src/bosses/arena/ArenaReconstructionController';
import { AXON_ABILITY_BALANCING } from '../src/bosses/axon/AxonConfig';
import { AxonFinalSequence } from '../src/bosses/axon/AxonFinalSequence';
import { AxonVisualFactory } from '../src/bosses/axon/AxonVisualFactory';
import { GuardianCoreManager } from '../src/bosses/GuardianCoreManager';
import { MasonVisualFactory } from '../src/bosses/mason/MasonVisualFactory';
import { ParadoxVisualFactory } from '../src/bosses/paradox/ParadoxVisualFactory';
import { SentinelVisualFactory } from '../src/bosses/sentinel/SentinelVisualFactory';
import {
  CAUSALITY_CIRCUIT_ANCHOR_ID,
  CAUSALITY_PISTON_POSITIONS,
} from '../src/causality/CausalityConfig';
import { CausalityController } from '../src/causality/CausalityController';
import { CausalityVisualController } from '../src/causality/CausalityVisualController';
import { CombatSystem } from '../src/combat/CombatSystem';
import { TypedEventBus, type EngineEventMap } from '../src/core/TypedEventBus';
import { EnemyManager } from '../src/enemies/EnemyManager';
import { EnemyProjectileManager } from '../src/enemies/EnemyProjectileManager';
import { EnemyVisualFactory } from '../src/enemies/EnemyVisualFactory';
import { RESEARCH_ARCHIVE_DEFINITIONS } from '../src/narrative/archives/ArchiveDefinitions';
import { ArchiveBeaconRenderer } from '../src/narrative/archives/ArchiveBeaconRenderer';
import { PhysicsWorld } from '../src/physics/PhysicsWorld';
import { PlayerController } from '../src/player/PlayerController';
import { RealityManager } from '../src/reality/RealityManager';
import { RealityRenderRegistry } from '../src/reality/RealityRenderRegistry';
import { UNRENDER_POWER_STATION_DEFINITIONS } from '../src/reality/UnrenderConfig';
import { UnrenderController } from '../src/reality/UnrenderController';
import { CombatEffectsManager } from '../src/render/CombatEffectsManager';
import { buildAetherionFacility } from '../src/render/environment/AetherionFacilityBuilder';
import { createDiagnosticMaterials } from '../src/render/environment/DiagnosticMaterials';
import { SECTOR_POOLED_LIGHTS } from '../src/render/environment/EnvironmentLightingRegistry';
import { createFacilityMaterials } from '../src/render/environment/FacilityMaterials';
import { createFacilityTextures } from '../src/render/environment/FacilityTextures';
import { PhysicalSystemsVisuals } from '../src/render/environment/PhysicalSystemsVisuals';
import { RecoveryStationVisuals } from '../src/render/environment/RecoveryStationVisuals';
import { UnrenderPowerStationVisuals } from '../src/render/environment/UnrenderPowerStationVisuals';
import { RendererDeviceViewmodel } from '../src/render/RendererDeviceViewmodel';
import { SceneManager } from '../src/render/SceneManager';
import type { GraphicsSettingsSnapshot } from '../src/ui/UITypes';
import { AmmoSupplyVisuals } from '../src/weapons/AmmoSupplyVisuals';
import { PHYSICAL_TERMINAL_DEFINITIONS } from '../src/world/PhysicalSystemsManager';
import { createWorldLayout } from '../src/world/WorldLayout';
import { WorldRegionRegistry } from '../src/world/WorldRegionRegistry';

function stubCanvasEnvironment(): void {
  const ctx = {
    fillStyle: '#000000',
    strokeStyle: '#000000',
    lineWidth: 1,
    font: '12px monospace',
    textAlign: 'left',
    textBaseline: 'middle',
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    closePath: vi.fn(),
    stroke: vi.fn(),
    fill: vi.fn(),
    fillText: vi.fn(),
  } as unknown as CanvasRenderingContext2D;

  vi.stubGlobal('document', {
    createElement: (tag: string) =>
      tag === 'canvas'
        ? {
            width: 512,
            height: 256,
            getContext: () => ctx,
          }
        : {},
  });
}

const ULTRA_GRAPHICS: GraphicsSettingsSnapshot = {
  preset: 'ULTRA',
  renderScale: 1.0,
  shadowsEnabled: true,
  shadowMapSize: 2048,
  particleDensity: 1.25,
  effectsQuality: 'HIGH',
  fov: 75,
  showPerformanceStats: false,
};

const HIGH_GRAPHICS: GraphicsSettingsSnapshot = {
  preset: 'HIGH',
  renderScale: 1.0,
  shadowsEnabled: true,
  shadowMapSize: 1024,
  particleDensity: 1.0,
  effectsQuality: 'HIGH',
  fov: 75,
  showPerformanceStats: false,
};

describe('Phase 30 — Rendering, Animation & Visual Fidelity Overhaul', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('prevents CombatEffectsManager ULTRA particleDensity crash and enforces frame-1 scale and reduced-flash parity', () => {
    const effects = new CombatEffectsManager();
    effects.applyGraphicsSettings(ULTRA_GRAPHICS);

    // ULTRA preset (1.25 -> 10 shards) previously crashed with out-of-bounds TypeError
    expect(() => effects.spawnTargetFragmentation({ x: 1, y: 2, z: -3 })).not.toThrow();
    expect(effects.group.children.length).toBe(32);

    // Frame-1 burst scale matches update() curve (baseScale * 0.75) and reducedScreenFlash scales spawn opacity by 0.55
    effects.setReducedScreenFlash(false);
    effects.spawnImpact({ x: 0, y: 1, z: -2 }, 'NORMAL_HIT');
    const firstBurst = effects.group.children[4] as THREE.Mesh;
    const normalOpacity = (firstBurst.material as THREE.MeshBasicMaterial).opacity;
    expect(firstBurst.scale.x).toBeCloseTo(0.85 * 0.75, 4);

    effects.setReducedScreenFlash(true);
    effects.spawnImpact({ x: 2, y: 1, z: -2 }, 'NORMAL_HIT');
    const secondBurst = effects.group.children[5] as THREE.Mesh;
    const reducedOpacity = (secondBurst.material as THREE.MeshBasicMaterial).opacity;
    expect(reducedOpacity).toBeCloseTo(normalOpacity * 0.55, 4);

    effects.dispose();
  });

  it('eliminates walkable floor-on-floor Z-fighting across all 5 sectors, seals PARADOX->AXON gap, and fixes Structural Foundry bounds & Awakening lighting', () => {
    stubCanvasEnvironment();
    const bundle = createWorldLayout();

    // 1. Zero XZ area overlap between any two walkable Y=0 floor slabs
    const walkableFloors = bundle.layout.boxes.filter(
      (b) => b.material === 'floor' && Math.abs(b.center.y + b.size.y * 0.5) < 0.05,
    );
    expect(walkableFloors.length).toBeGreaterThanOrEqual(9);

    for (let i = 0; i < walkableFloors.length; i++) {
      const a = walkableFloors[i]!;
      const aMinX = a.center.x - a.size.x * 0.5;
      const aMaxX = a.center.x + a.size.x * 0.5;
      const aMinZ = a.center.z - a.size.z * 0.5;
      const aMaxZ = a.center.z + a.size.z * 0.5;

      for (let j = i + 1; j < walkableFloors.length; j++) {
        const b = walkableFloors[j]!;
        const bMinX = b.center.x - b.size.x * 0.5;
        const bMaxX = b.center.x + b.size.x * 0.5;
        const bMinZ = b.center.z - b.size.z * 0.5;
        const bMaxZ = b.center.z + b.size.z * 0.5;

        const overlapX = Math.min(aMaxX, bMaxX) - Math.max(aMinX, bMinX);
        const overlapZ = Math.min(aMaxZ, bMaxZ) - Math.max(aMinZ, bMinZ);
        expect(
          overlapX > 0.01 && overlapZ > 0.01,
          `Walkable floor overlap detected between ${a.id} and ${b.id}`,
        ).toBe(false);
      }
    }

    // 2. Continuous spine floor coverage across PARADOX -> AXON threshold (z = -139.25)
    const coversParadoxAxonThreshold = walkableFloors.some((b) => {
      const minX = b.center.x - b.size.x * 0.5;
      const maxX = b.center.x + b.size.x * 0.5;
      const minZ = b.center.z - b.size.z * 0.5;
      const maxZ = b.center.z + b.size.z * 0.5;
      return minX <= 0 && maxX >= 0 && minZ <= -139.25 && maxZ >= -139.25;
    });
    expect(coversParadoxAxonThreshold).toBe(true);

    // 3. Structural Foundry interior at z = -54.75 resolves strictly to structural-sector
    const regionRegistry = new WorldRegionRegistry(bundle.regions);
    const snap = regionRegistry.updatePlayerPosition({ x: 16.0, y: 0.9, z: -54.75 });
    expect(snap.activeRegionId).toBe('structural-sector');

    // 4. All Awakening pooled PointLights reside within Awakening Sector (z > 20)
    for (const light of SECTOR_POOLED_LIGHTS['awakening-sector']) {
      expect(light.position.z).toBeGreaterThan(20);
    }

    // 5. Sector architectural ceiling decks & signage cull cleanly per region
    const facility = buildAetherionFacility(bundle.layout, bundle);
    const axonCeiling = facility.root.getObjectByName('aetherion-ceiling-axon')!;
    const awakeningSign = facility.root.getObjectByName('sign-awakening-cell')!;
    expect(axonCeiling).toBeDefined();
    expect(awakeningSign).toBeDefined();

    facility.setVisibleRegions?.(new Set(['awakening-sector']));
    expect(axonCeiling.visible).toBe(false);
    expect(awakeningSign.visible).toBe(true);

    facility.setVisibleRegions?.(new Set(['central-core-sector']));
    expect(axonCeiling.visible).toBe(true);
    expect(awakeningSign.visible).toBe(false);

    facility.dispose();
  });

  it('enforces Diagnostic transparency depthWrite, polygonOffset, region re-entry outline restoration, and concrete bump mapping', () => {
    stubCanvasEnvironment();
    const diag = createDiagnosticMaterials();

    // Transparent diagnostic wireframes/fills/lines must not write depth
    expect(diag.wireframeCyan.depthWrite).toBe(false);
    expect(diag.wireframeBlue.depthWrite).toBe(false);
    expect(diag.hiddenStructureFill.depthWrite).toBe(false);
    expect(diag.inactivePlatformFill.depthWrite).toBe(false);
    expect(diag.outlineCyan.depthWrite).toBe(false);
    expect(diag.outlineViolet.depthWrite).toBe(false);
    expect(diag.amberMarkerLine.depthWrite).toBe(false);

    // Base diagnostic surfaces use polygonOffset to prevent outline Z-fighting
    expect(diag.darkFloor.polygonOffset).toBe(true);
    expect(diag.darkSurface.polygonOffset).toBe(true);
    expect(diag.darkPlatform.polygonOffset).toBe(true);
    diag.dispose();

    // Concrete surfaces use dedicated concreteBump distinct from ceramic wallPanelBump
    const textures = createFacilityTextures();
    const materials = createFacilityMaterials(textures);
    expect(materials.wallIndustrialConcrete.bumpMap).toBe(textures.concreteBump);
    expect(materials.floorConcrete.bumpMap).toBe(textures.concreteBump);
    expect(textures.concreteBump).not.toBe(textures.wallPanelBump);
    materials.dispose();
    textures.dispose();

    // Region hide/unhide via RealityRenderRegistry preserves Diagnostic outline visibility
    const registry = new RealityRenderRegistry();
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const mat = new THREE.MeshStandardMaterial();
    const diagMat = new THREE.MeshStandardMaterial();
    const lineMat = new THREE.LineBasicMaterial({ transparent: true, depthWrite: false });
    const mesh = new THREE.Mesh(geo, mat);
    const outline = new THREE.LineSegments(new THREE.EdgesGeometry(geo), lineMat);
    mesh.add(outline);

    registry.register({
      id: 'test-region-mesh',
      object: mesh,
      visibility: 'BOTH',
      diagnosticMaterial: diagMat,
      diagnosticOutline: outline,
    });
    registry.applyMode('DIAGNOSTIC');
    expect(outline.visible).toBe(true);

    registry.setObjectRegionHidden(mesh, true);
    expect(mesh.visible).toBe(false);
    expect(outline.visible).toBe(false);

    registry.setObjectRegionHidden(mesh, false);
    expect(mesh.visible).toBe(true);
    expect(outline.visible).toBe(true);

    geo.dispose();
    mat.dispose();
    diagMat.dispose();
    lineMat.dispose();
    (outline.geometry as THREE.BufferGeometry).dispose();
  });

  it('preserves aim FOV across graphics updates, cross-fades sector lighting smoothly, adapts portrait viewmodel FOV, and interpolates landing compression', async () => {
    stubCanvasEnvironment();
    const sceneManager = new SceneManager();

    // Aim FOV preservation across applyGraphicsSettings and setReducedMotion
    sceneManager.setAimFovDelta(-14);
    sceneManager.update(0.5);
    const fovBefore = sceneManager.camera.fov;
    expect(fovBefore).toBeLessThan(70);

    sceneManager.applyGraphicsSettings(HIGH_GRAPHICS);
    sceneManager.update(0.016);
    expect(sceneManager.camera.fov).toBeCloseTo(fovBefore, 0);

    sceneManager.setReducedMotion(true);
    sceneManager.update(0.016);
    expect(sceneManager.camera.fov).toBeCloseTo(fovBefore, 0);
    sceneManager.setReducedMotion(false);

    // Smooth lighting cross-fade (immediate = false) vs instant snap (immediate = true)
    sceneManager.applyRegionLightingProfile('awakening-sector', 'RENDERED', true);
    const startBgHex = (sceneManager.scene.background as THREE.Color).getHex();
    sceneManager.applyRegionLightingProfile('structural-sector', 'RENDERED', false);
    // Should NOT snap immediately on frame 0
    expect((sceneManager.scene.background as THREE.Color).getHex()).toBe(startBgHex);
    for (let i = 0; i < 40; i++) {
      sceneManager.update(0.05);
    }
    expect((sceneManager.scene.background as THREE.Color).getHex()).not.toBe(startBgHex);

    sceneManager.resetTransientEffects();
    expect(sceneManager.camera.fov).toBeCloseTo(75, 1);
    sceneManager.dispose();

    // Viewmodel portrait aspect FOV adaptation + separated AK-47 reticle Z
    const viewmodel = new RendererDeviceViewmodel();
    viewmodel.setAspect(1600, 900);
    const landscapeFov = viewmodel.camera.fov;
    viewmodel.setAspect(450, 900);
    expect(viewmodel.camera.fov).toBeGreaterThan(landscapeFov);

    const scopeCrosshairs: THREE.Mesh[] = [];
    viewmodel.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.geometry instanceof THREE.BoxGeometry) {
        if (Math.abs(obj.position.z - 0.0925) < 0.004) {
          scopeCrosshairs.push(obj);
        }
      }
    });
    expect(scopeCrosshairs.length).toBeGreaterThanOrEqual(2);
    expect(Math.abs(scopeCrosshairs[0]!.position.z - scopeCrosshairs[1]!.position.z)).toBeGreaterThan(
      0.0005,
    );
    viewmodel.dispose();

    // PlayerController sub-step landing compression interpolation
    const physics = new PhysicsWorld();
    await physics.init({ x: 0, y: 0.9, z: 0 });
    physics.addStaticLayout({
      boxes: [{ id: 'floor', center: { x: 0, y: -0.5, z: 0 }, size: { x: 20, y: 1, z: 20 }, material: 'floor' }],
      realityBoxes: [],
      kinematicBoxes: [],
      anchorMarkers: [],
      spawnPoint: { x: 0, y: 0.9, z: 0 },
      spawnYawRad: 0,
    });
    const controller = new PlayerController(physics);
    controller.requestJump(true);
    let sawInterpolatedDiff = false;
    for (let i = 0; i < 90; i++) {
      controller.step(1 / 60, { forward: 0, right: 0 }, false);
      const a0 = controller.getInterpolatedLandingCompression(0);
      const aHalf = controller.getInterpolatedLandingCompression(0.5);
      const a1 = controller.getInterpolatedLandingCompression(1);
      if (Math.abs(a1 - a0) > 1e-4) {
        expect(aHalf).toBeCloseTo((a0 + a1) * 0.5, 5);
        sawInterpolatedDiff = true;
        break;
      }
    }
    expect(sawInterpolatedDiff).toBe(true);
    physics.dispose();
  });

  it('interpolates 30 Hz enemies monotonically, prevents spawn-origin streaks, interpolates projectiles, and disposes per-enemy GPU assets', async () => {
    const physics = new PhysicsWorld();
    await physics.init({ x: 0, y: 0.9, z: 6 });
    physics.addStaticLayout({
      boxes: [{ id: 'floor', center: { x: 0, y: -0.5, z: 0 }, size: { x: 40, y: 1, z: 40 }, material: 'floor' }],
      realityBoxes: [],
      kinematicBoxes: [],
      anchorMarkers: [],
      spawnPoint: { x: 0, y: 0.9, z: 6 },
      spawnYawRad: 0,
    });
    const bus = new TypedEventBus<EngineEventMap>();
    const combat = new CombatSystem(physics, { eventBus: bus });
    const projectiles = new EnemyProjectileManager();
    const visualFactory = new EnemyVisualFactory();
    const enemyManager = new EnemyManager({
      physics,
      combatSystem: combat,
      projectiles,
      visualFactory,
      eventBus: bus,
    });

    const spawnPos = { x: 4, y: 1.45, z: -6 };
    const enemy = enemyManager.spawnEnemy({
      id: 'test-drone-01',
      classId: 'FRAGMENT',
      encounterId: 'enc-test',
      spawnPosition: spawnPos,
      initialYaw: 0,
      patrolWaypoints: [spawnPos, { x: 8, y: 1.45, z: -6 }],
      navigationNodes: [],
    });
    expect(enemy).not.toBeNull();

    // Frame 1 at alpha = 0 must NOT streak from (0, 0, 0)
    enemyManager.updateVisuals(1 / 60, 'RENDERED', 0);
    const root = visualFactory.group.children[0]!;
    expect(root).toBeDefined();
    expect(root.position.x).toBeCloseTo(spawnPos.x, 3);
    expect(root.position.z).toBeCloseTo(spawnPos.z, 3);

    // Step 2 fixed ticks (60 Hz) to cross one 30 Hz AI tick, then verify monotonic interpolation
    enemyManager.updateFixed(1 / 60, { x: 0, y: 1.6, z: 6 }, { x: 0, y: 0.9, z: 6 }, 'RENDERED', true);
    enemyManager.updateFixed(1 / 60, { x: 0, y: 1.6, z: 6 }, { x: 0, y: 0.9, z: 6 }, 'RENDERED', true);
    enemyManager.updateVisuals(1 / 60, 'RENDERED', 0.25);
    const x1 = root.position.x;
    enemyManager.updateFixed(1 / 60, { x: 0, y: 1.6, z: 6 }, { x: 0, y: 0.9, z: 6 }, 'RENDERED', true);
    enemyManager.updateVisuals(1 / 60, 'RENDERED', 0.25);
    const x2 = root.position.x;
    // Across the intermediate 60 Hz tick, x2 must progress smoothly rather than snapping backward
    expect(x2).toBeGreaterThanOrEqual(x1 - 1e-4);

    // Projectile interpolation & depthWrite === false
    projectiles.spawn({
      ownerId: 'test-drone-01',
      origin: { x: 0, y: 1.5, z: -5 },
      target: { x: 0, y: 1.5, z: 5 },
      speed: 12,
      damage: 5,
      radius: 0.14,
      lifetime: 2,
    });
    projectiles.update(1 / 60, physics, combat, 'RENDERED');
    const projMesh = projectiles.group.children[0] as THREE.Mesh;
    expect((projMesh.material as THREE.MeshBasicMaterial).depthWrite).toBe(false);
    const zFull = projMesh.position.z;
    projectiles.syncInterpolatedVisuals(0.5);
    const zMid = projMesh.position.z;
    expect(zMid).toBeLessThan(zFull);
    expect(zMid).toBeGreaterThan(-5);

    // Removing enemy disposes its root cleanly from EnemyVisualFactory
    expect(enemyManager.removeEnemy('test-drone-01')).toBe(true);
    expect(visualFactory.group.children.length).toBe(0);

    enemyManager.dispose();
    visualFactory.dispose();
    projectiles.dispose();
    combat.dispose();
    physics.dispose();
  });

  it('cancels stale anchor & arena moves on state/config reset and retracts Causality backup piston on Outcome B -> A', () => {
    const positions = new Map<string, { x: number; y: number; z: number }>();
    positions.set('block-a', { x: 0, y: 1, z: 0 });
    const mockPhysics = {
      wouldColliderEmbedPlayer: () => false,
      setAnchorColliderActivated: vi.fn(),
      setColliderUnlocked: vi.fn(),
      moveKinematicBoxSafely: (id: string, pos: { x: number; y: number; z: number }) => {
        positions.set(id, { ...pos });
        return { moved: true, position: { ...pos } };
      },
      setKinematicBoxPosition: (id: string, pos: { x: number; y: number; z: number }) => {
        positions.set(id, { ...pos });
      },
      isBoxFreeInWorld: () => true,
    };
    const visualPositions = new Map<string, { x: number; y: number; z: number }>();
    const mockVisuals = {
      setObjectMaterialized: vi.fn(),
      setObjectUnlocked: vi.fn(),
      setObjectPosition: (id: string, pos: { x: number; y: number; z: number }) => {
        visualPositions.set(id, { ...pos });
      },
      setAnchorVisualState: vi.fn(),
    };

    // 1. AnchorActionExecutor cancelTranslation via GeometryAnchorManager.setAnchorState
    const executor = new AnchorActionExecutor(mockPhysics, mockVisuals);
    const anchorMgr = new GeometryAnchorManager(executor, mockVisuals);
    anchorMgr.registerAll([
      {
        id: 'test-anchor',
        displayName: 'Test Anchor',
        position: { x: 0, y: 1, z: 0 },
        interactionRange: 4,
        interactionRadius: 0.7,
        targetIds: ['block-a'],
        requiredReality: 'DIAGNOSTIC',
        action: {
          type: 'TRANSLATE',
          targetIds: ['block-a'],
          startPosition: { x: 0, y: 1, z: 0 },
          endPosition: { x: 5, y: 1, z: 0 },
          durationSeconds: 1.0,
        },
        resettable: true,
      },
    ]);
    expect(anchorMgr.activate('test-anchor', 'DIAGNOSTIC').activated).toBe(true);
    anchorMgr.update(0.2);
    expect(executor.hasActiveTranslation('test-anchor')).toBe(true);

    // Simulating checkpoint restore resetting state cancels the in-flight translation
    anchorMgr.setAnchorState('test-anchor', 'AVAILABLE');
    expect(executor.hasActiveTranslation('test-anchor')).toBe(false);

    // 2. ArenaReconstructionController clears stale activeMoves in applyConfiguration & interpolates
    const arenaReg = new ArenaConfigurationRegistry();
    arenaReg.registerStructures([
      {
        id: 'block-a',
        kind: 'KINEMATIC',
        size: { x: 2, y: 2, z: 2 },
        initialPosition: { x: 0, y: 1, z: 0 },
        presets: {
          initial: { x: 0, y: 1, z: 0 },
          shifted: { x: 6, y: 1, z: 0 },
        },
        defaultDurationSeconds: 1.0,
        collisionPolicy: 'ALWAYS',
        visibilityPolicy: 'BOTH',
      },
    ]);
    arenaReg.registerConfigurations([
      {
        id: 'cfg-initial',
        displayName: 'Initial',
        structurePresets: { 'block-a': 'initial' },
        materializedIds: [],
        retractedIds: [],
        unlockedBarrierIds: [],
        lockedBarrierIds: [],
        unlockAnchorIds: [],
        safeRegions: [],
      },
    ]);
    const arenaCtrl = new ArenaReconstructionController(
      'test-arena',
      'mason',
      arenaReg,
      mockPhysics,
      mockVisuals,
    );
    arenaCtrl.requestTranslate({
      structureId: 'block-a',
      targetPosition: { x: 6, y: 1, z: 0 },
      durationSeconds: 1.0,
    });
    arenaCtrl.update(0.25, true);
    expect(arenaCtrl.hasActiveTransformations).toBe(true);
    const posAtFull = visualPositions.get('block-a')!.x;
    arenaCtrl.syncInterpolatedVisuals(0.5);
    expect(visualPositions.get('block-a')!.x).toBeLessThan(posAtFull);

    // applyConfiguration clears activeMoves so subsequent update() won't overwrite snapped preset
    arenaCtrl.applyConfiguration('cfg-initial');
    expect(arenaCtrl.hasActiveTransformations).toBe(false);
    arenaCtrl.update(0.25, true);
    expect(positions.get('block-a')!.x).toBeCloseTo(0, 4);

    // 3. CausalityController retracts causality-backup-piston on Outcome B -> Outcome A
    const bus = new TypedEventBus<EngineEventMap>();
    const cVisuals = new CausalityVisualController();
    const causality = new CausalityController({
      physics: mockPhysics,
      eventBus: bus,
      visualDriver: cVisuals,
      objectDriver: mockVisuals,
    });
    const terminalCam = { position: { x: 7.4, y: 1.6, z: -59.5 }, yaw: 0, pitch: -0.2 };
    causality.updateTarget(terminalCam, 'RENDERED', true, false);
    // Outcome B: isolate faulty main circuit -> deploys backup piston to active
    expect(causality.activatePowerDistribution('RENDERED', true, false).triggered).toBe(true);
    for (let i = 0; i < 40; i++) causality.update(0.05);
    expect(positions.get('causality-backup-piston')?.y).toBeCloseTo(
      CAUSALITY_PISTON_POSITIONS.active.y,
      2,
    );

    // Repair circuit in Diagnostic and reactivate terminal -> Outcome A retracts backup piston
    bus.emit('anchor:actionCompleted', {
      anchorId: CAUSALITY_CIRCUIT_ANCHOR_ID,
      actionType: 'MATERIALIZE',
      targetIds: ['structural-causality-conduit-link'],
    });
    causality.updateTarget(terminalCam, 'RENDERED', true, false);
    expect(causality.activatePowerDistribution('RENDERED', true, false).triggered).toBe(true);
    for (let i = 0; i < 40; i++) causality.update(0.05);
    expect(positions.get('causality-backup-piston')?.y).toBeCloseTo(
      CAUSALITY_PISTON_POSITIONS.stowed.y,
      2,
    );

    cVisuals.syncState(causality.getSnapshot(), 'RENDERED');
    cVisuals.dispose();
  });

  it('fixes boss ring axes, defeated weak-point hiding, Mason Diagnostic registration, archive beacon init, and station visual polish', () => {
    // 1. GuardianCoreManager rotates horizontal halo around Y (not Z)
    const coreMgr = new GuardianCoreManager();
    coreMgr.makeCoreAvailable({
      coreId: 'sentinel-core',
      displayName: 'SENTINEL CORE',
      bossId: 'sentinel',
      position: { x: 0, y: 1.4, z: -40 },
    });
    coreMgr.updateVisuals(0.5);
    const haloMesh = coreMgr.group.children[1] as THREE.Mesh;
    expect(haloMesh.rotation.y).not.toBe(0);
    expect(haloMesh.rotation.z).toBe(0);
    coreMgr.dispose();

    // 2. AxonFinalSequence rotates ring around Y and dims immediately on COMPLETED
    const mockPhysics = {
      castWorldRay: () => null,
    };
    const finalSeq = new AxonFinalSequence(mockPhysics);
    const prereq = {
      isPhaseFour: true,
      hasAllThreeCores: true,
      isAllSynchronized: true,
      coreExposed: true,
      axonHealth: AXON_ABILITY_BALANCING.coreOverloadHealthThreshold,
      isPlaying: true,
      playerAlive: true,
    };
    finalSeq.updateEligibility(prereq);
    finalSeq.update(0.25, true, ['sentinel-core', 'mason-core', 'paradox-core'], () => {});
    const ringMesh = finalSeq.group.children[2] as THREE.Mesh;
    const ringMat = ringMesh.material as THREE.MeshBasicMaterial;
    expect(ringMat.depthWrite).toBe(false);
    expect(ringMesh.rotation.y).not.toBe(0);
    expect(ringMesh.rotation.z).toBe(0);

    // Trigger and complete final overload -> ring opacity dims immediately to 0.2 in same update()
    const termPos = finalSeq.terminalPos;
    const triggerRes = finalSeq.tryTrigger(
      { position: { x: termPos.x, y: termPos.y, z: termPos.z + 1.5 }, yaw: 0, pitch: 0 },
      'RENDERED',
      prereq,
    );
    expect(triggerRes.activated).toBe(true);
    finalSeq.update(5.0, true, ['sentinel-core', 'mason-core', 'paradox-core'], () => {});
    expect(finalSeq.state).toBe('COMPLETED');
    expect(ringMat.opacity).toBeCloseTo(0.2, 3);
    finalSeq.dispose();

    // 3. Boss visual factories: defeated weak-point hiding & Mason limb Diagnostic registration
    const registry = new RealityRenderRegistry();
    const sentinelFactory = new SentinelVisualFactory();
    const sentinel = sentinelFactory.createSentinelVisual({ x: 0, y: 2.35, z: -40 }, registry);
    sentinel.resetVisuals();
    sentinelFactory.dispose();

    const masonFactory = new MasonVisualFactory();
    masonFactory.createMasonVisual({ x: 0, y: 2.4, z: -78 }, registry);
    registry.applyMode('DIAGNOSTIC');
    const masonRoot = masonFactory.group.getObjectByName('mason-boss-root')!;
    expect(masonRoot.getObjectByName('mason-body-rig')).toBeDefined();
    masonFactory.dispose();

    const paradoxFactory = new ParadoxVisualFactory();
    const paradox = paradoxFactory.createParadoxVisual({ x: 0, y: 2.6, z: -117 }, registry);
    paradox.setDefeated(true);
    registry.applyMode('DIAGNOSTIC');
    const paradoxWp = paradoxFactory.group.getObjectByName('paradox-weak-point')!;
    expect(paradoxWp.visible).toBe(false);
    paradox.resetVisuals();
    registry.applyMode('DIAGNOSTIC');
    expect(paradoxWp.visible).toBe(true);
    paradoxFactory.dispose();

    const axonFactory = new AxonVisualFactory();
    const axon = axonFactory.createAxonVisual({ x: 0, y: 2.8, z: -161 }, registry);
    axon.setDefeated(true);
    registry.applyMode('DIAGNOSTIC');
    const axonWp = axonFactory.group.getObjectByName('axon-weak-point')!;
    expect(axonWp.visible).toBe(false);
    axon.resetVisuals();
    registry.applyMode('DIAGNOSTIC');
    expect(axonWp.visible).toBe(true);
    axonFactory.dispose();

    // 4. ArchiveBeaconRenderer initializes DIAGNOSTIC-only beacons hidden in RENDERED mode
    const scene = new THREE.Scene();
    const diagArchive = RESEARCH_ARCHIVE_DEFINITIONS.find((e) => e.requiredReality === 'DIAGNOSTIC')!;
    expect(diagArchive).toBeDefined();
    const beaconRenderer = new ArchiveBeaconRenderer(scene, [diagArchive]);
    const beaconGroup = scene.getObjectByName('research-archive-beacons')!;
    expect(beaconGroup.children[0]!.visible).toBe(false);
    beaconRenderer.reset();
    beaconRenderer.dispose();

    // 5. Station visuals: armory AK-47 clears deck, offline state, and clean reset/dispose
    const recVisuals = new RecoveryStationVisuals(
      [
        {
          id: 'rec-1',
          displayName: 'Med Bay',
          regionId: 'research-sector',
          position: { x: 0, y: 0, z: 0 },
          facingYawRad: 0,
          interactionRadius: 3,
        },
      ],
      registry,
    );
    recVisuals.reset();
    recVisuals.dispose();

    const unrenderVisuals = new UnrenderPowerStationVisuals(
      UNRENDER_POWER_STATION_DEFINITIONS,
      registry,
    );
    const realityMgr = new RealityManager({ canSwitch: () => true });
    const unrenderCtrl = new UnrenderController({ realityManager: realityMgr });
    unrenderVisuals.update(0.1, unrenderCtrl.getSnapshot(), false, () => false);
    unrenderVisuals.reset();
    unrenderVisuals.dispose();

    const ammoVisuals = new AmmoSupplyVisuals([], {
      id: 'armory-ak47',
      weaponId: 'aether-ak47',
      displayName: 'AK-47 Display',
      regionId: 'research-sector',
      position: { x: 0, y: 0, z: -40 },
      facingYawRad: 0,
      interactionRadius: 3,
    });
    const armoryGroup = ammoVisuals.group.getObjectByName('armory-ak47')!;
    const rifleRig = armoryGroup.children[armoryGroup.children.length - 1]!;
    expect(rifleRig.position.y).toBeGreaterThanOrEqual(1.25);
    ammoVisuals.reset();
    ammoVisuals.dispose();

    const physVisuals = new PhysicalSystemsVisuals(PHYSICAL_TERMINAL_DEFINITIONS);
    physVisuals.update('DIAGNOSTIC', () => false);
    physVisuals.dispose();
  });
});
