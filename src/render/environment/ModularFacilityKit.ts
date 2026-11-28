import * as THREE from 'three';
import type { GreyboxLabLayout, LabBoxDefinition, LabMaterialTag } from '../../world/GreyboxLabLayout';
import type { FacilityMaterialPalette } from './FacilityMaterials';

export class GeometryTracker {
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly customMaterials: THREE.Material[] = [];

  trackGeometry<T extends THREE.BufferGeometry>(geo: T): T {
    this.geometries.push(geo);
    return geo;
  }

  trackMaterial<T extends THREE.Material>(mat: T): T {
    this.customMaterials.push(mat);
    return mat;
  }

  get geometryCount(): number {
    return this.geometries.length;
  }

  dispose(): void {
    for (const geo of this.geometries) {
      geo.dispose();
    }
    this.geometries.length = 0;

    for (const mat of this.customMaterials) {
      mat.dispose();
    }
    this.customMaterials.length = 0;
  }
}

function mapBoxMaterial(tag: LabMaterialTag, palette: FacilityMaterialPalette): THREE.MeshStandardMaterial {
  switch (tag) {
    case 'floor':
      return palette.floorComposite;
    case 'wall':
      return palette.wallComposite;
    case 'corridor':
      return palette.corridorWall;
    case 'platform':
      return palette.platformDeck;
    case 'ramp':
      return palette.rampTread;
    case 'step':
      return palette.stepSurface;
    case 'trim':
      return palette.paintedMetal;
  }
}

/**
 * Reusable modular architectural builder for AETHERION walls, floors,
 * ceilings, structural beams, doorway bulkheads, and ramp/platform trims.
 * All floor-level solid geometry stays strictly aligned with GreyboxLabLayout colliders.
 */
export class ModularFacilityKit {
  private readonly root: THREE.Group;
  private readonly palette: FacilityMaterialPalette;
  private readonly tracker: GeometryTracker;

  constructor(
    root: THREE.Group,
    palette: FacilityMaterialPalette,
    tracker: GeometryTracker,
  ) {
    this.root = root;
    this.palette = palette;
    this.tracker = tracker;
  }

  /** Build base collider-aligned structural meshes with calibrated PBR materials. */
  buildColliderAlignedStructure(layout: GreyboxLabLayout): void {
    const group = new THREE.Group();
    group.name = 'aetherion-structural-shell';

    for (const box of layout.boxes) {
      const geo = this.createAlignedBoxGeometry(box);
      const mat = mapBoxMaterial(box.material, this.palette);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.name = box.id;
      mesh.position.set(box.center.x, box.center.y, box.center.z);
      if (box.rotation) {
        mesh.quaternion.set(box.rotation.x, box.rotation.y, box.rotation.z, box.rotation.w);
      }
      mesh.castShadow = box.material !== 'floor';
      mesh.receiveShadow = true;
      group.add(mesh);
    }

    this.root.add(group);
  }

  /** Add enclosed facility ceiling, overhead structural trusses, and skylight bays (y >= 5.55 m). */
  buildCeilingSuperstructure(): void {
    const group = new THREE.Group();
    group.name = 'aetherion-ceiling';

    // Upper ceiling shell spanning the 40m x 40m facility at y = 6.25m
    const ceilingGeo = this.tracker.trackGeometry(new THREE.BoxGeometry(42, 0.5, 42));
    const ceiling = new THREE.Mesh(ceilingGeo, this.palette.darkStructuralBeam);
    ceiling.position.set(0, 6.25, 0);
    ceiling.receiveShadow = false;
    group.add(ceiling);

    // Instanced transverse steel ceiling trusses across Z bays
    const beamCount = 7;
    const beamGeo = this.tracker.trackGeometry(new THREE.BoxGeometry(40, 0.45, 0.55));
    const beams = new THREE.InstancedMesh(beamGeo, this.palette.darkStructuralBeam, beamCount);
    beams.castShadow = true;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < beamCount; i++) {
      dummy.position.set(0, 5.78, -15 + i * 5);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      beams.setMatrixAt(i, dummy.matrix);
    }
    beams.instanceMatrix.needsUpdate = true;
    group.add(beams);

