import * as THREE from 'three';
import type { RealityMode, RealityVisibility } from './RealityTypes';

export interface RealityRenderDescriptor {
  readonly object: THREE.Object3D;
  readonly visibility: RealityVisibility;
  /** Pre-allocated material used in DIAGNOSTIC mode if this object swaps appearance. */
  readonly diagnosticMaterial?: THREE.Material | THREE.Material[];
  /** Optional wireframe/edge child overlay shown only in DIAGNOSTIC mode. */
  readonly diagnosticOutline?: THREE.Object3D;
}

interface InternalRenderEntry {
  readonly object: THREE.Object3D;
  readonly visibility: RealityVisibility;
  readonly renderedMaterial: THREE.Material | THREE.Material[] | null;
  readonly diagnosticMaterial: THREE.Material | THREE.Material[] | null;
  readonly diagnosticOutline: THREE.Object3D | null;
}

function hasMaterialProperty(obj: THREE.Object3D): obj is THREE.Mesh {
  return 'material' in obj && (obj as THREE.Mesh).material !== undefined;
}

/**
 * Modular registry decoupling Three.js visual reality state from collision activation.
 * Swaps pre-allocated material variants and toggles visibility/outlines without
 * reconstructing meshes or recreating materials on reality switches.
 */
export class RealityRenderRegistry {
  private readonly entries: InternalRenderEntry[] = [];
  private activeMode: RealityMode = 'RENDERED';

  get count(): number {
    return this.entries.length;
  }

  get mode(): RealityMode {
    return this.activeMode;
  }

  /** Register a visual object (Mesh, InstancedMesh, LineSegments, or Group) as reality-aware. */
  register(descriptor: RealityRenderDescriptor): void {
    const renderedMaterial = hasMaterialProperty(descriptor.object)
      ? descriptor.object.material
      : null;

    const entry: InternalRenderEntry = {
      object: descriptor.object,
      visibility: descriptor.visibility,
      renderedMaterial,
      diagnosticMaterial: descriptor.diagnosticMaterial ?? null,
      diagnosticOutline: descriptor.diagnosticOutline ?? null,
    };

    this.entries.push(entry);
    this.applyEntryState(entry, this.activeMode);
  }

  /** Apply the given RealityMode across all registered visual objects. */
  applyMode(mode: RealityMode): void {
    this.activeMode = mode;
    for (const entry of this.entries) {
      this.applyEntryState(entry, mode);
    }
  }

  /** Clear registered references (disposal of GPU assets remains owned by builders). */
  clear(): void {
    this.entries.length = 0;
    this.activeMode = 'RENDERED';
  }

  private applyEntryState(entry: InternalRenderEntry, mode: RealityMode): void {
    const isDiagnostic = mode === 'DIAGNOSTIC';

    switch (entry.visibility) {
      case 'BOTH':
        entry.object.visible = true;
        break;
      case 'RENDERED_ONLY':
        entry.object.visible = !isDiagnostic;
        break;
      case 'DIAGNOSTIC_ONLY':
        entry.object.visible = isDiagnostic;
        break;
    }

    if (hasMaterialProperty(entry.object)) {
      if (isDiagnostic && entry.diagnosticMaterial) {
        entry.object.material = entry.diagnosticMaterial;
      } else if (entry.renderedMaterial) {
        entry.object.material = entry.renderedMaterial;
      }
    }

    if (entry.diagnosticOutline) {
      entry.diagnosticOutline.visible = isDiagnostic && entry.object.visible;
    }
  }
}
