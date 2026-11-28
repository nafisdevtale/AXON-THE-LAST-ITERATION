import * as THREE from 'three';
import type { FacilityMaterialPalette } from './FacilityMaterials';
import type { GeometryTracker } from './ModularFacilityKit';

export interface AnimatedFacilityHandle {
  update(deltaSeconds: number): void;
}

/**
 * Populates the AETHERION research facility with constructed environmental props:
 * - Central Telemetry Core Console (aligned directly onto cover-block-center)
 * - Recessed ventilation grilles with rotating turbine fans
 * - Wall-mounted diagnostic/power relay cabinets & overhead cable bundles
 * - North Wall Reactor / Cooling Manifold showcase
 */
export function buildFacilityDetails(
  root: THREE.Group,
  palette: FacilityMaterialPalette,
  tracker: GeometryTracker,
): AnimatedFacilityHandle {
  const detailsGroup = new THREE.Group();
  detailsGroup.name = 'aetherion-environmental-details';

  const rotatingRotors: Array<{ mesh: THREE.Object3D; speed: number; axis: 'z' | 'y' }> = [];

  // Shared pulse material clones so animated intensity changes don't affect static trims
  const pulsingCyan = tracker.trackMaterial(palette.emissiveCyan.clone());
  const pulsingAmber = tracker.trackMaterial(palette.emissiveAmber.clone());

  // 1. Central Telemetry Core Console (footprint strictly within cover-block-center: x=2.5, z=-2.5, 1.8x1.4x1.8)
  buildCentralTelemetryConsole(detailsGroup, palette, tracker, pulsingCyan, pulsingAmber);

  // 2. Recessed Wall Ventilation Units with Spinning Fans (mounted flush on North & West walls)
  const ventPlacements: Array<{ x: number; y: number; z: number; ry: number; speed: number }> = [
    { x: -12.0, y: 2.3, z: -19.95, ry: 0, speed: 3.4 },
    { x: 14.0, y: 2.3, z: -19.95, ry: 0, speed: -2.9 },
    { x: -19.95, y: 2.3, z: -6.0, ry: Math.PI / 2, speed: 3.1 },
    { x: -19.95, y: 2.3, z: 6.0, ry: Math.PI / 2, speed: -3.6 },
  ];
  for (const vp of ventPlacements) {
    const rotor = buildWallVentUnit(detailsGroup, palette, tracker, vp);
    rotatingRotors.push({ mesh: rotor, speed: vp.speed, axis: 'z' });
  }

  // 3. Overhead Cable Conduits & Pipe Junctions (y >= 2.8m so zero collision interference)
  buildOverheadPipesAndJunctions(detailsGroup, palette, tracker, pulsingCyan);

  // 4. North Wall Cooling Manifold / Containment Turbine (x = 2.5, z = -19.5, y = 2.6..5.4m)
  const mainTurbineRing = buildNorthCoolingManifold(detailsGroup, palette, tracker, pulsingCyan, pulsingAmber);
  rotatingRotors.push({ mesh: mainTurbineRing, speed: 0.75, axis: 'z' });

  root.add(detailsGroup);

  let elapsed = 0;
  return {
    update(deltaSeconds: number): void {
      const dt = Math.min(0.1, Math.max(0, deltaSeconds));
      elapsed += dt;

      for (const item of rotatingRotors) {
        if (item.axis === 'z') {
          item.mesh.rotation.z += item.speed * dt;
        } else {
          item.mesh.rotation.y += item.speed * dt;
        }
      }

      // Calm breathing telemetry modulation (avoids strobing/visual noise)
      pulsingCyan.emissiveIntensity = 1.2 + Math.sin(elapsed * 2.1) * 0.25;
      pulsingAmber.emissiveIntensity = 1.15 + Math.sin(elapsed * 1.4 + 1.0) * 0.3;
    },
  };
}

