import * as THREE from 'three';
import type { RealityRenderRegistry } from '../../reality/RealityRenderRegistry';
import type { WorldLayoutBundle } from '../../world/WorldLayout';
import type { DiagnosticMaterialPalette } from './DiagnosticMaterials';
import { buildSectorDecorativeProps, type PropFactoryHandle } from './EnvironmentPropFactory';
import { buildSectorSignage, type SignageFactoryHandle } from './EnvironmentSignageFactory';
import type { FacilityMaterialPalette } from './FacilityMaterials';
import type { GeometryTracker } from './ModularFacilityKit';

export interface SectorEnvironmentHandle {
  readonly propCount: number;
  readonly signCount: number;
  readonly structuralColumnCount: number;
  update(deltaSeconds: number): void;
  dispose(): void;
}

const SECTOR_RIB_POSITIONS: readonly { readonly x: number; readonly y: number; readonly z: number }[] = [
  // Awakening Sector framing columns
  { x: -19.4, y: 2.8, z: 22.0 },
  { x: -19.4, y: 2.8, z: 29.0 },
  { x: -19.4, y: 2.8, z: 36.0 },
  { x: 4.4, y: 2.8, z: 24.0 },
  { x: 4.4, y: 2.8, z: 30.0 },
  // East Structural Foundry framing columns
  { x: 7.5, y: 2.8, z: -54.8 },
  { x: 15.5, y: 2.8, z: -54.8 },
  { x: 23.5, y: 2.8, z: -54.8 },
  { x: 7.5, y: 2.8, z: -61.6 },
  { x: 15.5, y: 2.8, z: -61.6 },
  { x: 23.5, y: 2.8, z: -61.6 },
  // West Dimensional Research framing columns
  { x: -7.5, y: 2.8, z: -94.0 },
  { x: -15.5, y: 2.8, z: -94.0 },
  { x: -23.5, y: 2.8, z: -94.0 },
  { x: -7.5, y: 2.8, z: -100.8 },
  { x: -15.5, y: 2.8, z: -100.8 },
  { x: -23.5, y: 2.8, z: -100.8 },
  // East Core Access Atrium framing columns
  { x: 7.5, y: 2.8, z: -135.4 },
  { x: 15.5, y: 2.8, z: -135.4 },
  { x: 23.5, y: 2.8, z: -135.4 },
  { x: 7.5, y: 2.8, z: -142.2 },
  { x: 15.5, y: 2.8, z: -142.2 },
  { x: 23.5, y: 2.8, z: -142.2 },
];

/**
 * Coordinates instanced architectural framing columns, sector decorative props,
 * sector zone perimeter markings, and directional CanvasTexture signage across all
 * five AETHERION chapters.
 */
