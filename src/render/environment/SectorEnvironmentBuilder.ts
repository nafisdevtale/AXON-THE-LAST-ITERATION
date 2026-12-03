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
  setVisibleRegions?(visibleRegions: ReadonlySet<string>): void;
  dispose(): void;
}

interface SectorColumnSpec {
  readonly regionId: string;
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

const SECTOR_RIB_POSITIONS: readonly SectorColumnSpec[] = [
  // Awakening Sector framing columns (flush against east/west perimeter walls)
  { regionId: 'awakening-sector', x: -19.75, y: 2.8, z: 22.0 },
  { regionId: 'awakening-sector', x: -19.75, y: 2.8, z: 29.0 },
  { regionId: 'awakening-sector', x: -19.75, y: 2.8, z: 36.0 },
  { regionId: 'awakening-sector', x: 4.75, y: 2.8, z: 24.0 },
  { regionId: 'awakening-sector', x: 4.75, y: 2.8, z: 30.0 },
  // East Structural Foundry framing columns (flush against north/south foundry walls)
  { regionId: 'structural-sector', x: 7.5, y: 2.8, z: -54.65 },
  { regionId: 'structural-sector', x: 15.5, y: 2.8, z: -54.65 },
  { regionId: 'structural-sector', x: 23.5, y: 2.8, z: -54.65 },
  { regionId: 'structural-sector', x: 7.5, y: 2.8, z: -61.75 },
  { regionId: 'structural-sector', x: 15.5, y: 2.8, z: -61.75 },
  { regionId: 'structural-sector', x: 23.5, y: 2.8, z: -61.75 },
  // West Dimensional Research framing columns (clear of paradox-wall-south-west at z = -101.0)
  { regionId: 'dimensional-sector', x: -7.5, y: 2.8, z: -93.85 },
  { regionId: 'dimensional-sector', x: -15.5, y: 2.8, z: -93.85 },
  { regionId: 'dimensional-sector', x: -23.5, y: 2.8, z: -93.85 },
  { regionId: 'dimensional-sector', x: -7.5, y: 2.8, z: -100.72 },
  { regionId: 'dimensional-sector', x: -15.5, y: 2.8, z: -100.72 },
  { regionId: 'dimensional-sector', x: -23.5, y: 2.8, z: -100.92 },
  // East Core Access Atrium framing columns (clear of axon-wall-south-east at z = -142.0)
  { regionId: 'central-core-sector', x: 7.5, y: 2.8, z: -135.25 },
  { regionId: 'central-core-sector', x: 15.5, y: 2.8, z: -135.25 },
  { regionId: 'central-core-sector', x: 23.5, y: 2.8, z: -135.25 },
  { regionId: 'central-core-sector', x: 7.5, y: 2.8, z: -141.75 },
  { regionId: 'central-core-sector', x: 15.5, y: 2.8, z: -141.75 },
  { regionId: 'central-core-sector', x: 23.5, y: 2.8, z: -142.35 },
];

interface SectorCeilingDeckSpec {
  readonly regionId: string;
  readonly name: string;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly w: number;
  readonly d: number;
}

const SECTOR_CEILING_DECKS: readonly SectorCeilingDeckSpec[] = [
  { regionId: 'awakening-sector', name: 'aetherion-ceiling-awakening', x: -7.5, y: 6.05, z: 31.0, w: 27.0, d: 22.0 },
  { regionId: 'research-sector', name: 'aetherion-ceiling-sentinel', x: 0, y: 6.05, z: -38.35, w: 32.0, d: 36.7 },
  { regionId: 'structural-sector', name: 'aetherion-ceiling-mason', x: 0, y: 6.05, z: -76.35, w: 32.0, d: 39.3 },
  { regionId: 'structural-sector', name: 'aetherion-ceiling-foundry', x: 22.3, y: 6.05, z: -58.2, w: 12.6, d: 9.6 },
  { regionId: 'dimensional-sector', name: 'aetherion-ceiling-paradox', x: 0, y: 6.05, z: -117.75, w: 32.0, d: 43.5 },
  { regionId: 'dimensional-sector', name: 'aetherion-ceiling-dim-wing', x: -22.3, y: 6.05, z: -97.4, w: 12.6, d: 9.6 },
  { regionId: 'central-core-sector', name: 'aetherion-ceiling-axon', x: 0, y: 6.05, z: -160.5, w: 37.0, d: 42.0 },
  { regionId: 'central-core-sector', name: 'aetherion-ceiling-core-atrium', x: 23.55, y: 6.05, z: -138.8, w: 10.1, d: 9.6 },
  { regionId: 'central-core-sector', name: 'aetherion-ceiling-core-bridge', x: 17.25, y: 6.05, z: -136.75, w: 2.5, d: 5.5 },
];

interface SectorOverheadTrussSpec {
  readonly regionId: string;
  readonly x: number;
  readonly z: number;
  readonly spanX: number;
}

const SECTOR_OVERHEAD_TRUSSES: readonly SectorOverheadTrussSpec[] = [
  // Awakening overhead steel ribs
  { regionId: 'awakening-sector', x: -7.5, z: 25.0, spanX: 25.0 },
  { regionId: 'awakening-sector', x: -7.5, z: 36.5, spanX: 25.0 },
  // SENTINEL chamber structural trusses
  { regionId: 'research-sector', x: 0, z: -28.0, spanX: 30.0 },
  { regionId: 'research-sector', x: 0, z: -38.5, spanX: 30.0 },
  { regionId: 'research-sector', x: 0, z: -49.0, spanX: 30.0 },
  // MASON chamber structural trusses
  { regionId: 'structural-sector', x: 0, z: -69.0, spanX: 30.0 },
  { regionId: 'structural-sector', x: 0, z: -78.0, spanX: 30.0 },
  { regionId: 'structural-sector', x: 0, z: -87.0, spanX: 30.0 },
  // PARADOX chamber structural trusses
  { regionId: 'dimensional-sector', x: 0, z: -108.0, spanX: 30.0 },
  { regionId: 'dimensional-sector', x: 0, z: -117.0, spanX: 30.0 },
  { regionId: 'dimensional-sector', x: 0, z: -126.0, spanX: 30.0 },
  // AXON central core chamber trusses
  { regionId: 'central-core-sector', x: 0, z: -150.0, spanX: 35.0 },
  { regionId: 'central-core-sector', x: 0, z: -161.0, spanX: 35.0 },
  { regionId: 'central-core-sector', x: 0, z: -172.0, spanX: 35.0 },
];

/**
 * Coordinates region-culled instanced architectural framing columns, overhead chamber
 * ceilings and structural trusses, grounded overhead skylight light-bay assemblies,
 * sector decorative props, Diagnostic-only zone perimeters, and directional CanvasTexture
 * signage across all five AETHERION sectors.
 *
 * Floating rotating neon rings and constant emissive pulsing have been removed in
 * favor of physically grounded industrial architecture.
 */
export function buildSectorEnvironment(
  root: THREE.Group,
  worldBundle: WorldLayoutBundle,
  materials: FacilityMaterialPalette,
  diagnosticMaterials: DiagnosticMaterialPalette,
  tracker: GeometryTracker,
  realityRegistry: RealityRenderRegistry,
): SectorEnvironmentHandle {
  const regionObjects = new Map<string, THREE.Object3D[]>();
  const regionGroups = new Map<string, THREE.Group[]>();
  const registerRegionObj = (regionId: string, obj: THREE.Object3D) => {
    const arr = regionObjects.get(regionId);
    if (arr) {
      arr.push(obj);
    } else {
      regionObjects.set(regionId, [obj]);
    }
  };
  const registerRegionGroup = (regionId: string, group: THREE.Group) => {
    const arr = regionGroups.get(regionId);
    if (arr) {
      arr.push(group);
    } else {
      regionGroups.set(regionId, [group]);
    }
  };

  // 1. Region-culled instanced perimeter structural columns along expansion wings
  const columnsGroup = new THREE.Group();
  columnsGroup.name = 'aetherion-sector-structural-columns';
  root.add(columnsGroup);
  const colGeo = tracker.trackGeometry(new THREE.BoxGeometry(0.45, 5.6, 0.45));
  const colsByRegion = new Map<string, SectorColumnSpec[]>();
  for (const col of SECTOR_RIB_POSITIONS) {
    const list = colsByRegion.get(col.regionId);
    if (list) {
      list.push(col);
    } else {
      colsByRegion.set(col.regionId, [col]);
    }
  }

  const instancedColBatches: THREE.InstancedMesh[] = [];
  const dummy = new THREE.Object3D();
  for (const [regionId, cols] of colsByRegion.entries()) {
    const instancedCols = new THREE.InstancedMesh(
      colGeo,
      materials.darkStructuralBeam,
      cols.length,
    );
    instancedCols.name = `aetherion-sector-structural-columns-${regionId}`;
    instancedCols.castShadow = true;
    instancedCols.receiveShadow = true;

    for (let i = 0; i < cols.length; i++) {
      const pos = cols[i]!;
      dummy.position.set(pos.x, pos.y, pos.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      instancedCols.setMatrixAt(i, dummy.matrix);
    }
    instancedCols.instanceMatrix.needsUpdate = true;
    instancedCols.computeBoundingSphere();
    instancedCols.matrixAutoUpdate = false;
    instancedCols.updateMatrix();
    columnsGroup.add(instancedCols);
    instancedColBatches.push(instancedCols);
    registerRegionObj(regionId, instancedCols);
    realityRegistry.register({
      object: instancedCols,
      visibility: 'BOTH',
      diagnosticMaterial: diagnosticMaterials.darkSurface,
    });
  }

  // 1b. Region-culled architectural ceiling decks and overhead structural trusses
  const unitCeilingGeo = tracker.trackGeometry(new THREE.BoxGeometry(1, 0.16, 1));
  for (const deck of SECTOR_CEILING_DECKS) {
    const mesh = new THREE.Mesh(unitCeilingGeo, materials.architecturalTrim);
    mesh.name = deck.name;
    mesh.position.set(deck.x, deck.y, deck.z);
    mesh.scale.set(deck.w, 1, deck.d);
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    root.add(mesh);
    registerRegionObj(deck.regionId, mesh);
    realityRegistry.register({
      object: mesh,
      visibility: 'BOTH',
      diagnosticMaterial: diagnosticMaterials.darkSurface,
    });
  }

  const unitTrussGeo = tracker.trackGeometry(new THREE.BoxGeometry(1, 0.28, 0.36));
  const trussesByRegion = new Map<string, SectorOverheadTrussSpec[]>();
  for (const truss of SECTOR_OVERHEAD_TRUSSES) {
    const list = trussesByRegion.get(truss.regionId);
    if (list) {
      list.push(truss);
    } else {
      trussesByRegion.set(truss.regionId, [truss]);
    }
  }
  const instancedTrussBatches: THREE.InstancedMesh[] = [];
  for (const [regionId, trusses] of trussesByRegion.entries()) {
    const instancedTruss = new THREE.InstancedMesh(
      unitTrussGeo,
      materials.darkStructuralBeam,
      trusses.length,
    );
    instancedTruss.name = `aetherion-sector-overhead-trusses-${regionId}`;
    instancedTruss.castShadow = false;
    instancedTruss.receiveShadow = false;
    for (let i = 0; i < trusses.length; i++) {
      const tr = trusses[i]!;
      dummy.position.set(tr.x, 5.83, tr.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(tr.spanX, 1, 1);
      dummy.updateMatrix();
      instancedTruss.setMatrixAt(i, dummy.matrix);
    }
    instancedTruss.instanceMatrix.needsUpdate = true;
    instancedTruss.computeBoundingSphere();
    instancedTruss.matrixAutoUpdate = false;
    instancedTruss.updateMatrix();
    root.add(instancedTruss);
    instancedTrussBatches.push(instancedTruss);
    registerRegionObj(regionId, instancedTruss);
    realityRegistry.register({
      object: instancedTruss,
      visibility: 'BOTH',
      diagnosticMaterial: diagnosticMaterials.wireframeBlue,
    });
  }

  // 2. Expansion wing floor zone perimeter markings (Diagnostic analytical overlay only)
  const wingZones = [
    { regionId: 'awakening-sector', name: 'aetherion-awakening-sector-zone', x: -7.5, z: 31.0, w: 24.5, d: 19.5, mat: diagnosticMaterials.outlineCyan },
    { regionId: 'structural-sector', name: 'aetherion-structural-foundry-zone', x: 15.6, z: -58.2, w: 23.0, d: 7.4, mat: diagnosticMaterials.amberMarkerLine },
    { regionId: 'dimensional-sector', name: 'aetherion-dimensional-wing-zone', x: -15.6, z: -97.4, w: 23.0, d: 7.4, mat: diagnosticMaterials.outlineViolet },
    { regionId: 'central-core-sector', name: 'aetherion-core-atrium-zone', x: 15.6, z: -138.8, w: 23.0, d: 7.4, mat: diagnosticMaterials.outlineCyan },
  ] as const;

  for (const wz of wingZones) {
    const tempBox = new THREE.BoxGeometry(wz.w, 0.012, wz.d);
    const borderGeo = tracker.trackGeometry(new THREE.EdgesGeometry(tempBox));
    tempBox.dispose();
    const borderMesh = new THREE.LineSegments(borderGeo, wz.mat);
    borderMesh.name = wz.name;
    borderMesh.position.set(wz.x, 0.01, wz.z);
    borderMesh.matrixAutoUpdate = false;
    borderMesh.updateMatrix();
    root.add(borderMesh);
    registerRegionObj(wz.regionId, borderMesh);
    realityRegistry.register({ object: borderMesh, visibility: 'DIAGNOSTIC_ONLY' });
  }

  // 3. Instanced sector decorative props (workstations, racks, structural gantries, glass windows)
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

  // 5. Physically grounded static overhead architectural ceiling light bays & trusses
  //    Mounted flush against the y = 5.97 ceiling soffit (no floating air gap)
  const trussFrameGeo = tracker.trackGeometry(new THREE.BoxGeometry(5.6, 0.24, 1.4));
  const diffuserPanelGeo = tracker.trackGeometry(new THREE.BoxGeometry(4.8, 0.08, 0.85));
  const baySpecs = [
    { regionId: 'awakening-sector', name: 'arch-bay-awakening-skylight', x: -7.5, y: 5.85, z: 31.0, ry: 0 },
    { regionId: 'structural-sector', name: 'arch-bay-foundry-gantry', x: 15.6, y: 5.85, z: -58.2, ry: 0 },
    { regionId: 'dimensional-sector', name: 'arch-bay-dimensional-truss', x: -15.6, y: 5.85, z: -97.4, ry: 0 },
    { regionId: 'central-core-sector', name: 'arch-bay-central-core-canopy', x: 0, y: 5.85, z: -161.0, ry: 0 },
  ] as const;

  for (const spec of baySpecs) {
    const bayGroup = new THREE.Group();
    bayGroup.name = spec.name;
    bayGroup.position.set(spec.x, spec.y, spec.z);
    bayGroup.rotation.y = spec.ry;

    const frame = new THREE.Mesh(trussFrameGeo, materials.darkStructuralBeam);
    bayGroup.add(frame);

    const diffuser = new THREE.Mesh(diffuserPanelGeo, materials.ceilingLightFixture);
    diffuser.position.y = -0.14;
    bayGroup.add(diffuser);

    bayGroup.matrixAutoUpdate = false;
    bayGroup.updateMatrix();
    root.add(bayGroup);
    registerRegionGroup(spec.regionId, bayGroup);
    registerRegionObj(spec.regionId, frame);
    registerRegionObj(spec.regionId, diffuser);
    realityRegistry.register({
      object: frame,
      visibility: 'BOTH',
      diagnosticMaterial: diagnosticMaterials.wireframeBlue,
    });
    realityRegistry.register({
      object: diffuser,
      visibility: 'BOTH',
      diagnosticMaterial: diagnosticMaterials.wireframeCyan,
    });
  }

  return {
    propCount: propHandle.propCount + baySpecs.length * 2,
    signCount: signHandle.signCount,
    structuralColumnCount: SECTOR_RIB_POSITIONS.length,
    setVisibleRegions(visibleRegions: ReadonlySet<string>): void {
      propHandle.setVisibleRegions?.(visibleRegions);
      signHandle.setVisibleRegions?.(visibleRegions);
      for (const [regionId, groups] of regionGroups.entries()) {
        const show = visibleRegions.has(regionId);
        for (let i = 0; i < groups.length; i++) {
          groups[i]!.visible = show;
        }
      }
      for (const [regionId, objs] of regionObjects.entries()) {
        const show = visibleRegions.has(regionId);
        for (let i = 0; i < objs.length; i++) {
          realityRegistry.setObjectRegionHidden(objs[i]!, !show);
        }
      }
    },
    update(deltaSeconds: number): void {
      propHandle.update(deltaSeconds);
    },
    dispose(): void {
      for (const batch of instancedColBatches) {
        batch.dispose();
      }
      instancedColBatches.length = 0;
      for (const batch of instancedTrussBatches) {
        batch.dispose();
      }
      instancedTrussBatches.length = 0;
      propHandle.dispose();
      signHandle.dispose();
      regionObjects.clear();
      regionGroups.clear();
    },
  };
}
