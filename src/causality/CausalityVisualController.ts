import * as THREE from 'three';
import type { RealityMode } from '../reality/RealityTypes';
import {
  CAUSALITY_EMERGENCY_STATION_DEF,
  CAUSALITY_PISTON_POSITIONS,
  CAUSALITY_POWER_TERMINAL_DEF,
  CAUSALITY_SHUTTLE_POSITIONS,
} from './CausalityConfig';
import type { CausalitySnapshot, CausalityVisualDriver } from './CausalityTypes';

/**
 * Physical and Diagnostic Three.js visuals for **THE CAUSALITY PROTOCOL** inside Structural
 * Foundry: Rendered-Mode power distribution console, Diagnostic fractured/repaired circuit link,
 * fault beacon strip, operational/isolated power conduits, and maintenance emergency beacons.
 */
export class CausalityVisualController implements CausalityVisualDriver {
  readonly group = new THREE.Group();

  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];

  private readonly terminalRoot = new THREE.Group();
  private readonly terminalScreenMat: THREE.MeshStandardMaterial;
  private readonly terminalRingMat: THREE.MeshStandardMaterial;
  private readonly faultSparkMat: THREE.MeshStandardMaterial;
  private readonly conduitBusMat: THREE.MeshStandardMaterial;
  private readonly backupBusMat: THREE.MeshStandardMaterial;
  private readonly mainGateBeaconMat: THREE.MeshStandardMaterial;
  private readonly maintBeaconMat: THREE.MeshStandardMaterial;

  private readonly fracturedGapLeft: THREE.Mesh;
  private readonly fracturedGapRight: THREE.Mesh;
  private readonly repairedBridgeMesh: THREE.Mesh;
  private readonly emergRing: THREE.Mesh;
  private readonly shuttleGroup = new THREE.Group();
  private readonly pistonGroup = new THREE.Group();
  private disposed = false;

  constructor() {
    this.group.name = 'aetherion-causality-protocol';

    const housingMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xdfe6ee, roughness: 0.4, metalness: 0.22 }),
    );
    const frameMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x455260, roughness: 0.44, metalness: 0.65 }),
    );
    const copperMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xc27a3d, roughness: 0.35, metalness: 0.78 }),
    );
    this.terminalScreenMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf4b942, emissive: 0xc87d1a, emissiveIntensity: 0.78 }),
    );
    this.terminalRingMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xffe082, emissive: 0xe69524, emissiveIntensity: 0.8 }),
    );
    this.faultSparkMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xff6b52, emissive: 0xe03d24, emissiveIntensity: 0.92 }),
    );
    this.conduitBusMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x3b4856, emissive: 0x1a2630, emissiveIntensity: 0.28 }),
    );
    this.backupBusMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x2c3f4a, emissive: 0x1a2d36, emissiveIntensity: 0.25 }),
    );
    this.mainGateBeaconMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xe05244, emissive: 0xc93528, emissiveIntensity: 0.85 }),
    );
    this.maintBeaconMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x4d5966, emissive: 0x242e38, emissiveIntensity: 0.25 }),
    );

    // 1. Power Distribution Terminal Console (Rendered Mode)
    this.terminalRoot.name = CAUSALITY_POWER_TERMINAL_DEF.id;
    this.terminalRoot.position.set(
      CAUSALITY_POWER_TERMINAL_DEF.position.x,
      CAUSALITY_POWER_TERMINAL_DEF.position.y,
      CAUSALITY_POWER_TERMINAL_DEF.position.z,
    );
    this.terminalRoot.rotation.y = CAUSALITY_POWER_TERMINAL_DEF.facingYawRad;
    const ped = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.92, 1.08, 0.56)), frameMat);
    ped.position.y = 0.54;
    const cowl = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(1.0, 0.42, 0.46)), housingMat);
    cowl.position.set(0, 1.24, -0.02);
    cowl.rotation.x = -0.32;
    const scr = new THREE.Mesh(this.trackGeo(new THREE.PlaneGeometry(0.72, 0.24)), this.terminalScreenMat);
    scr.position.set(0, 1.29, 0.22);
    scr.rotation.x = -0.32;
    const breakerRing = new THREE.Mesh(
      this.trackGeo(new THREE.TorusGeometry(0.16, 0.03, 8, 18)),
      this.terminalRingMat,
    );
    breakerRing.position.set(0, 0.72, 0.29);
    this.terminalRoot.add(ped, cowl, scr, breakerRing);
    this.group.add(this.terminalRoot);

    // 2. Structural Fault Circuit Pylon & Fractured Busbars (x: 13.2, z: -55.2)
    const faultRoot = new THREE.Group();
    faultRoot.position.set(13.2, 0, -55.2);
    const pylon = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.6, 2.2, 0.6)), frameMat);
    pylon.position.y = 1.1;
    // Firmly anchored into pylon sides (±0.30) with a distinct center fracture gap at y = 2.25
    const stubGeo = this.trackGeo(new THREE.BoxGeometry(0.56, 0.2, 0.2));
    this.fracturedGapLeft = new THREE.Mesh(stubGeo, this.faultSparkMat);
    this.fracturedGapLeft.position.set(-0.54, 2.25, 0);
    this.fracturedGapRight = new THREE.Mesh(stubGeo, this.faultSparkMat);
    this.fracturedGapRight.position.set(0.54, 2.25, 0);
    // Slightly proud copper sleeve encasing the materialized 1.85 x 0.24 x 0.28 conduit (no 6-face Z-fighting)
    this.repairedBridgeMesh = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(1.9, 0.28, 0.32)),
      copperMat,
    );
    this.repairedBridgeMesh.position.set(0, 2.25, 0);
    this.repairedBridgeMesh.visible = false;
    faultRoot.add(pylon, this.fracturedGapLeft, this.fracturedGapRight, this.repairedBridgeMesh);
    this.group.add(faultRoot);

    // 3. Conduit Trunk Lines (Main Route north along ramp vs Backup Route to Maintenance)
    const mainConduit = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(11.0, 0.14, 0.24)),
      this.conduitBusMat,
    );
    mainConduit.position.set(13.5, 0.08, -60.2);
    // Stops cleanly before emergency station pad at z = -65.7 (no plinth overlap)
    const backupConduit = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(0.24, 0.14, 5.1)),
      this.backupBusMat,
    );
    backupConduit.position.set(21.5, 0.08, -63.05);
    this.group.add(mainConduit, backupConduit);

    // 4. Kinematic Transfer Shuttle Accent Rig (proud trim & fin around ModularFacilityKit kinematic box — zero Z-fighting)
    this.shuttleGroup.position.set(
      CAUSALITY_SHUTTLE_POSITIONS.disengaged.x,
      CAUSALITY_SHUTTLE_POSITIONS.disengaged.y,
      CAUSALITY_SHUTTLE_POSITIONS.disengaged.z,
    );
    const shuttleTrim = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(2.18, 0.18, 1.66)),
      this.conduitBusMat,
    );
    shuttleTrim.position.y = -0.28;
    const shuttleFin = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(0.42, 0.14, 1.18)),
      frameMat,
    );
    shuttleFin.position.y = 0.46;
    this.shuttleGroup.add(shuttleTrim, shuttleFin);
    this.group.add(this.shuttleGroup);

    // 5. Kinematic Backup Piston Accent Rig (proud collar & support stem around ModularFacilityKit box — zero Z-fighting)
    this.pistonGroup.position.set(
      CAUSALITY_PISTON_POSITIONS.stowed.x,
      CAUSALITY_PISTON_POSITIONS.stowed.y,
      CAUSALITY_PISTON_POSITIONS.stowed.z,
    );
    const pistonCollar = new THREE.Mesh(
      this.trackGeo(new THREE.CylinderGeometry(0.68, 0.68, 0.2, 12)),
      this.backupBusMat,
    );
    pistonCollar.position.y = 0.42;
    const pistonShaft = new THREE.Mesh(
      this.trackGeo(new THREE.CylinderGeometry(0.26, 0.3, 0.95, 10)),
      frameMat,
    );
    pistonShaft.position.y = -1.07;
    this.pistonGroup.add(pistonCollar, pistonShaft);
    this.group.add(this.pistonGroup);

    // 6. Status Beacons aligned to Main Route Gate (Z-aligned) & Maintenance Lintel face (unburied)
    const mainBeaconGeo = this.trackGeo(new THREE.BoxGeometry(0.24, 0.18, 1.4));
    const mainBeacon = new THREE.Mesh(mainBeaconGeo, this.mainGateBeaconMat);
    mainBeacon.position.set(19.2, 3.74, -58.2);
    const maintBeaconGeo = this.trackGeo(new THREE.BoxGeometry(1.4, 0.18, 0.2));
    const maintBeacon = new THREE.Mesh(maintBeaconGeo, this.maintBeaconMat);
    maintBeacon.position.set(21.5, 4.02, -61.88);
    this.emergRing = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(1.24, 0.04, 0.96)),
      this.backupBusMat,
    );
    this.emergRing.position.set(
      CAUSALITY_EMERGENCY_STATION_DEF.position.x,
      0.02,
      CAUSALITY_EMERGENCY_STATION_DEF.position.z,
    );
    this.group.add(mainBeacon, maintBeacon, this.emergRing);
  }

  syncState(snapshot: CausalitySnapshot, currentReality: RealityMode): void {
    if (this.disposed) return;

    const inRendered = currentReality === 'RENDERED';
    this.terminalRoot.visible = inRendered;
    this.emergRing.visible = inRendered;

    const repaired = snapshot.circuitCondition === 'REPAIRED';
    this.repairedBridgeMesh.visible = repaired;
    this.fracturedGapLeft.visible = !repaired;
    this.fracturedGapRight.visible = !repaired;

    this.shuttleGroup.position.set(
      snapshot.shuttlePosition.x,
      snapshot.shuttlePosition.y,
      snapshot.shuttlePosition.z,
    );
    this.pistonGroup.position.set(
      snapshot.backupPistonPosition.x,
      snapshot.backupPistonPosition.y,
      snapshot.backupPistonPosition.z,
    );

    if (snapshot.gridCondition === 'MAIN_RESTORED') {
      this.terminalScreenMat.color.setHex(0x62e5bd);
      this.terminalScreenMat.emissive.setHex(0x28b88c);
      this.terminalRingMat.color.setHex(0x8ff5d4);
      this.terminalRingMat.emissive.setHex(0x47e8b6);
      this.conduitBusMat.color.setHex(0x52b6f0);
      this.conduitBusMat.emissive.setHex(0x2e9de0);
      this.mainGateBeaconMat.color.setHex(0x6cf0be);
      this.mainGateBeaconMat.emissive.setHex(0x3ad99c);
    } else if (snapshot.gridCondition === 'ISOLATED_BACKUP') {
      this.terminalScreenMat.color.setHex(0xee6c60);
      this.terminalScreenMat.emissive.setHex(0xd9483b);
      this.terminalRingMat.color.setHex(0xff8e7d);
      this.terminalRingMat.emissive.setHex(0xff6b57);
      this.conduitBusMat.color.setHex(0xb8443a);
      this.conduitBusMat.emissive.setHex(0x9e2c22);
      this.mainGateBeaconMat.color.setHex(0xe85a4d);
      this.mainGateBeaconMat.emissive.setHex(0xd93829);
    } else {
      this.terminalScreenMat.color.setHex(repaired ? 0x70c4f5 : 0xf4b942);
      this.terminalScreenMat.emissive.setHex(repaired ? 0x35a4e8 : 0xc87d1a);
      this.terminalRingMat.color.setHex(repaired ? 0x99dfff : 0xffe082);
      this.terminalRingMat.emissive.setHex(repaired ? 0x5fd0ff : 0xe69524);
      this.conduitBusMat.color.setHex(0x3b4856);
      this.conduitBusMat.emissive.setHex(0x1a2630);
      this.mainGateBeaconMat.color.setHex(0xe05244);
      this.mainGateBeaconMat.emissive.setHex(0xc93528);
    }

    const backupAuthorized =
      snapshot.backupPowerState === 'ACTIVE' ||
      snapshot.backupPowerState === 'TRANSFERRED_TO_MAIN';
    if (backupAuthorized) {
      this.backupBusMat.color.setHex(0x69c7ff);
      this.backupBusMat.emissive.setHex(0x38b6ff);
      this.maintBeaconMat.color.setHex(0x7be8b5);
      this.maintBeaconMat.emissive.setHex(0x52d49a);
    } else {
      this.backupBusMat.color.setHex(0x2c3f4a);
      this.backupBusMat.emissive.setHex(0x1a2d36);
      this.maintBeaconMat.color.setHex(0x4d5966);
      this.maintBeaconMat.emissive.setHex(0x242e38);
    }
  }

  setObjectPosition(objectId: string, position: { x: number; y: number; z: number }): void {
    if (objectId === 'causality-main-shuttle') {
      this.shuttleGroup.position.set(position.x, position.y, position.z);
    } else if (objectId === 'causality-backup-piston') {
      this.pistonGroup.position.set(position.x, position.y, position.z);
    }
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.group.clear();
    for (const g of this.geometries) g.dispose();
    this.geometries.length = 0;
    for (const m of this.materials) m.dispose();
    this.materials.length = 0;
  }

  private trackGeo<T extends THREE.BufferGeometry>(geo: T): T {
    this.geometries.push(geo);
    return geo;
  }

  private trackMat<T extends THREE.Material>(mat: T): T {
    this.materials.push(mat);
    return mat;
  }
}
