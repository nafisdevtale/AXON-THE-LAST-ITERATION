import * as THREE from 'three';
import { RealityRenderRegistry } from '../../reality/RealityRenderRegistry';
import type { RealityMode } from '../../reality/RealityTypes';
import type { GreyboxLabLayout } from '../../world/GreyboxLabLayout';
import { createDiagnosticMaterials, type DiagnosticMaterialPalette } from './DiagnosticMaterials';
import { buildFacilityDetails, type AnimatedFacilityHandle } from './FacilityDetails';
import { createFacilityMaterials, type FacilityMaterialPalette } from './FacilityMaterials';
import { createFacilityTextures, type FacilityTextureSet } from './FacilityTextures';
import { GeometryTracker, ModularFacilityKit } from './ModularFacilityKit';

export interface FacilityBuildStats {
  readonly colliderBoxCount: number;
  readonly geometryCount: number;
  readonly realityRegisteredCount: number;
}

export interface BuiltFacility {
  readonly root: THREE.Group;
  readonly stats: FacilityBuildStats;
  readonly realityRegistry: RealityRenderRegistry;
  applyRealityMode(mode: RealityMode): void;
  update(deltaSeconds: number): void;
  dispose(): void;
}

/**
 * Orchestrates modular architecture, Rendered PBR + Diagnostic materials,
 * procedural textures, environmental machinery/consoles, demo zone, and GPU cleanup.
 */
export function buildAetherionFacility(layout: GreyboxLabLayout): BuiltFacility {
  const root = new THREE.Group();
  root.name = 'aetherion-facility-root';

  const textures: FacilityTextureSet = createFacilityTextures();
  const materials: FacilityMaterialPalette = createFacilityMaterials(textures);
  const diagnosticMaterials: DiagnosticMaterialPalette = createDiagnosticMaterials();
  const tracker = new GeometryTracker();
  const realityRegistry = new RealityRenderRegistry();

  const kit = new ModularFacilityKit(root, materials, diagnosticMaterials, tracker, realityRegistry);
  kit.buildColliderAlignedStructure(layout);
  kit.buildCeilingSuperstructure();
  kit.buildModularWallRibs();
  kit.buildDoorwayAssembly();
  kit.buildCorridorArchitecture();
  kit.buildPlatformAndRampDetails();
  kit.buildFloorMarkingsAndConduits();
  const animatedDemoMarkers = kit.buildRealityDemonstrationArea(layout);

  const animatedHandle: AnimatedFacilityHandle = buildFacilityDetails(
    root,
    materials,
    diagnosticMaterials,
    tracker,
    realityRegistry,
    animatedDemoMarkers,
  );

  // Ensure initial state strictly matches default RENDERED reality mode.
  realityRegistry.applyMode('RENDERED');

  let disposed = false;
  return {
    root,
    realityRegistry,
    stats: {
      colliderBoxCount: layout.boxes.length + layout.realityBoxes.length,
      geometryCount: tracker.geometryCount,
      realityRegisteredCount: realityRegistry.count,
    },
    applyRealityMode(mode: RealityMode): void {
      if (disposed) return;
      realityRegistry.applyMode(mode);
    },
    update(deltaSeconds: number): void {
      if (disposed) return;
      animatedHandle.update(deltaSeconds);
    },
    dispose(): void {
      if (disposed) return;
      disposed = true;
      realityRegistry.clear();
      root.clear();
      tracker.dispose();
      materials.dispose();
      diagnosticMaterials.dispose();
      textures.dispose();
    },
  };
}