    // Longitudinal overhead girders along X
    const girderCount = 4;
    const girderGeo = this.tracker.trackGeometry(new THREE.BoxGeometry(0.45, 0.35, 40));
    const girders = new THREE.InstancedMesh(girderGeo, this.palette.paintedMetal, girderCount);
    const girderXs = [-14, -5, 4, 14];
    girderXs.forEach((gx, idx) => {
      dummy.position.set(gx, 5.88, 0);
      dummy.updateMatrix();
      girders.setMatrixAt(idx, dummy.matrix);
    });
    girders.instanceMatrix.needsUpdate = true;
    group.add(girders);

    // Overhead recessed cyan skylight strips between ceiling trusses
    const lightStripGeo = this.tracker.trackGeometry(new THREE.BoxGeometry(10, 0.08, 0.28));
    const lightStrips = new THREE.InstancedMesh(lightStripGeo, this.palette.emissiveCyan, 6);
    const stripPositions: Array<[number, number]> = [
      [-8, -12.5],
      [-8, -2.5],
      [-8, 7.5],
      [2, 7.5],
      [2, -7.5],
      [14, 10.0],
    ];
    stripPositions.forEach(([sx, sz], idx) => {
      dummy.position.set(sx, 5.96, sz);
      dummy.updateMatrix();
      lightStrips.setMatrixAt(idx, dummy.matrix);
    });
    lightStrips.instanceMatrix.needsUpdate = true;
    group.add(lightStrips);

