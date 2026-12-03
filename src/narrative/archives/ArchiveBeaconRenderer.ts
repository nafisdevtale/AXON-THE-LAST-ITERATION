import * as THREE from 'three';
import type { RealityMode } from '../../reality/RealityTypes';
import type { ResearchArchiveEntry } from './ArchiveTypes';

interface BeaconVisual {
  readonly entry: ResearchArchiveEntry;
  readonly mesh: THREE.Mesh;
  readonly baseY: number;
}

/**
 * Lightweight non-collidable 3D holographic indicator beacons above Research Archive terminals.
 * Honors Dual Reality visibility (`DIAGNOSTIC` vs `BOTH`) and dims slightly after discovery.
 */
export class ArchiveBeaconRenderer {
  private readonly group = new THREE.Group();
  private readonly visuals: BeaconVisual[] = [];
  private readonly undiscoveredMaterial: THREE.MeshBasicMaterial;
  private readonly discoveredMaterial: THREE.MeshBasicMaterial;
  private readonly diagnosticMaterial: THREE.MeshBasicMaterial;
  private readonly geometry: THREE.OctahedronGeometry;
  private timeSeconds = 0;
  private disposed = false;

  public constructor(
    scene: THREE.Scene,
    entries: readonly ResearchArchiveEntry[],
  ) {
    this.group.name = 'research-archive-beacons';
    this.geometry = new THREE.OctahedronGeometry(0.16, 0);
    this.undiscoveredMaterial = new THREE.MeshBasicMaterial({
      color: 0x6ce8ff,
      wireframe: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    this.discoveredMaterial = new THREE.MeshBasicMaterial({
      color: 0x5bd89c,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    this.diagnosticMaterial = new THREE.MeshBasicMaterial({
      color: 0xf7b955,
      wireframe: true,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });

    for (const entry of entries) {
      const mat =
        entry.requiredReality === 'DIAGNOSTIC'
          ? this.diagnosticMaterial
          : this.undiscoveredMaterial;
      const mesh = new THREE.Mesh(this.geometry, mat);
      const baseY = entry.terminalPosition.y + 0.55;
      mesh.position.set(entry.terminalPosition.x, baseY, entry.terminalPosition.z);
      // Diagnostic-only archive beacons stay hidden initially in default RENDERED mode
      mesh.visible = entry.requiredReality !== 'DIAGNOSTIC';
      this.group.add(mesh);
      this.visuals.push({ entry, mesh, baseY });
    }

    scene.add(this.group);
  }

  public reset(): void {
    if (this.disposed) return;
    this.timeSeconds = 0;
    for (const item of this.visuals) {
      item.mesh.rotation.set(0, 0, 0);
      item.mesh.position.y = item.baseY;
      item.mesh.visible = item.entry.requiredReality !== 'DIAGNOSTIC';
      item.mesh.material =
        item.entry.requiredReality === 'DIAGNOSTIC'
          ? this.diagnosticMaterial
          : this.undiscoveredMaterial;
    }
  }

  public update(
    dtSeconds: number,
    realityMode: RealityMode,
    isDiscovered: (archiveId: string) => boolean,
  ): void {
    if (this.disposed) return;
    const advancing = dtSeconds > 0;
    if (advancing) {
      this.timeSeconds += Math.min(0.05, dtSeconds);
    }
    for (let i = 0; i < this.visuals.length; i += 1) {
      const item = this.visuals[i]!;
      const visible =
        item.entry.requiredReality === 'BOTH' ||
        item.entry.requiredReality === realityMode;
      item.mesh.visible = visible;
      if (!visible) continue;

      const discovered = isDiscovered(item.entry.id);
      item.mesh.material = discovered
        ? this.discoveredMaterial
        : item.entry.requiredReality === 'DIAGNOSTIC'
          ? this.diagnosticMaterial
          : this.undiscoveredMaterial;
      if (advancing) {
        item.mesh.rotation.y = this.timeSeconds * 1.4 + i * 0.6;
        item.mesh.position.y =
          item.baseY + Math.sin(this.timeSeconds * 2.4 + i * 0.9) * 0.08;
      }
    }
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.group.clear();
    this.group.removeFromParent();
    this.visuals.length = 0;
    this.geometry.dispose();
    this.undiscoveredMaterial.dispose();
    this.discoveredMaterial.dispose();
    this.diagnosticMaterial.dispose();
  }
}
