import * as THREE from 'three';
import type { RealityRenderRegistry } from '../../reality/RealityRenderRegistry';
import type { WorldSignageDefinition } from '../../world/WorldTypes';
import type { DiagnosticMaterialPalette } from './DiagnosticMaterials';
import type { FacilityMaterialPalette } from './FacilityMaterials';
import type { GeometryTracker } from './ModularFacilityKit';

export interface SignageFactoryHandle {
  readonly signCount: number;
  setVisibleRegions?(visibleRegions: ReadonlySet<string>): void;
  dispose(): void;
}

function createSignageCanvasTexture(sign: WorldSignageDefinition): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') {
    return null;
  }
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return null;
  }

  // Background plate
  ctx.fillStyle = '#09111b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Outer accent border
  ctx.strokeStyle = sign.accentHex;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

  // Header bar indicator
  ctx.fillStyle = sign.accentHex;
  ctx.fillRect(18, 22, 10, canvas.height - 44);

  // Main title
  ctx.fillStyle = '#edf6ff';
  ctx.font = 'bold 26px monospace';
  ctx.textBaseline = 'middle';
  ctx.fillText(sign.title, 42, 58, canvas.width - 60);

  // Subtitle
  ctx.fillStyle = sign.accentHex;
  ctx.font = '600 18px monospace';
  ctx.fillText(sign.subtitle, 42, 106, canvas.width - 60);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates AETHERION directional sector plaques and chapter headers using shared plaque
 * geometry and properly tracked CanvasTextures for clean disposal.
 */
export function buildSectorSignage(
  root: THREE.Group,
  signageList: readonly WorldSignageDefinition[],
  materials: FacilityMaterialPalette,
  diagnosticMaterials: DiagnosticMaterialPalette,
  tracker: GeometryTracker,
  realityRegistry: RealityRenderRegistry,
): SignageFactoryHandle {
  if (signageList.length === 0) {
    return { signCount: 0, dispose() {} };
  }

  const unitBackGeo = tracker.trackGeometry(new THREE.BoxGeometry(1, 1, 0.08));
  const unitFaceGeo = tracker.trackGeometry(new THREE.PlaneGeometry(0.94, 0.88));
  const disposables: { texture?: THREE.Texture; material: THREE.Material }[] = [];
  const regionSignEntries = new Map<
    string,
    Array<{ group: THREE.Group; registered: THREE.Object3D[] }>
  >();

  for (const sign of signageList) {
    const group = new THREE.Group();
    group.name = sign.id;
    group.position.set(sign.position.x, sign.position.y, sign.position.z);
    group.rotation.y = sign.rotationYRad;

    const frameMesh = new THREE.Mesh(unitBackGeo, materials.darkStructuralBeam);
    frameMesh.scale.set(sign.width, sign.height, 1);
    group.add(frameMesh);
    realityRegistry.register({
      object: frameMesh,
      visibility: 'BOTH',
      diagnosticMaterial: diagnosticMaterials.darkSurface,
    });
    const registered: THREE.Object3D[] = [frameMesh];

    const tex = createSignageCanvasTexture(sign);
    if (tex) {
      // Tone-mapped satin backlit display plaque integrates naturally with sector lighting
      const faceMat = new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: 0xdcebf5,
        emissiveIntensity: 0.48,
        roughness: 0.34,
        metalness: 0.08,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      disposables.push({ texture: tex, material: faceMat });
      const faceMesh = new THREE.Mesh(unitFaceGeo, faceMat);
      faceMesh.scale.set(sign.width, sign.height, 1);
      faceMesh.position.z = 0.048;
      group.add(faceMesh);
      realityRegistry.register({
        object: faceMesh,
        visibility: 'BOTH',
      });
      registered.push(faceMesh);
    } else {
      // Lightweight fallback for headless Node tests without DOM 2D canvas
      const fallbackMesh = new THREE.Mesh(unitFaceGeo, materials.emissiveCyan);
      fallbackMesh.scale.set(sign.width, sign.height, 1);
      fallbackMesh.position.z = 0.048;
      group.add(fallbackMesh);
      realityRegistry.register({
        object: fallbackMesh,
        visibility: 'BOTH',
        diagnosticMaterial: diagnosticMaterials.wireframeCyan,
      });
      registered.push(fallbackMesh);
    }

    root.add(group);
    group.matrixAutoUpdate = false;
    group.updateMatrix();
    frameMesh.matrixAutoUpdate = false;
    frameMesh.updateMatrix();

    const list = regionSignEntries.get(sign.regionId);
    if (list) {
      list.push({ group, registered });
    } else {
      regionSignEntries.set(sign.regionId, [{ group, registered }]);
    }
  }

  return {
    signCount: signageList.length,
    setVisibleRegions(visibleRegions: ReadonlySet<string>): void {
      for (const [regionId, entries] of regionSignEntries.entries()) {
        const show = visibleRegions.has(regionId);
        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i]!;
          entry.group.visible = show;
          for (let j = 0; j < entry.registered.length; j++) {
            realityRegistry.setObjectRegionHidden(entry.registered[j]!, !show);
          }
        }
      }
    },
    dispose(): void {
      for (const item of disposables) {
        item.texture?.dispose();
        item.material.dispose();
      }
      disposables.length = 0;
      regionSignEntries.clear();
    },
  };
}