function buildCentralTelemetryConsole(
  parent: THREE.Group,
  palette: FacilityMaterialPalette,
  tracker: GeometryTracker,
  pulsingCyan: THREE.MeshStandardMaterial,
  pulsingAmber: THREE.MeshStandardMaterial,
): void {
  const consoleGroup = new THREE.Group();
  consoleGroup.name = 'central-telemetry-console';
  consoleGroup.position.set(2.5, 0, -2.5);

  // Corner structural bumpers (flush within 1.8m x 1.8m collider footprint)
  const bumperGeo = tracker.trackGeometry(new THREE.BoxGeometry(0.24, 1.44, 0.24));
  for (const [bx, bz] of [
    [-0.79, -0.79],
    [0.79, -0.79],
    [-0.79, 0.79],
    [0.79, 0.79],
  ] as const) {
    const bumper = new THREE.Mesh(bumperGeo, palette.darkStructuralBeam);
    bumper.position.set(bx, 0.72, bz);
    bumper.castShadow = true;
    consoleGroup.add(bumper);
  }

  // Side server rack cyan blade arrays (flush on X/Z sides)
  const bladeGeo = tracker.trackGeometry(new THREE.BoxGeometry(0.04, 0.8, 0.1));
  for (let i = -2; i <= 2; i++) {
    const bladeEast = new THREE.Mesh(bladeGeo, pulsingCyan);
    bladeEast.position.set(0.91, 0.7, i * 0.22);
    consoleGroup.add(bladeEast);

    const bladeWest = new THREE.Mesh(bladeGeo, pulsingCyan);
    bladeWest.position.set(-0.91, 0.7, i * 0.22);
    consoleGroup.add(bladeWest);
  }

  // Sloped monitor deck perched on top of the 1.4m block (y = 1.4..1.85m)
  const hoodGeo = tracker.trackGeometry(new THREE.BoxGeometry(1.4, 0.42, 0.7));
  const hood = new THREE.Mesh(hoodGeo, palette.darkStructuralBeam);
  hood.position.set(0, 1.56, 0);
  hood.castShadow = true;
  consoleGroup.add(hood);

  // Dual screens facing South (spawn side) and North (corridor/platform side)
  const screenGeo = tracker.trackGeometry(new THREE.PlaneGeometry(1.22, 0.56));
  const screenSouth = new THREE.Mesh(screenGeo, palette.consoleScreen);
  screenSouth.position.set(0, 1.62, 0.36);
  screenSouth.rotation.x = -0.35;
  consoleGroup.add(screenSouth);

  const screenNorth = new THREE.Mesh(screenGeo, palette.consoleScreen);
  screenNorth.position.set(0, 1.62, -0.36);
  screenNorth.rotation.y = Math.PI;
  screenNorth.rotation.x = -0.35;
  consoleGroup.add(screenNorth);

  // Amber interactive status indicator strip along top crown
  const indicatorGeo = tracker.trackGeometry(new THREE.BoxGeometry(0.9, 0.05, 0.08));
  const indicator = new THREE.Mesh(indicatorGeo, pulsingAmber);
  indicator.position.set(0, 1.8, 0);
  consoleGroup.add(indicator);

  parent.add(consoleGroup);
}

function buildWallVentUnit(
  parent: THREE.Group,
  palette: FacilityMaterialPalette,
  tracker: GeometryTracker,
  placement: { x: number; y: number; z: number; ry: number },
): THREE.Object3D {
  const ventGroup = new THREE.Group();
  ventGroup.position.set(placement.x, placement.y, placement.z);
  ventGroup.rotation.y = placement.ry;

  // Outer bevel frame (0.06m proud of wall at y = 2.3m — above player eye height)
  const frameGeo = tracker.trackGeometry(new THREE.BoxGeometry(1.8, 1.4, 0.08));
  const frame = new THREE.Mesh(frameGeo, palette.darkStructuralBeam);
  frame.position.set(0, 0, 0.04);
  ventGroup.add(frame);

  // Dark recess backing
  const backGeo = tracker.trackGeometry(new THREE.PlaneGeometry(1.5, 1.1));
  const back = new THREE.Mesh(backGeo, palette.cableSheath);
  back.position.set(0, 0, 0.082);
  ventGroup.add(back);

  // Spinning 4-blade turbine rotor
  const rotorGroup = new THREE.Group();
  rotorGroup.position.set(0, 0, 0.09);
  const bladeGeo = tracker.trackGeometry(new THREE.BoxGeometry(0.92, 0.12, 0.02));
  const bladeA = new THREE.Mesh(bladeGeo, palette.paintedMetal);
  const bladeB = new THREE.Mesh(bladeGeo, palette.paintedMetal);
  bladeB.rotation.z = Math.PI / 2;
  rotorGroup.add(bladeA, bladeB);
  ventGroup.add(rotorGroup);

  // Protective louvered grille
  const grilleGeo = tracker.trackGeometry(new THREE.PlaneGeometry(1.54, 1.14));
  const grille = new THREE.Mesh(grilleGeo, palette.ventGrille);
  grille.position.set(0, 0, 0.11);
  ventGroup.add(grille);

  parent.add(ventGroup);
  return rotorGroup;
}