export function buildSectorEnvironment(
  root: THREE.Group,
  worldBundle: WorldLayoutBundle,
  materials: FacilityMaterialPalette,
  diagnosticMaterials: DiagnosticMaterialPalette,
  tracker: GeometryTracker,
  realityRegistry: RealityRenderRegistry,
): SectorEnvironmentHandle {
  // 1. Instanced perimeter structural columns along expansion wings
  const colGeo = tracker.trackGeometry(new THREE.BoxGeometry(0.45, 5.6, 0.45));
  const instancedCols = new THREE.InstancedMesh(
    colGeo,
    materials.darkStructuralBeam,
    SECTOR_RIB_POSITIONS.length,
  );
  instancedCols.name = 'aetherion-sector-structural-columns';
  instancedCols.castShadow = false;
  instancedCols.receiveShadow = true;

  const dummy = new THREE.Object3D();
  for (let i = 0; i < SECTOR_RIB_POSITIONS.length; i++) {
    const pos = SECTOR_RIB_POSITIONS[i]!;
    dummy.position.set(pos.x, pos.y, pos.z);
    dummy.updateMatrix();
    instancedCols.setMatrixAt(i, dummy.matrix);
  }
  instancedCols.instanceMatrix.needsUpdate = true;
  root.add(instancedCols);
  realityRegistry.register({
    object: instancedCols,
    visibility: 'BOTH',
    diagnosticMaterial: diagnosticMaterials.darkSurface,
  });

  // 2. Expansion wing floor zone perimeter markings
  const wingZones = [
    { name: 'aetherion-awakening-sector-zone', x: -7.5, z: 31.0, w: 24.5, d: 19.5, mat: diagnosticMaterials.outlineCyan },
    { name: 'aetherion-structural-foundry-zone', x: 15.6, z: -58.2, w: 23.0, d: 7.4, mat: diagnosticMaterials.amberMarkerLine },
    { name: 'aetherion-dimensional-wing-zone', x: -15.6, z: -97.4, w: 23.0, d: 7.4, mat: diagnosticMaterials.outlineViolet },
    { name: 'aetherion-core-atrium-zone', x: 15.6, z: -138.8, w: 23.0, d: 7.4, mat: diagnosticMaterials.outlineCyan },
  ] as const;

  for (const wz of wingZones) {
    const borderGeo = tracker.trackGeometry(new THREE.EdgesGeometry(new THREE.BoxGeometry(wz.w, 0.012, wz.d)));
    const borderMesh = new THREE.LineSegments(borderGeo, wz.mat);
    borderMesh.name = wz.name;
    borderMesh.position.set(wz.x, 0.01, wz.z);
    root.add(borderMesh);
    realityRegistry.register({ object: borderMesh, visibility: 'BOTH' });
  }

  // 3. Instanced sector decorative props (floating shards, workstations, racks, pylons)
  const propHandle: PropFactoryHandle = buildSectorDecorativeProps(
    root,
    worldBundle.decorativeProps,
    materials,
    diagnosticMaterials,
    tracker,
    realityRegistry,
  );

  // 4. Crisp directional signage for sectors & guardian chambers
  const signHandle: SignageFactoryHandle = buildSectorSignage(
    root,
    worldBundle.signage,
    materials,
    diagnosticMaterials,
    tracker,
    realityRegistry,
  );

  // 5. Phase 14 lightweight animated kinetic landmarks (zero colliders/physics impact)
  const landmarkRingGeo = tracker.trackGeometry(new THREE.TorusGeometry(1.65, 0.045, 8, 28));
  const landmarkCoreGeo = tracker.trackGeometry(new THREE.OctahedronGeometry(0.28, 0));
  const animatedLandmarks: Array<{
    ring: THREE.Mesh;
    core: THREE.Mesh;
    baseY: number;
    spinSpeed: number;
    phaseOffset: number;
  }> = [];

  const landmarkSpecs = [
    { name: 'kinetic-awakening-halo', x: -7.5, y: 4.55, z: 31.0, mat: materials.emissiveCyan, speed: 0.55 },
    { name: 'kinetic-foundry-rotor', x: 15.6, y: 4.65, z: -58.2, mat: materials.emissiveAmber, speed: -0.72 },
    { name: 'kinetic-dimensional-ring', x: -15.6, y: 4.65, z: -97.4, mat: materials.emissiveBlue, speed: 0.95 },
    { name: 'kinetic-core-crown', x: 0, y: 5.55, z: -161.0, mat: materials.emissiveCyan, speed: 0.68 },
  ] as const;

  for (let i = 0; i < landmarkSpecs.length; i++) {
    const spec = landmarkSpecs[i]!;
    const ring = new THREE.Mesh(landmarkRingGeo, spec.mat);
    ring.name = spec.name;
    ring.position.set(spec.x, spec.y, spec.z);
    ring.rotation.x = Math.PI * 0.42;
    root.add(ring);

    const core = new THREE.Mesh(landmarkCoreGeo, spec.mat);
    core.position.set(spec.x, spec.y, spec.z);
    root.add(core);

    realityRegistry.register({
      object: ring,
      visibility: 'BOTH',
      diagnosticMaterial: diagnosticMaterials.amberMarkerCore,
    });
    realityRegistry.register({
      object: core,
      visibility: 'BOTH',
      diagnosticMaterial: diagnosticMaterials.amberMarkerCore,
    });

    animatedLandmarks.push({
      ring,
      core,
      baseY: spec.y,
      spinSpeed: spec.speed,
      phaseOffset: i * 1.35,
    });
  }

  let envTime = 0;

  return {
    propCount: propHandle.propCount + animatedLandmarks.length * 2,
    signCount: signHandle.signCount,
    structuralColumnCount: SECTOR_RIB_POSITIONS.length,
    update(deltaSeconds: number): void {
      propHandle.update(deltaSeconds);
      const dt = Math.min(0.1, Math.max(0, deltaSeconds));
      envTime += dt;
      for (const lm of animatedLandmarks) {
        lm.ring.rotation.z += lm.spinSpeed * dt;
        lm.ring.rotation.y += lm.spinSpeed * 0.4 * dt;
        lm.core.rotation.y -= lm.spinSpeed * 1.4 * dt;
        lm.core.position.y = lm.baseY + Math.sin(envTime * 1.8 + lm.phaseOffset) * 0.14;
      }
      materials.emissiveCyan.emissiveIntensity = 1.38 + Math.sin(envTime * 2.0) * 0.14;
      materials.emissiveAmber.emissiveIntensity = 1.28 + Math.cos(envTime * 1.7) * 0.14;
    },
    dispose(): void {
      instancedCols.dispose();
      propHandle.dispose();
      signHandle.dispose();
    },
  };
}