    this.root.add(group);
  }

  /** Add modular wall pilasters (upper overhead relief + flush low channels) so walls feel constructed. */
  buildModularWallRibs(): void {
    const group = new THREE.Group();
    group.name = 'aetherion-wall-ribs';

    const dummy = new THREE.Object3D();
    // Flush base plinths & overhead structural pilasters along North/South/West/East outer walls
    const ribGeo = this.tracker.trackGeometry(new THREE.BoxGeometry(0.5, 3.6, 0.24));
    const positions: Array<{ x: number; y: number; z: number; ry: number }> = [];

    for (let offset = -16; offset <= 16; offset += 4) {
      positions.push({ x: offset, y: 4.2, z: -19.88, ry: 0 });
      positions.push({ x: offset, y: 4.2, z: 19.88, ry: 0 });
      positions.push({ x: -19.88, y: 4.2, z: offset, ry: Math.PI / 2 });
      positions.push({ x: 19.88, y: 4.2, z: offset, ry: Math.PI / 2 });
    }

    const ribs = new THREE.InstancedMesh(ribGeo, this.palette.darkStructuralBeam, positions.length);
    positions.forEach((p, idx) => {
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(0, p.ry, 0);
      dummy.updateMatrix();
      ribs.setMatrixAt(idx, dummy.matrix);
    });
    ribs.instanceMatrix.needsUpdate = true;
    group.add(ribs);

    // Continuous flush cyan/blue accent belt along outer walls at y = 2.65m (above eye height)
    const beltNSGeo = this.tracker.trackGeometry(new THREE.BoxGeometry(39.6, 0.06, 0.04));
    for (const zPos of [-19.97, 19.97]) {
      const belt = new THREE.Mesh(beltNSGeo, this.palette.emissiveBlue);
      belt.position.set(0, 2.65, zPos);
      group.add(belt);
    }

    const beltEWGeo = this.tracker.trackGeometry(new THREE.BoxGeometry(0.04, 0.06, 39.6));
    for (const xPos of [-19.97, 19.97]) {
      const belt = new THREE.Mesh(beltEWGeo, this.palette.emissiveBlue);
      belt.position.set(xPos, 2.65, 0);
      group.add(belt);
    }

    this.root.add(group);
  }

  /**
   * Frame the East Corridor doorway (x in [6.7, 9.3], y in [0, 2.8], z = 4.0)
   * without encroaching into the walkable 2.6m opening.
   */
  buildDoorwayAssembly(): void {
    const group = new THREE.Group();
    group.name = 'aetherion-doorway-bulkhead';

    // Left & right structural bulkhead pillars sitting cleanly outside x=6.7 and x=9.3
    const jambGeo = this.tracker.trackGeometry(new THREE.BoxGeometry(0.36, 3.1, 1.04));
    for (const xPos of [6.5, 9.5]) {
      const jamb = new THREE.Mesh(jambGeo, this.palette.darkStructuralBeam);
      jamb.position.set(xPos, 1.55, 4.0);
      jamb.castShadow = true;
      jamb.receiveShadow = true;
      group.add(jamb);
    }

    // Overhead bulkhead lintel housing (sits at y >= 2.84m)
    const headerGeo = this.tracker.trackGeometry(new THREE.BoxGeometry(3.4, 0.42, 1.08));
    const header = new THREE.Mesh(headerGeo, this.palette.darkStructuralBeam);
    header.position.set(8.0, 3.01, 4.0);
    header.castShadow = true;
    group.add(header);

    // Flush cyan guide strips along the doorway jamb edges
    const stripGeo = this.tracker.trackGeometry(new THREE.BoxGeometry(0.04, 2.6, 0.06));
    for (const xPos of [6.68, 9.32]) {
      for (const zPos of [3.48, 4.52]) {
        const strip = new THREE.Mesh(stripGeo, this.palette.emissiveCyan);
        strip.position.set(xPos, 1.4, zPos);
        group.add(strip);
      }
    }

    // Amber threshold indicator bar above the doorway (both sides)
    const beaconGeo = this.tracker.trackGeometry(new THREE.BoxGeometry(1.1, 0.09, 0.06));
    for (const zPos of [3.46, 4.54]) {
      const beacon = new THREE.Mesh(beaconGeo, this.palette.emissiveAmber);
      beacon.position.set(8.0, 3.01, zPos);
      group.add(beacon);
    }

    // Flush threshold plate on the floor across the doorway (0.006m height)
    const thresholdGeo = this.tracker.trackGeometry(new THREE.BoxGeometry(2.6, 0.008, 0.96));
    const threshold = new THREE.Mesh(thresholdGeo, this.palette.hazardTrim);
    threshold.position.set(8.0, 0.004, 4.0);
    threshold.receiveShadow = true;
    group.add(threshold);

    this.root.add(group);
  }

  /**
   * Detail the East Corridor (x in [6.2, 10.0], z in [-11.6, 3.6], ceiling underside y = 4.5m)
   * with overhead ribbed arches, cyan light coves, and flush wall trim.
   */
  buildCorridorArchitecture(): void {
    const group = new THREE.Group();
    group.name = 'aetherion-east-corridor';

    const dummy = new THREE.Object3D();
    const archCount = 5;
    const zPositions = [1.8, -1.2, -4.2, -7.2, -10.2];

    // Overhead structural arches spanning x=6.2..10.0 at y=4.22m (above head clearance)
    const crossBeamGeo = this.tracker.trackGeometry(new THREE.BoxGeometry(3.8, 0.42, 0.34));
    const crossBeams = new THREE.InstancedMesh(crossBeamGeo, this.palette.darkStructuralBeam, archCount);
    crossBeams.castShadow = true;

    // Upper side brackets (y=2.6..4.4, only 0.14m wide so 3.5m+ corridor remains clear)
    const bracketGeo = this.tracker.trackGeometry(new THREE.BoxGeometry(0.14, 1.9, 0.34));
    const brackets = new THREE.InstancedMesh(bracketGeo, this.palette.darkStructuralBeam, archCount * 2);

    zPositions.forEach((z, i) => {
      dummy.position.set(8.1, 4.28, z);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      crossBeams.setMatrixAt(i, dummy.matrix);

      dummy.position.set(6.27, 3.45, z);
      dummy.updateMatrix();
      brackets.setMatrixAt(i * 2, dummy.matrix);

      dummy.position.set(9.93, 3.45, z);
      dummy.updateMatrix();
      brackets.setMatrixAt(i * 2 + 1, dummy.matrix);
    });
    crossBeams.instanceMatrix.needsUpdate = true;
    brackets.instanceMatrix.needsUpdate = true;
    group.add(crossBeams, brackets);

    // Continuous cyan ceiling light cove along the corridor center
    const ceilingStripGeo = this.tracker.trackGeometry(new THREE.BoxGeometry(0.24, 0.06, 14.2));
    const ceilingStrip = new THREE.Mesh(ceilingStripGeo, this.palette.emissiveCyan);
    ceilingStrip.position.set(8.1, 4.47, -4.0);
    group.add(ceilingStrip);

    // Flush wall cable raceways & blue guide trims inside corridor at y = 1.25m (0.025m deep)
    const wallTrimGeo = this.tracker.trackGeometry(new THREE.BoxGeometry(0.03, 0.07, 14.4));
    for (const xPos of [6.21, 9.99]) {
      const trim = new THREE.Mesh(wallTrimGeo, this.palette.emissiveBlue);
      trim.position.set(xPos, 1.25, -4.0);
      group.add(trim);
    }

    // Flush floor metal walkway strip down the corridor spine
    const runnerGeo = this.tracker.trackGeometry(new THREE.BoxGeometry(1.5, 0.006, 14.6));
    const runner = new THREE.Mesh(runnerGeo, this.palette.paintedMetal);
    runner.position.set(8.1, 0.003, -4.0);
    runner.receiveShadow = true;
    group.add(runner);

    this.root.add(group);
  }

  /**
   * Detail the elevated platform (x=-8, z=-11, 8x1.6x6), main ramp, and step dais
   * with hazard rims, structural under-framing, and an overhead platform gantry.
   */
  buildPlatformAndRampDetails(): void {
    const group = new THREE.Group();
    group.name = 'aetherion-platform-and-ramp';

    // Hazard stripe rim around elevated platform upper lip (flush on sides)
    const frontRimGeo = this.tracker.trackGeometry(new THREE.BoxGeometry(8.02, 0.14, 0.04));
    const frontRim = new THREE.Mesh(frontRimGeo, this.palette.hazardTrim);
    frontRim.position.set(-8.0, 1.52, -7.99);
    group.add(frontRim);

    const sideRimGeo = this.tracker.trackGeometry(new THREE.BoxGeometry(0.04, 0.14, 6.02));
    for (const xPos of [-12.01, -3.99]) {
      const sideRim = new THREE.Mesh(sideRimGeo, this.palette.hazardTrim);
      sideRim.position.set(xPos, 1.52, -11.0);
      group.add(sideRim);
    }

    // Glowing amber edge markers at ramp entrance (z = -3.4) and top edge (z = -8.0)
    const rampEdgeGeo = this.tracker.trackGeometry(new THREE.BoxGeometry(3.2, 0.014, 0.1));
    const rampEntryMarker = new THREE.Mesh(rampEdgeGeo, this.palette.emissiveAmber);
    rampEntryMarker.position.set(-8.0, 0.007, -3.35);
    group.add(rampEntryMarker);

    const rampTopMarker = new THREE.Mesh(rampEdgeGeo, this.palette.emissiveCyan);
    rampTopMarker.position.set(-8.0, 1.606, -8.02);
    group.add(rampTopMarker);

    // Overhead gantry frame above the elevated platform (y = 3.8..5.6m, zero floor obstruction)
    const gantryBeamGeo = this.tracker.trackGeometry(new THREE.BoxGeometry(8.4, 0.32, 0.36));
    const gantryBeam = new THREE.Mesh(gantryBeamGeo, this.palette.darkStructuralBeam);
    gantryBeam.position.set(-8.0, 4.6, -11.0);
    gantryBeam.castShadow = true;
    group.add(gantryBeam);

    const gantryLightGeo = this.tracker.trackGeometry(new THREE.BoxGeometry(4.6, 0.08, 0.18));
    const gantryLight = new THREE.Mesh(gantryLightGeo, this.palette.emissiveCyan);
    gantryLight.position.set(-8.0, 4.42, -11.0);
    group.add(gantryLight);

    // Step-nosing cyan strips on step-01, step-02, step-03
    const nosingGeo = this.tracker.trackGeometry(new THREE.BoxGeometry(2.76, 0.03, 0.05));
    const stepNosings: Array<[number, number]> = [
      [0.205, -6.01],
      [0.425, -7.01],
      [0.645, -8.01],
    ];
    for (const [sy, sz] of stepNosings) {
      const nosing = new THREE.Mesh(nosingGeo, this.palette.emissiveCyan);
      nosing.position.set(-1.5, sy, sz);
      group.add(nosing);
    }

    this.root.add(group);
  }

  /** Add flush floor markings, lane inlays, cable tracks, and AETHERION Lab-01 decal. */
  buildFloorMarkingsAndConduits(): void {
    const group = new THREE.Group();
    group.name = 'aetherion-floor-markings';

    // Facility identification stencil pad in front of spawn (x=0, z=7.5)
    const decalGeo = this.tracker.trackGeometry(new THREE.PlaneGeometry(4.6, 2.3));
    const decal = new THREE.Mesh(decalGeo, this.palette.floorDecal);
    decal.rotation.x = -Math.PI / 2;
    decal.position.set(0, 0.012, 7.6);
    group.add(decal);

    // Flush glowing guide lines routing player sightlines across the main lab
    const laneSpec: Array<{ x: number; z: number; w: number; d: number; mat: THREE.Material }> = [
      // Spawn -> Central Telemetry Console
      { x: 0, z: 3.0, w: 0.08, d: 6.2, mat: this.palette.emissiveBlue },
      { x: 1.25, z: -0.1, w: 2.5, d: 0.08, mat: this.palette.emissiveBlue },
      // Central Area -> Ramp Entrance
      { x: -3.2, z: -1.8, w: 9.6, d: 0.08, mat: this.palette.emissiveCyan },
      { x: -8.0, z: -2.55, w: 0.08, d: 1.5, mat: this.palette.emissiveCyan },
      // Spawn Hub -> East Corridor Doorway
      { x: 4.0, z: 5.8, w: 8.0, d: 0.08, mat: this.palette.emissiveAmber },
      { x: 8.0, z: 5.0, w: 0.08, d: 1.6, mat: this.palette.emissiveAmber },
    ];

    for (const lane of laneSpec) {
      const geo = this.tracker.trackGeometry(new THREE.BoxGeometry(lane.w, 0.004, lane.d));
      const strip = new THREE.Mesh(geo, lane.mat);
      strip.position.set(lane.x, 0.004, lane.z);
      group.add(strip);
    }

    // Flush floor power cable tracks running from Central Console (2.5, -2.5) to walls
    const cableTrackGeoA = this.tracker.trackGeometry(new THREE.BoxGeometry(0.26, 0.012, 16.5));
    const cableTrackA = new THREE.Mesh(cableTrackGeoA, this.palette.cableSheath);
    cableTrackA.position.set(2.5, 0.006, -11.6);
    group.add(cableTrackA);

    const cableTrackGeoB = this.tracker.trackGeometry(new THREE.BoxGeometry(11.5, 0.012, 0.26));
    const cableTrackB = new THREE.Mesh(cableTrackGeoB, this.palette.cableSheath);
    cableTrackB.position.set(-14.2, 0.006, -11.0);
    group.add(cableTrackB);

    this.root.add(group);
  }

  private createAlignedBoxGeometry(box: LabBoxDefinition): THREE.BoxGeometry {
    const geo = new THREE.BoxGeometry(box.size.x, box.size.y, box.size.z);
    // Scale UVs cleanly by box world dimensions so modular textures stay crisp without stretching
    if (box.material === 'wall' || box.material === 'corridor') {
      const uv = geo.attributes.uv;
      if (uv) {
        const horizScale = Math.max(box.size.x, box.size.z) / 10;
        const vertScale = box.size.y / 5;
        for (let i = 0; i < uv.count; i++) {
          uv.setXY(i, uv.getX(i) * horizScale, uv.getY(i) * vertScale);
        }
        uv.needsUpdate = true;
      }
    }
    return this.tracker.trackGeometry(geo);
  }
}
