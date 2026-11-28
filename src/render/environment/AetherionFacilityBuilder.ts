import * as THREE from 'three';
import type { GreyboxLabLayout } from '../../world/GreyboxLabLayout';
import { buildFacilityDetails, type AnimatedFacilityHandle } from './FacilityDetails';
import { createFacilityMaterials, type FacilityMaterialPalette } from './FacilityMaterials';
import { createFacilityTextures, type FacilityTextureSet } from './FacilityTextures';
import { GeometryTracker, ModularFacilityKit } from './ModularFacilityKit';

export interface FacilityBuildStats {
  readonly colliderBoxCount: number;
  readonly geometryCount: number;
}

export interface BuiltFacility {
  readonly root: THREE.Group;
  readonly stats: FacilityBuildStats;
  update(deltaSeconds: number): void;
  dispose(): void;
}

/**
 * Orchestrates modular architecture, PBR materials, procedural textures,
 * environmental machinery/consoles, and deterministic GPU cleanup for AETHERION.
 */
export function buildAetherionFacility(layout: GreyboxLabLayout): BuiltFacility {
  const root = new THREE.Group();
  root.name = 'aetherion-facility-root';

  const textures: FacilityTextureSet = createFacilityTextures();
  const materials: FacilityMaterialPalette = createFacilityMaterials(textures);
  const tracker = new GeometryTracker();

  const kit = new ModularFacilityKit(root, materials, tracker);
  kit.buildColliderAlignedStructure(layout);
  kit.buildCeilingSuperstructure();
  kit.buildModularWallRibs();
  kit.buildDoorwayAssembly();
  kit.buildCorridorArchitecture();
  kit.buildPlatformAndRampDetails();
  kit.buildFloorMarkingsAndConduits();

  const animatedHandle: AnimatedFacilityHandle = buildFacilityDetails(root, materials, tracker);

  let disposed = false;
  return {
    root,
    stats: {
      colliderBoxCount: layout.boxes.length,
      geometryCount: tracker.geometryCount,
    },
    update(deltaSeconds: number): void {
      if (disposed) return;
      animatedHandle.update(deltaSeconds);
    },
    dispose(): void {
      if (disposed) return;
      disposed = true;
      root.clear();
      tracker.dispose();
      materials.dispose();
      textures.dispose();
    },
  };
}
