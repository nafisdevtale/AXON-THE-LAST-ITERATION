import * as THREE from 'three';
import type { GreyboxLabLayout, LabMaterialTag } from '../world/GreyboxLabLayout';

/**
 * Owns the Three.js Scene, PerspectiveCamera, lighting rig, atmospheric fog,
 * Greybox Laboratory meshes, and deterministic GPU resource disposal.
 */
export class SceneManager {
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;

  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials = new Map<LabMaterialTag, THREE.MeshStandardMaterial>();
  private readonly extraMaterials: THREE.Material[] = [];
  private disposed = false;

  constructor(aspect = 16 / 9) {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b121c);
    this.scene.fog = new THREE.FogExp2(0x0b121c, 0.022);

    this.camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 160);
    this.camera.rotation.order = 'YXZ';

    this.setupLighting();
    this.createMaterialPalette();
  }

  setAspect(width: number, height: number): void {
    this.camera.aspect = width / Math.max(1, height);
    this.camera.updateProjectionMatrix();
  }

  /** Build visual meshes and edge outlines for the procedural Greybox Laboratory. */
  buildGreyboxLab(layout: GreyboxLabLayout): void {
    const edgeMaterial = new THREE.LineBasicMaterial({
      color: 0x3b84a6,
      transparent: true,
      opacity: 0.45,
    });
    this.extraMaterials.push(edgeMaterial);

    const grid = new THREE.GridHelper(40, 40, 0x2f6c88, 0x193142);
    grid.position.y = 0.005;
    this.scene.add(grid);
    if (grid.geometry) this.geometries.push(grid.geometry);
    if (Array.isArray(grid.material)) {
      this.extraMaterials.push(...grid.material);
    } else {
      this.extraMaterials.push(grid.material);
    }

    for (const box of layout.boxes) {
      const geo = new THREE.BoxGeometry(box.size.x, box.size.y, box.size.z);
      this.geometries.push(geo);

      const mat = this.materials.get(box.material);
      if (!mat) {
        throw new Error(`Missing material for tag: ${box.material}`);
      }

      const mesh = new THREE.Mesh(geo, mat);
      mesh.name = box.id;
      mesh.position.set(box.center.x, box.center.y, box.center.z);
      if (box.rotation) {
        mesh.quaternion.set(box.rotation.x, box.rotation.y, box.rotation.z, box.rotation.w);
      }
      mesh.castShadow = box.material !== 'floor';
      mesh.receiveShadow = true;
      this.scene.add(mesh);

      // Distinct collision boundary edge highlight so ramps, steps, and doorway read crisply.
      if (box.material !== 'floor') {
        const edgesGeo = new THREE.EdgesGeometry(geo);
        this.geometries.push(edgesGeo);
        const wireframe = new THREE.LineSegments(edgesGeo, edgeMaterial);
        mesh.add(wireframe);
      }
    }
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    for (const geo of this.geometries) {
      geo.dispose();
    }
    this.geometries.length = 0;

    for (const mat of this.materials.values()) {
      mat.dispose();
    }
    this.materials.clear();

    for (const mat of this.extraMaterials) {
      mat.dispose();
    }
    this.extraMaterials.length = 0;

    this.scene.clear();
  }

  private setupLighting(): void {
    const hemi = new THREE.HemisphereLight(0xaad8ff, 0x17212b, 0.85);
    this.scene.add(hemi);

    const dir = new THREE.DirectionalLight(0xe6f4ff, 1.35);
    dir.position.set(14, 24, 16);
    dir.castShadow = true;
    dir.shadow.mapSize.set(2048, 2048);
    dir.shadow.camera.near = 2;
    dir.shadow.camera.far = 75;
    dir.shadow.camera.left = -24;
    dir.shadow.camera.right = 24;
    dir.shadow.camera.top = 24;
    dir.shadow.camera.bottom = -24;
    dir.shadow.bias = -0.0005;
    this.scene.add(dir);

    const fillPoint = new THREE.PointLight(0x52c8ff, 1.2, 22, 1.5);
    fillPoint.position.set(8.1, 3.8, -4.0);
    this.scene.add(fillPoint);
  }

  private createMaterialPalette(): void {
    this.materials.set(
      'floor',
      new THREE.MeshStandardMaterial({ color: 0x161f29, roughness: 0.86, metalness: 0.14 }),
    );
    this.materials.set(
      'wall',
      new THREE.MeshStandardMaterial({ color: 0x263240, roughness: 0.72, metalness: 0.2 }),
    );
    this.materials.set(
      'trim',
      new THREE.MeshStandardMaterial({ color: 0x314559, roughness: 0.55, metalness: 0.35 }),
    );
    this.materials.set(
      'platform',
      new THREE.MeshStandardMaterial({ color: 0x244054, roughness: 0.6, metalness: 0.28 }),
    );
    this.materials.set(
      'ramp',
      new THREE.MeshStandardMaterial({ color: 0x2c566e, roughness: 0.52, metalness: 0.3 }),
    );
    this.materials.set(
      'step',
      new THREE.MeshStandardMaterial({ color: 0x355c73, roughness: 0.58, metalness: 0.25 }),
    );
    this.materials.set(
      'corridor',
      new THREE.MeshStandardMaterial({ color: 0x1f2b38, roughness: 0.7, metalness: 0.22 }),
    );
  }
}