function buildOverheadPipesAndJunctions(
  parent: THREE.Group,
  palette: FacilityMaterialPalette,
  tracker: GeometryTracker,
  pulsingCyan: THREE.MeshStandardMaterial,
): void {
  // Overhead industrial coolant/power pipes running horizontally along North & West walls (y = 4.6..5.1m)
  const pipeGeoNS = tracker.trackGeometry(new THREE.CylinderGeometry(0.11, 0.11, 38, 12));
  for (const [py, px] of [
    [4.75, -19.65],
    [5.1, -19.65],
  ] as const) {
    const pipe = new THREE.Mesh(pipeGeoNS, palette.paintedMetal);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(px, py, 0);
    parent.add(pipe);
  }

  const pipeGeoEW = tracker.trackGeometry(new THREE.CylinderGeometry(0.11, 0.11, 38, 12));
  for (const [py, pz] of [
    [4.75, -19.65],
    [5.1, -19.65],
  ] as const) {
    const pipe = new THREE.Mesh(pipeGeoEW, palette.paintedMetal);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(0, py, pz);
    parent.add(pipe);
  }

  // Vertical riser conduits mounted flush on North Wall leading down into floor cable tracks
  const riserGeo = tracker.trackGeometry(new THREE.CylinderGeometry(0.08, 0.08, 5.5, 10));
  for (const rx of [2.2, 2.8]) {
    const riser = new THREE.Mesh(riserGeo, palette.cableSheath);
    riser.position.set(rx, 2.75, -19.9);
    parent.add(riser);
  }

  // Power junction boxes along South & West upper walls with subtle cyan indicator bars
  const boxGeo = tracker.trackGeometry(new THREE.BoxGeometry(1.1, 0.8, 0.25));
  const ledGeo = tracker.trackGeometry(new THREE.BoxGeometry(0.65, 0.06, 0.04));
  for (const jx of [-10, 0, 10]) {
    const junction = new THREE.Mesh(boxGeo, palette.darkStructuralBeam);
    junction.position.set(jx, 3.2, 19.86);
    parent.add(junction);

    const led = new THREE.Mesh(ledGeo, pulsingCyan);
    led.position.set(jx, 3.35, 19.72);
    parent.add(led);
  }
}

function buildNorthCoolingManifold(
  parent: THREE.Group,
  palette: FacilityMaterialPalette,
  tracker: GeometryTracker,
  pulsingCyan: THREE.MeshStandardMaterial,
  pulsingAmber: THREE.MeshStandardMaterial,
): THREE.Object3D {
  const bay = new THREE.Group();
  bay.name = 'north-cooling-manifold';
  bay.position.set(2.5, 3.6, -19.65);

  // Industrial wall housing (y = 2.1..5.1m — completely above walkable floor)
  const housingGeo = tracker.trackGeometry(new THREE.BoxGeometry(4.4, 2.9, 0.55));
  const housing = new THREE.Mesh(housingGeo, palette.darkStructuralBeam);
  bay.add(housing);

  // Rotating torus ring turbine centerpiece
  const torusGeo = tracker.trackGeometry(new THREE.TorusGeometry(0.95, 0.14, 12, 28));
  const turbineRing = new THREE.Mesh(torusGeo, palette.paintedMetal);
  turbineRing.position.set(0, 0, 0.34);

  const spokeGeo = tracker.trackGeometry(new THREE.BoxGeometry(1.75, 0.1, 0.08));
  const spokeA = new THREE.Mesh(spokeGeo, palette.emissiveBlue);
  const spokeB = new THREE.Mesh(spokeGeo, palette.emissiveBlue);
  spokeB.rotation.z = Math.PI / 2;
  turbineRing.add(spokeA, spokeB);
  bay.add(turbineRing);

  // Central glowing core disk
  const coreGeo = tracker.trackGeometry(new THREE.CylinderGeometry(0.32, 0.32, 0.16, 20));
  const core = new THREE.Mesh(coreGeo, pulsingCyan);
  core.rotation.x = Math.PI / 2;
  core.position.set(0, 0, 0.32);
  bay.add(core);

  // Flanking amber calibration beacons
  const beaconGeo = tracker.trackGeometry(new THREE.BoxGeometry(0.14, 1.8, 0.1));
  for (const bx of [-1.75, 1.75]) {
    const beacon = new THREE.Mesh(beaconGeo, pulsingAmber);
    beacon.position.set(bx, 0, 0.32);
    bay.add(beacon);
  }

  parent.add(bay);
  return turbineRing;
}
