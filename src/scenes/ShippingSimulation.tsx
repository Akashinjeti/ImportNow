import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Pause, Play } from 'lucide-react';
import { VOYAGE_STAGES } from '../data/shipments';
import { ChinaFlag, IndiaFlag } from '../components/Flags';
import {
  createBrandedContainerTexture,
  createBridgeWindowsTexture,
  createChinaFlagTexture,
  createConcreteApronTexture,
  createContactShadowTexture,
  createContainerBumpTexture,
  createContainerRearDoorsTexture,
  createHullBrandingTexture,
  createIndiaFlagTexture,
  createLicensePlateTexture,
  createPortRoadTexture,
  createSkylineTowerTexture,
  createTruckCabFairingTexture,
  createTruckDoorTexture,
  createWarehouseFacadeTexture,
  createWaterNormalFallbackTexture,
} from './portTextures';
import { createMaritimeSkyDome, createRealisticOcean } from './oceanShader';
import { detectSoftwareGl, scheduleAfterDraw } from '../utils/webgl';

interface StagePose {
  camPos: [number, number, number];
  camLook: [number, number, number];
  craneLift: number; // 0 = hoisted high, 1 = lowered flush onto ship deck
  truckX: number; // local X along Chennai terminal dispatch road
}

const WORLD_SCALE = 1.38;
const SHANGHAI_ORIGIN: [number, number, number] = [-138, 0, -34];
const CHENNAI_ORIGIN: [number, number, number] = [138, 0, 10];

// Exact world berth positions aligned with WORLD_SCALE=1.38 Post-Panamax STS gantry cranes
const SHIP_BERTH_LOCAL_X = 0.8;
const SHIP_BERTH_LOCAL_Z = 3.65; // port hull (z=-2.80) sits 0.60 units off quay fenders (z=+0.25)

const SHANGHAI_SHIP_X = SHANGHAI_ORIGIN[0] + SHIP_BERTH_LOCAL_X * WORLD_SCALE; // -136.896
const SHANGHAI_SHIP_Z = SHANGHAI_ORIGIN[2] + SHIP_BERTH_LOCAL_Z * WORLD_SCALE; // -28.963
const CHENNAI_SHIP_X = CHENNAI_ORIGIN[0] + SHIP_BERTH_LOCAL_X * WORLD_SCALE;   //  139.104
const CHENNAI_SHIP_Z = CHENNAI_ORIGIN[2] + SHIP_BERTH_LOCAL_Z * WORLD_SCALE;   //   15.037

// Hero red IMPORTNOW container slot in ship-local coords (Bay 2, Front Starboard Row 4, Tier 3)
const HERO_SLOT_X = 2.35;
const HERO_SLOT_Y = 6.23;
const HERO_SLOT_Z = 2.08;

// Quay-local crane alignment (0.0000 mathematical error vs. ship hero slot)
const CRANE_HERO_LOCAL_X = SHIP_BERTH_LOCAL_X + HERO_SLOT_X; // +3.15
const CRANE_RAIL_CENTER_Z = -3.05;
const CRANE_TROLLEY_LOCAL_Z = SHIP_BERTH_LOCAL_Z + HERO_SLOT_Z - CRANE_RAIL_CENTER_Z; // +8.78
const CRANE_TROLLEY_LOCAL_Y = 12.95;
const QUAY_DECK_Y = 1.84;
const HANGING_BOX_OFFSET_Y = 0.58;
const CRANE_DROP_HIGH = 1.85;
const CRANE_DROP_LANDED = QUAY_DECK_Y + CRANE_TROLLEY_LOCAL_Y - HANGING_BOX_OFFSET_Y - HERO_SLOT_Y; // 7.98

const STAGE_POSES: StagePose[] = [
  // Stage 1 (Day 0): Shanghai mega-port wide establishing view (enlarged cranes, CN flag, massive ULCV)
  {
    camPos: [-171, 18.8, 15.0],
    camLook: [-137, 8.2, -27.5],
    craneLift: 0,
    truckX: 2.5,
  },
  // Stage 2 (Day 2): Dockside QC close-up at Shanghai terminal
  {
    camPos: [-156, 13.5, 5.0],
    camLook: [-135, 7.8, -28.0],
    craneLift: 0.48,
    truckX: 2.5,
  },
  // Stage 3 (Day 7): Red STS crane lowers highlighted IMPORTNOW container flush into open Bay 2 deck slot
  {
    camPos: [-157, 16.8, 9.5],
    camLook: [-134, 9.0, -26.5],
    craneLift: 1.0,
    truckX: 2.5,
  },
  // Stage 4 (Day 25): Pure open-ocean voyage — colossal ULCV carving across 4K sapphire sea (clear horizon!)
  {
    camPos: [-18.5, 13.6, 75.5],
    camLook: [3.5, 6.2, 35.5],
    craneLift: 0,
    truckX: 2.5,
  },
  // Stage 5 (Day 31): Chennai Port Arrival — massive ULCV berthed cleanly beneath charcoal cranes & IN flag
  {
    camPos: [103.5, 18.6, 56.5],
    camLook: [135.5, 8.4, 11.5],
    craneLift: 0,
    truckX: 2.5,
  },
  // Stage 6 (Day 35): Doorstep delivery — hero close-up of realistic 18-wheeler IMPORTNOW lorry rolling out
  {
    camPos: [101.5, 6.6, 16.8],
    camLook: [113.5, 4.4, 5.5],
    craneLift: 0,
    truckX: -17.5,
  },
];

// Realistic global maritime container fleet palette
const CONTAINER_COLORS = [
  '#1d4ed8',
  '#b91c1c',
  '#d97706',
  '#15803d',
  '#0f766e',
  '#334155',
  '#cbd5e1',
  '#c2410c',
  '#1e3a8a',
  '#0369a1',
];

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function buildGantryCrane(accentHex: number, darkSteel: boolean): {
  group: THREE.Group;
  trolley: THREE.Group;
  cables: THREE.Mesh[];
  spreaderGroup: THREE.Group;
} {
  const group = new THREE.Group();
  const beamMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    roughness: darkSteel ? 0.46 : 0.4,
    metalness: darkSteel ? 0.44 : 0.3,
  });
  const bogieMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.48 });
  const whiteCabMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.46, metalness: 0.14 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.16, metalness: 0.55 });
  const cableMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.52 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.38, metalness: 0.24 });

  // Rail bogie wheel trucks sitting flush on quay steel crane rails
  const legPositions: Array<[number, number]> = [
    [-2.45, -2.2],
    [2.45, -2.2],
    [-2.45, 2.2],
    [2.45, 2.2],
  ];
  const bogieGeo = new THREE.BoxGeometry(1.65, 0.54, 0.74);
  const legGeo = new THREE.BoxGeometry(0.48, 13.9, 0.48);

  legPositions.forEach(([x, z]) => {
    const bogie = new THREE.Mesh(bogieGeo, bogieMat);
    bogie.position.set(x, 0.28, z);
    bogie.castShadow = true;
    group.add(bogie);

    const leg = new THREE.Mesh(legGeo, beamMat);
    leg.position.set(x, 7.25, z);
    leg.castShadow = true;
    leg.receiveShadow = true;
    group.add(leg);
  });

  // Portal cross girders + diagonal X-bracing on sides (generous clearance for 18-wheeler underneath)
  const portalFront = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.54, 0.5), beamMat);
  portalFront.position.set(0, 5.2, 2.2);
  portalFront.castShadow = true;
  group.add(portalFront);
  const portalBack = portalFront.clone();
  portalBack.position.set(0, 5.2, -2.2);
  group.add(portalBack);

  const addBrace = (p1: THREE.Vector3, p2: THREE.Vector3, radius = 0.11, mat = beamMat) => {
    const dist = p1.distanceTo(p2);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, dist, 6), mat);
    bar.position.copy(p1).add(p2).multiplyScalar(0.5);
    bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p2.clone().sub(p1).normalize());
    bar.castShadow = true;
    group.add(bar);
  };

  [-2.45, 2.45].forEach((x) => {
    const sideTie = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 4.8), beamMat);
    sideTie.position.set(x, 5.2, 0);
    group.add(sideTie);
    addBrace(new THREE.Vector3(x, 5.3, -2.1), new THREE.Vector3(x, 13.2, 2.1), 0.115);
    addBrace(new THREE.Vector3(x, 5.3, 2.1), new THREE.Vector3(x, 13.2, -2.1), 0.115);
  });

  // Twin overhanging Post-Panamax box-girder boom rails (+Z reaching cleanly across 4-row ULCV)
  const boomLeft = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 21.4), beamMat);
  boomLeft.position.set(-2.25, 13.45, 3.6);
  boomLeft.castShadow = true;
  group.add(boomLeft);
  const boomRight = boomLeft.clone();
  boomRight.position.set(2.25, 13.45, 3.6);
  group.add(boomRight);

  for (let z = -6.2; z <= 13.8; z += 2.85) {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.3, 0.3), beamMat);
    strut.position.set(0, 13.45, z);
    group.add(strut);
  }

  // Towering A-frame upper tower apex
  [-2.25, 2.25].forEach((x) => {
    addBrace(new THREE.Vector3(x, 13.55, 2.2), new THREE.Vector3(x, 21.0, -1.4), 0.24);
    addBrace(new THREE.Vector3(x, 13.55, -2.2), new THREE.Vector3(x, 21.0, -1.4), 0.24);
  });

  const apexBeam = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.48, 0.48), beamMat);
  apexBeam.position.set(0, 21.0, -1.4);
  group.add(apexBeam);

  // Diagonal steel forestays & backstays from A-frame apex to boom tips
  [-2.25, 2.25].forEach((x) => {
    addBrace(new THREE.Vector3(x, 21.0, -1.4), new THREE.Vector3(x, 13.6, 13.8), 0.06, cableMat);
    addBrace(new THREE.Vector3(x, 21.0, -1.4), new THREE.Vector3(x, 13.6, 6.8), 0.06, cableMat);
    addBrace(new THREE.Vector3(x, 21.0, -1.4), new THREE.Vector3(x, 13.6, -6.6), 0.07, cableMat);
  });

  // White machinery house on upper rear boom
  const machHouse = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.85, 3.8), whiteCabMat);
  machHouse.position.set(0, 14.65, -3.2);
  machHouse.castShadow = true;
  group.add(machHouse);

  // Trolley + operator glass cabin + 4 hoist cables + yellow telescopic spreader
  const trolley = new THREE.Group();
  trolley.position.set(0, CRANE_TROLLEY_LOCAL_Y, CRANE_TROLLEY_LOCAL_Z);

  const trolleyFrame = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.52, 2.15), whiteCabMat);
  trolley.add(trolleyFrame);

  const opCab = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.02, 1.32), whiteCabMat);
  opCab.position.set(1.08, -0.72, 0.2);
  trolley.add(opCab);
  const opGlass = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.56, 0.92), glassMat);
  opGlass.position.set(1.08, -0.84, 0.42);
  trolley.add(opGlass);

  const cableGeo = new THREE.CylinderGeometry(0.025, 0.025, 1, 6);
  const cables: THREE.Mesh[] = [
    new THREE.Mesh(cableGeo, cableMat),
    new THREE.Mesh(cableGeo, cableMat),
    new THREE.Mesh(cableGeo, cableMat),
    new THREE.Mesh(cableGeo, cableMat),
  ];
  cables.forEach((c) => trolley.add(c));

  const spreaderGroup = new THREE.Group();
  const spreaderBar = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.26, 1.16), yellowMat);
  spreaderBar.castShadow = true;
  spreaderGroup.add(spreaderBar);
  [-1.25, 1.25].forEach((sx) => {
    [-0.52, 0.52].forEach((sz) => {
      const flipper = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.14), bogieMat);
      flipper.position.set(sx, -0.16, sz);
      spreaderGroup.add(flipper);
    });
  });
  trolley.add(spreaderGroup);

  group.add(trolley);

  return { group, trolley, cables, spreaderGroup };
}

function buildWarehouse(roofHex: number, facadeTex: THREE.Texture): THREE.Group {
  const group = new THREE.Group();
  const frontMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: facadeTex, roughness: 0.72, metalness: 0.08 });
  const sideMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.78, metalness: 0.06 });
  const roofMat = new THREE.MeshStandardMaterial({ color: roofHex, roughness: 0.5, metalness: 0.18 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(11.4, 4.1, 6.4), [
    sideMat,
    sideMat,
    sideMat,
    sideMat,
    frontMat,
    sideMat,
  ]);
  body.position.y = 2.05;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const roofGeo = new THREE.CylinderGeometry(3.25, 3.25, 11.6, 22, 1, false, 0, Math.PI);
  roofGeo.rotateZ(Math.PI / 2);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.y = 4.1;
  roof.scale.set(1, 0.7, 1);
  roof.castShadow = true;
  group.add(roof);

  const eaves = new THREE.Mesh(new THREE.BoxGeometry(11.65, 0.18, 0.35), roofMat);
  eaves.position.set(0, 4.12, 3.25);
  group.add(eaves);

  return group;
}

function buildFlagPole(flagTex: THREE.Texture): { group: THREE.Group; cloth: THREE.Mesh } {
  const group = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.55 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.45, 10), poleMat);
  base.position.y = 0.22;
  group.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.11, 10.2, 12), poleMat);
  pole.position.y = 5.1;
  pole.castShadow = true;
  group.add(pole);

  const finial = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.7, roughness: 0.25 }),
  );
  finial.position.y = 10.32;
  group.add(finial);

  const clothGeo = new THREE.PlaneGeometry(3.2, 2.1, 16, 8);
  clothGeo.translate(1.6, 0, 0);
  const clothMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: flagTex,
    side: THREE.DoubleSide,
    roughness: 0.65,
  });
  const cloth = new THREE.Mesh(clothGeo, clothMat);
  cloth.position.set(0.06, 9.0, 0);
  cloth.castShadow = true;
  group.add(cloth);

  return { group, cloth };
}

/**
 * Builds a true lofted, flared & forward-raked parametric marine bow BufferGeometry
 * (narrow cutting stem at the waterline flaring smoothly outward up to the forecastle deck).
 */
function buildFlaredBowGeometry(
  xStart: number,
  yBottom: number,
  yTop: number,
  halfBeamBase: number,
  waterlineLen: number,
  deckLen: number,
  uSegs = 16,
  vSegs = 10,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];

  const evalHalfWidth = (u: number, v: number): number => {
    // At waterline (v=0), bow narrows sharply like a real ULCV knife-edge; at deck (v=1), flares broadly
    const flareExp = THREE.MathUtils.lerp(0.62, 1.48, Math.pow(v, 1.35));
    const widthProfile = Math.pow(Math.max(0, 1 - u), 1 / flareExp);
    const vBeamFactor = THREE.MathUtils.lerp(0.76, 1.0, Math.pow(v, 0.55));
    return halfBeamBase * vBeamFactor * widthProfile;
  };

  const evalX = (u: number, v: number): number => {
    // Forward-raked stem profile: sweeps gracefully forward as height increases
    const lenAtV = THREE.MathUtils.lerp(waterlineLen, deckLen, Math.pow(v, 1.15));
    return xStart + u * lenAtV;
  };

  const evalY = (u: number, v: number): number => {
    // Subtle maritime sheer rise toward the very tip of the forecastle bow
    const sheer = Math.pow(u, 2.0) * 0.42 * v;
    return THREE.MathUtils.lerp(yBottom, yTop, v) + sheer;
  };

  const addSideSurface = (sideSign: number) => {
    const baseVertex = positions.length / 3;
    for (let iv = 0; iv <= vSegs; iv++) {
      const v = iv / vSegs;
      for (let iu = 0; iu <= uSegs; iu++) {
        const u = iu / uSegs;
        const x = evalX(u, v);
        const y = evalY(u, v);
        const z = sideSign * evalHalfWidth(u, v);
        positions.push(x, y, z);
      }
    }
    const stride = uSegs + 1;
    for (let iv = 0; iv < vSegs; iv++) {
      for (let iu = 0; iu < uSegs; iu++) {
        const a = baseVertex + iv * stride + iu;
        const b = a + 1;
        const c = a + stride;
        const d = c + 1;
        if (sideSign > 0) {
          indices.push(a, b, d, a, d, c);
        } else {
          indices.push(a, d, b, a, c, d);
        }
      }
    }
  };

  // Starboard (+Z) and Port (-Z) flared curved bow plates
  addSideSurface(1);
  addSideSurface(-1);

  // Top forecastle deck cap closing the flared sheer edge
  const deckBase = positions.length / 3;
  for (let iu = 0; iu <= uSegs; iu++) {
    const u = iu / uSegs;
    const x = evalX(u, 1);
    const y = evalY(u, 1);
    const hw = evalHalfWidth(u, 1);
    positions.push(x, y, -hw);
    positions.push(x, y, hw);
  }
  for (let iu = 0; iu < uSegs; iu++) {
    const a = deckBase + iu * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, d, a, d, c);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Colossal, photorealistic Ultra-Large Container Vessel (ULCV):
 * - 26.2-unit monumental hull (36.2 world units!) with true custom-lofted flared & forward-raked bow,
 *   half-submerged hydrodynamic bulbous bow, anchor hawsepipes & heavy forged stockless anchors
 * - 2048px weathered steel hull livery with IMPORTNOW logo, Plimsoll & 16M draft scales
 * - 8-tier stepped white accommodation tower with 3D wrap-around catwalks & railings,
 *   raked panoramic wheelhouse glass with mullions, wide cantilevered bridge wings,
 *   faceted orange enclosed davit lifeboats, dual rotating radars & twin VSAT domes
 * - Sculpted raked marine funnel with air-intake louvres & twin stainless exhaust pipes
 * - 7 cargo bays x 5 rows x 4 tiers (~130 corrugated ISO containers + white reefers + lashing bridges)
 */
function buildContainerShip(
  maxAniso: number,
  containerBump: THREE.Texture,
): {
  group: THREE.Group;
  radarBarMain: THREE.Mesh;
  radarBarTop: THREE.Mesh;
  loadedSlotContainer: THREE.Mesh;
} {
  const group = new THREE.Group();

  const hullTex = createHullBrandingTexture(maxAniso);
  const hullSideMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: hullTex,
    roughness: 0.44,
    metalness: 0.34,
  });
  const hullDarkMat = new THREE.MeshStandardMaterial({
    color: 0x141921,
    roughness: 0.45,
    metalness: 0.36,
  });
  const antifoulMat = new THREE.MeshStandardMaterial({
    color: 0x8a1c20,
    roughness: 0.56,
    metalness: 0.14,
  });
  const deckSteelMat = new THREE.MeshStandardMaterial({
    color: 0x2b3645,
    roughness: 0.78,
    metalness: 0.22,
  });
  const hatchCoamingMat = new THREE.MeshStandardMaterial({
    color: 0x3a4758,
    roughness: 0.72,
    metalness: 0.28,
  });
  const whiteMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4f7fa,
    roughness: 0.34,
    metalness: 0.08,
    clearcoat: 0.38,
    clearcoatRoughness: 0.26,
  });
  const trimSteelMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.48,
    metalness: 0.56,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.2,
    metalness: 0.86,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x071324,
    roughness: 0.07,
    metalness: 0.3,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });
  const redAccentMat = new THREE.MeshStandardMaterial({
    color: 0xe02424,
    roughness: 0.36,
    metalness: 0.18,
  });
  const yellowSafetyMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.46,
    metalness: 0.16,
  });

  // =========================================================================
  // 1. MASSIVE SCULPTED MARINE HULL (26.2 local / 36.2 world units long!)
  // =========================================================================
  const hullMain = new THREE.Mesh(new THREE.BoxGeometry(21.2, 3.55, 5.6), [
    hullDarkMat,
    hullDarkMat,
    deckSteelMat,
    antifoulMat,
    hullSideMat,
    hullSideMat,
  ]);
  hullMain.position.set(0, 1.225, 0); // main deck y = 3.00, keel draft y = -0.55
  hullMain.castShadow = true;
  hullMain.receiveShadow = true;
  group.add(hullMain);

  // Sculpted transom stern overhang (-X) with white sheer rail
  const sternCounter = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.95, 5.32), hullDarkMat);
  sternCounter.position.set(-10.85, 2.02, 0);
  sternCounter.castShadow = true;
  group.add(sternCounter);

  // Raised white sheer bulwark coamings + perimeter safety rail along port & starboard deck
  [-2.77, 2.77].forEach((sz) => {
    const gunwale = new THREE.Mesh(new THREE.BoxGeometry(21.4, 0.26, 0.1), whiteMat);
    gunwale.position.set(0, 3.12, sz);
    group.add(gunwale);
    const railTop = new THREE.Mesh(new THREE.BoxGeometry(21.2, 0.04, 0.04), whiteMat);
    railTop.position.set(0, 3.42, sz);
    group.add(railTop);
  });

  // True Lofted Flared & Forward-Raked Bow Prow (x = +10.6 -> +15.8)
  const bowUpperGeo = buildFlaredBowGeometry(10.58, 0.56, 3.12, 2.8, 3.9, 5.15, 18, 10);
  const bowUpper = new THREE.Mesh(bowUpperGeo, hullDarkMat);
  bowUpper.castShadow = true;
  bowUpper.receiveShadow = true;
  group.add(bowUpper);

  // Crisp thin white waterline boot-top stripe wrapping seamlessly around flared bow
  const bowStripeGeo = buildFlaredBowGeometry(10.58, 0.48, 0.58, 2.815, 3.85, 3.96, 16, 2);
  const bowStripe = new THREE.Mesh(bowStripeGeo, whiteMat);
  group.add(bowStripe);

  // Deep oxide-red marine antifouling lower bow below waterline (y = -0.55..0.50)
  const bowLowerGeo = buildFlaredBowGeometry(10.58, -0.55, 0.50, 2.8, 3.3, 3.85, 16, 4);
  const bowLower = new THREE.Mesh(bowLowerGeo, antifoulMat);
  group.add(bowLower);

  // Realistic Submerged Hydrodynamic Bulbous Bow tucked smoothly into the lower waterline stem
  const bulbous = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 12), antifoulMat);
  bulbous.scale.set(1.85, 0.56, 0.78);
  bulbous.position.set(13.88, -0.34, 0);
  group.add(bulbous);

  // Recessed Twin Anchor Hawsepipes + Forged Steel Stockless Anchors on Flared Bow Quarters
  [-1, 1].forEach((side) => {
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.62, 0.14), trimSteelMat);
    pocket.position.set(12.25, 2.15, side * 1.88);
    pocket.rotation.y = side * 0.48;
    pocket.rotation.x = side * -0.16;
    group.add(pocket);
    const anchorFluke = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.48, 0.16), hullDarkMat);
    anchorFluke.position.set(12.26, 2.1, side * 1.92);
    anchorFluke.rotation.y = side * 0.48;
    anchorFluke.rotation.x = side * -0.16;
    group.add(anchorFluke);
  });

  // Raised White Forecastle Coaming Cap + V-Shaped Green-Water Breakwater + Windlasses + Jackstaff
  const fcCapGeo = buildFlaredBowGeometry(10.65, 3.05, 3.55, 2.66, 4.75, 4.95, 14, 3);
  const forecastleCap = new THREE.Mesh(fcCapGeo, whiteMat);
  forecastleCap.castShadow = true;
  group.add(forecastleCap);

  // Angled V-shaped steel green-water wave breakwater shielding forward container bay
  [-1, 1].forEach((side) => {
    const bw = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.02, 2.15), hullDarkMat);
    bw.position.set(10.62, 3.92, side * 0.98);
    bw.rotation.y = side * 0.24;
    bw.rotation.z = 0.18;
    bw.castShadow = true;
    group.add(bw);
  });

  // Twin anchor windlass drums & yellow mooring bollards on forecastle & stern
  [-0.95, 0.95].forEach((wz) => {
    const windlass = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.64, 12), trimSteelMat);
    windlass.rotation.x = Math.PI / 2;
    windlass.position.set(12.15, 3.85, wz);
    group.add(windlass);
    const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.26, 8), yellowSafetyMat);
    bollard.position.set(13.3, 3.92, wz * 0.8);
    group.add(bollard);
    const sternWinch = windlass.clone();
    sternWinch.position.set(-10.75, 3.22, wz * 1.45);
    group.add(sternWinch);
  });

  // Tall forward jackstaff mast + steaming light
  const foreMast = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.088, 3.4, 8), whiteMat);
  foreMast.position.set(14.35, 5.45, 0);
  foreMast.castShadow = true;
  group.add(foreMast);
  const foreLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xfffbeb, emissive: 0xfff3c4, emissiveIntensity: 1.8 }),
  );
  foreLight.position.set(14.35, 7.22, 0);
  group.add(foreLight);

  // =========================================================================
  // 2. TOWERING 8-TIER ACCOMMODATION SUPERSTRUCTURE & CANTILEVERED BRIDGE WINGS
  // =========================================================================
  const bridgeTex = createBridgeWindowsTexture(maxAniso);
  const bridgeWallMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: bridgeTex,
    roughness: 0.4,
    metalness: 0.1,
  });

  // Lower 4-deck main accommodation block (x = -5.85)
  const bridgeLower = new THREE.Mesh(new THREE.BoxGeometry(3.45, 3.95, 5.05), [
    bridgeWallMat,
    bridgeWallMat,
    whiteMat,
    whiteMat,
    bridgeWallMat,
    bridgeWallMat,
  ]);
  bridgeLower.position.set(-5.85, 4.96, 0);
  bridgeLower.castShadow = true;
  bridgeLower.receiveShadow = true;
  group.add(bridgeLower);

  // Upper stepped 3-deck officers' accommodation tower
  const bridgeUpper = new THREE.Mesh(new THREE.BoxGeometry(2.92, 2.55, 4.72), [
    bridgeWallMat,
    bridgeWallMat,
    whiteMat,
    whiteMat,
    bridgeWallMat,
    bridgeWallMat,
  ]);
  bridgeUpper.position.set(-5.75, 8.2, 0);
  bridgeUpper.castShadow = true;
  bridgeUpper.receiveShadow = true;
  group.add(bridgeUpper);

  // Real 3D wrap-around exterior catwalk deck plates + thin steel safety handrails at every tier!
  [4.8, 5.95, 7.1, 8.3, 9.48].forEach((dy, tierIdx) => {
    const wX = tierIdx < 2 ? 3.72 : 3.2;
    const wZ = tierIdx < 2 ? 5.34 : 5.02;
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(wX, 0.1, wZ), whiteMat);
    ledge.position.set(tierIdx < 2 ? -5.85 : -5.75, dy, 0);
    group.add(ledge);

    // Crisp horizontal safety handrail bar around external catwalk
    const railX = new THREE.Mesh(new THREE.BoxGeometry(wX + 0.04, 0.045, 0.045), trimSteelMat);
    const railSideA = railX.clone();
    railSideA.position.set(tierIdx < 2 ? -5.85 : -5.75, dy + 0.28, wZ * 0.5);
    const railSideB = railX.clone();
    railSideB.position.set(tierIdx < 2 ? -5.85 : -5.75, dy + 0.28, -wZ * 0.5);
    group.add(railSideA, railSideB);
  });

  // Crisp red IMPORTNOW fleet stripe directly below the navigation bridge deck
  const bridgeStripe = new THREE.Mesh(new THREE.BoxGeometry(2.98, 0.18, 4.8), redAccentMat);
  bridgeStripe.position.set(-5.75, 9.26, 0);
  group.add(bridgeStripe);

  // Recessed panoramic dark-tinted Navigation Wheelhouse + vertical steel mullions + roof brow visor
  const wheelhouse = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.92, 4.92), whiteMat);
  wheelhouse.position.set(-5.42, 9.94, 0);
  wheelhouse.castShadow = true;
  group.add(wheelhouse);

  const wheelhouseGlass = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.48, 4.98), glassMat);
  wheelhouseGlass.position.set(-5.38, 10.0, 0);
  group.add(wheelhouseGlass);

  // Crisp 3D white vertical mullions dividing panoramic wheelhouse windows
  [-1.85, -0.92, 0, 0.92, 1.85].forEach((mz) => {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.06), whiteMat);
    mullion.position.set(-4.39, 10.0, mz);
    group.add(mullion);
  });

  const wheelhouseBrow = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.15, 5.18), whiteMat);
  wheelhouseBrow.position.set(-5.34, 10.42, 0);
  group.add(wheelhouseBrow);

  // Wide Cantilevered Navigation Bridge Wings extending past the hull beam (width 7.6!)
  const bridgeWings = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.72, 7.6), whiteMat);
  bridgeWings.position.set(-5.32, 9.92, 0);
  bridgeWings.castShadow = true;
  group.add(bridgeWings);

  const wingGlass = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.36, 7.66), glassMat);
  wingGlass.position.set(-5.14, 9.98, 0);
  group.add(wingGlass);

  // Diagonal structural under-wing struts + Port (Red) / Starboard (Green) navigation lights
  [-1, 1].forEach((side) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.5, 0.2), whiteMat);
    strut.position.set(-5.32, 9.08, side * 2.96);
    strut.rotation.x = side * -0.58;
    group.add(strut);

    const navLightMat = new THREE.MeshStandardMaterial({
      color: side < 0 ? 0xef4444 : 0x22c55e,
      emissive: side < 0 ? 0xdc2626 : 0x16a34a,
      emissiveIntensity: 2.2,
    });
    const navLight = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.14), navLightMat);
    navLight.position.set(-4.68, 10.02, side * 3.82);
    group.add(navLight);
  });

  // Compass deck lattice Radar Mast + Dual Rotating Scanners + Twin VSAT Radomes
  const mastBase = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.26, 3.05, 8), whiteMat);
  mastBase.position.set(-5.48, 11.9, 0);
  mastBase.castShadow = true;
  group.add(mastBase);

  const yardArm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 2.65), chromeMat);
  yardArm.position.set(-5.48, 12.32, 0);
  group.add(yardArm);

  const radarBarMain = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 1.88), chromeMat);
  radarBarMain.position.set(-5.48, 13.05, 0);
  group.add(radarBarMain);

  const mastSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 1.38, 8), whiteMat);
  mastSpire.position.set(-5.48, 13.92, 0);
  group.add(mastSpire);

  const radarBarTop = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 1.12), chromeMat);
  radarBarTop.position.set(-5.48, 14.38, 0);
  group.add(radarBarTop);

  const mastBeacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xff3b3b, emissive: 0xef4444, emissiveIntensity: 2.0 }),
  );
  mastBeacon.position.set(-5.48, 14.66, 0);
  group.add(mastBeacon);

  [-1.35, 1.35].forEach((rz) => {
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.48, 8), whiteMat);
    pedestal.position.set(-6.05, 10.68, rz);
    group.add(pedestal);
    const radome = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 12), whiteMat);
    radome.position.set(-6.05, 11.04, rz);
    radome.castShadow = true;
    group.add(radome);
  });

  // Twin Realistic Enclosed Orange Davit Lifeboats with dark canopy glass, rub-rail & A-frame steel davits
  const lifeboatMat = new THREE.MeshPhysicalMaterial({
    color: 0xf97316,
    roughness: 0.26,
    metalness: 0.08,
    clearcoat: 0.65,
  });
  [-2.74, 2.74].forEach((lz) => {
    const boatGroup = new THREE.Group();
    const hullBot = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.26, 0.44), lifeboatMat);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.24, 0.38), lifeboatMat);
    canopy.position.set(0, 0.2, 0);
    const canopyGlass = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.4), glassMat);
    canopyGlass.position.set(0.38, 0.22, 0);
    const rubRail = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.05, 0.48), hullDarkMat);
    rubRail.position.set(0, 0.06, 0);
    boatGroup.add(hullBot, canopy, canopyGlass, rubRail);
    boatGroup.position.set(-5.9, 4.48, lz);
    boatGroup.castShadow = true;
    group.add(boatGroup);

    // Twin vertical A-frame steel davit cradles
    [-0.55, 0.55].forEach((dx) => {
      const davit = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.72, 0.4), whiteMat);
      davit.position.set(-5.9 + dx, 4.35, lz * 0.93);
      group.add(davit);
    });
  });

  // =========================================================================
  // 3. SCULPTED RAKED MARINE EXHAUST FUNNEL WITH LOUVRES & TWIN EXHAUST PIPES
  // =========================================================================
  const funnelShape = new THREE.Shape();
  funnelShape.moveTo(-0.84, 0);
  funnelShape.lineTo(0.94, 0);
  funnelShape.lineTo(0.58, 3.95);
  funnelShape.lineTo(-1.12, 3.95);
  funnelShape.closePath();

  const funnelGeo = new THREE.ExtrudeGeometry(funnelShape, {
    depth: 1.65,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 2,
  });
  funnelGeo.translate(0, 0, -0.825);
  const funnelCasing = new THREE.Mesh(funnelGeo, hullDarkMat);
  funnelCasing.position.set(-8.15, 4.55, 0);
  funnelCasing.castShadow = true;
  group.add(funnelCasing);

  const engineCasing = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.9, 2.1), whiteMat);
  engineCasing.position.set(-8.1, 3.85, 0);
  engineCasing.castShadow = true;
  group.add(engineCasing);

  const funnelBand = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.02, 1.8), redAccentMat);
  funnelBand.position.set(-8.22, 6.62, 0);
  funnelBand.rotation.z = 0.08;
  group.add(funnelBand);

  [-0.36, 0.36].forEach((ez) => {
    const exhaustPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.78, 12), trimSteelMat);
    exhaustPipe.position.set(-8.42, 8.75, ez);
    group.add(exhaustPipe);
  });

  // =========================================================================
  // 4. HATCH COAMINGS, STEEL LASHING BRIDGES & 7x5x4 CORRUGATED CONTAINER STACK
  // =========================================================================
  const brandedDarkMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: createBrandedContainerTexture('#18181b', true, maxAniso),
    bumpMap: containerBump,
    bumpScale: 0.045,
    roughness: 0.52,
    metalness: 0.2,
  });
  const brandedRedMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: createBrandedContainerTexture('#E02424', true, maxAniso),
    bumpMap: containerBump,
    bumpScale: 0.045,
    roughness: 0.42,
    metalness: 0.18,
  });
  const reeferWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: createBrandedContainerTexture('#e2e8f0', false, maxAniso),
    bumpMap: containerBump,
    bumpScale: 0.04,
    roughness: 0.44,
    metalness: 0.14,
  });
  const containerMats = CONTAINER_COLORS.map(
    (c) =>
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: createBrandedContainerTexture(c, false, maxAniso),
        bumpMap: containerBump,
        bumpScale: 0.045,
        roughness: 0.58,
        metalness: 0.16,
      }),
  );

  // Raised dark-steel hatch covers under forward & aft cargo bays
  const forwardHatch = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.24, 5.18), hatchCoamingMat);
  forwardHatch.position.set(3.5, 3.12, 0);
  forwardHatch.receiveShadow = true;
  group.add(forwardHatch);

  const aftHatch = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.24, 5.05), hatchCoamingMat);
  aftHatch.position.set(-9.75, 3.12, 0);
  group.add(aftHatch);

  // Structural transverse steel lashing bridges with yellow walkways between the 6 forward bays
  const lashingXs = [-3.4, -1.1, 1.2, 3.5, 5.8, 8.1, 10.4];
  lashingXs.forEach((lx) => {
    const walkway = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 5.26), trimSteelMat);
    walkway.position.set(lx, 4.55, 0);
    group.add(walkway);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 5.28), yellowSafetyMat);
    rail.position.set(lx, 4.92, 0);
    group.add(rail);
    [-2.55, 0, 2.55].forEach((pz) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.0, 0.12), trimSteelMat);
      post.position.set(lx, 4.02, pz);
      group.add(post);
    });
  });

  const cGeo = new THREE.BoxGeometry(2.04, 0.86, 0.98);
  const rowZs = [-2.08, -1.04, 0.0, 1.04, 2.08];

  // Aft bay behind funnel (5 rows x 2 tiers)
  let idx = 0;
  for (let row = 0; row < 5; row++) {
    for (let tier = 0; tier < 2; tier++) {
      const box = new THREE.Mesh(cGeo, containerMats[idx % containerMats.length]);
      box.position.set(-9.75, 3.56 + tier * 0.89, rowZs[row]);
      box.castShadow = true;
      box.receiveShadow = true;
      group.add(box);
      idx++;
    }
  }

  // 6 Monumental Forward Cargo Bays (5 rows x 3-4 tiers = ~120 containers!)
  const bayXs = [-2.25, 0.05, HERO_SLOT_X, 4.65, 6.95, 9.25];
  for (let bay = 0; bay < bayXs.length; bay++) {
    const maxTier = bay === 5 ? 3 : 4;
    for (let row = 0; row < 5; row++) {
      for (let tier = 0; tier < maxTier; tier++) {
        // Reserve open top hero slot at Bay 2, Front Starboard Row 4 (z=2.08), Tier 3 (y=6.23) for Stage 3!
        if (bay === 2 && row === 4 && tier === 3) continue;
        // Aerodynamic bow taper on forwardmost bay outer corners
        if (bay === 5 && tier >= 2 && (row === 0 || row === 4)) continue;

        let mat: THREE.Material;
        if (row === 4 && (bay + tier) % 3 === 0) {
          mat = brandedDarkMat;
        } else if (row === 4 && bay === 1 && tier === 2) {
          mat = brandedRedMat;
        } else if ((bay === 0 || bay === 3) && tier === 1 && row % 2 === 1) {
          mat = reeferWhiteMat;
        } else {
          mat = containerMats[idx % containerMats.length];
        }

        const box = new THREE.Mesh(cGeo, mat);
        box.position.set(bayXs[bay], 3.56 + tier * 0.89, rowZs[row]);
        box.castShadow = true;
        box.receiveShadow = true;
        group.add(box);
        idx++;
      }
    }
  }

  // Highlighted red IMPORTNOW hero cargo container lowered flush into Bay 2 in Stage 3
  const loadedSlotContainer = new THREE.Mesh(cGeo, brandedRedMat);
  loadedSlotContainer.position.set(HERO_SLOT_X, HERO_SLOT_Y, HERO_SLOT_Z);
  loadedSlotContainer.castShadow = true;
  loadedSlotContainer.receiveShadow = true;
  group.add(loadedSlotContainer);

  return { group, radarBarMain, radarBarTop, loadedSlotContainer };
}

function buildDeliveryTruck(
  maxAniso: number,
  containerBump: THREE.Texture,
): {
  group: THREE.Group;
  wheels: THREE.Group[];
} {
  const truck = new THREE.Group();
  const wheels: THREE.Group[] = [];

  // Automotive PBR materials with realistic roughness/metalness contrast
  const cabPaintMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.28,
    metalness: 0.12,
    clearcoat: 0.9,
    clearcoatRoughness: 0.14,
  });
  const doorTex = createTruckDoorTexture(maxAniso);
  const doorMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: doorTex,
    roughness: 0.3,
    metalness: 0.1,
    clearcoat: 0.85,
    clearcoatRoughness: 0.16,
  });
  const fairingTex = createTruckCabFairingTexture(maxAniso);
  const fairingMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: fairingTex,
    roughness: 0.28,
    metalness: 0.1,
    clearcoat: 0.85,
  });
  const redAccentMat = new THREE.MeshPhysicalMaterial({
    color: 0xe02424,
    roughness: 0.32,
    metalness: 0.15,
    clearcoat: 0.75,
  });
  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x181c22,
    roughness: 0.72,
    metalness: 0.22,
  });
  const chassisSteelMat = new THREE.MeshStandardMaterial({
    color: 0x1e242d,
    roughness: 0.62,
    metalness: 0.48,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe8edf3,
    roughness: 0.15,
    metalness: 0.94,
  });
  const alloyMat = new THREE.MeshStandardMaterial({
    color: 0xd4dbe4,
    roughness: 0.24,
    metalness: 0.84,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b1626,
    roughness: 0.08,
    metalness: 0.28,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x16181c,
    roughness: 0.9,
    metalness: 0.04,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    emissive: 0xfff3c4,
    emissiveIntensity: 1.7,
    roughness: 0.15,
  });
  const amberLightMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });
  const tailLightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  const plateTex = createLicensePlateTexture('TS 09 UC 4820', maxAniso);
  const plateMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: plateTex,
    roughness: 0.42,
    metalness: 0.12,
  });

  // Grounded soft contact shadow plane directly beneath lorry tires
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(8.2, 2.45),
    new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    }),
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.set(0.15, 0.02, 0);
  truck.add(shadowPlane);

  // 1. SCULPTED AERODYNAMIC TRACTOR CAB (facing -X, front bumper at x = -3.46)
  const cabProfile = new THREE.Shape();
  cabProfile.moveTo(-3.36, 0.56);
  cabProfile.lineTo(-3.36, 1.38);
  cabProfile.lineTo(-3.12, 2.08);
  cabProfile.lineTo(-1.46, 2.08);
  cabProfile.lineTo(-1.46, 0.56);
  cabProfile.closePath();

  const cabGeo = new THREE.ExtrudeGeometry(cabProfile, {
    depth: 1.42,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  cabGeo.translate(0, 0, -0.71);
  const cabBody = new THREE.Mesh(cabGeo, cabPaintMat);
  cabBody.castShadow = true;
  cabBody.receiveShadow = true;
  truck.add(cabBody);

  // Fleet door livery panels with IMPORTNOW door logo, shut-lines & handles
  const sideDoorGeo = new THREE.PlaneGeometry(1.76, 0.86);
  const rightDoor = new THREE.Mesh(sideDoorGeo, doorMat);
  rightDoor.position.set(-2.38, 1.0, 0.765);
  truck.add(rightDoor);
  const leftDoor = new THREE.Mesh(sideDoorGeo, doorMat);
  leftDoor.rotation.y = Math.PI;
  leftDoor.position.set(-2.38, 1.0, -0.765);
  truck.add(leftDoor);

  [-0.762, 0.762].forEach((sz) => {
    const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.54, 0.03), glassMat);
    sideWin.position.set(-2.58, 1.72, sz);
    truck.add(sideWin);
    const sleeperWin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.03), glassMat);
    sleeperWin.position.set(-1.78, 1.74, sz);
    truck.add(sleeperWin);
    const fenderArch = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.14, 0.16), darkTrimMat);
    fenderArch.position.set(-2.62, 0.76, sz > 0 ? 0.72 : -0.72);
    truck.add(fenderArch);
    [0.42, 0.62].forEach((sy) => {
      const step = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.045, 0.12), alloyMat);
      step.position.set(-2.58, sy, sz > 0 ? 0.74 : -0.74);
      truck.add(step);
    });
    const grabHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.52, 8), chromeMat);
    grabHandle.position.set(-2.06, 1.24, sz > 0 ? 0.785 : -0.785);
    truck.add(grabHandle);
  });

  // Panoramic raked front windshield + dual articulated wiper blades
  const windshieldAngle = Math.atan2(3.36 - 3.12, 2.08 - 1.38);
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.62, 1.32), glassMat);
  windshield.position.set(-3.26, 1.74, 0);
  windshield.rotation.z = -windshieldAngle;
  truck.add(windshield);

  [-0.32, 0.26].forEach((wz) => {
    const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.025, 0.36), darkTrimMat);
    wiper.position.set(-3.36, 1.48, wz);
    wiper.rotation.x = 0.25;
    truck.add(wiper);
  });

  // Aerodynamic high-roof wind deflector fairing with proud IMPORTNOW headboard
  const fairingProfile = new THREE.Shape();
  fairingProfile.moveTo(-3.04, 2.11);
  fairingProfile.quadraticCurveTo(-2.55, 2.66, -1.46, 2.66);
  fairingProfile.lineTo(-1.46, 2.11);
  fairingProfile.closePath();
  const fairingGeo = new THREE.ExtrudeGeometry(fairingProfile, {
    depth: 1.34,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  fairingGeo.translate(0, 0, -0.67);
  const fairingMesh = new THREE.Mesh(fairingGeo, cabPaintMat);
  fairingMesh.castShadow = true;
  truck.add(fairingMesh);

  const fairingBoard = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 0.34), fairingMat);
  fairingBoard.position.set(-2.68, 2.43, 0);
  fairingBoard.rotation.order = 'YXZ';
  fairingBoard.rotation.y = -Math.PI / 2;
  fairingBoard.rotation.x = -0.44;
  truck.add(fairingBoard);

  // Overhanging tinted sun visor brow + 5 amber LED roof marker lights
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 1.42), darkTrimMat);
  visor.position.set(-3.22, 2.09, 0);
  visor.rotation.z = -0.22;
  truck.add(visor);

  [-0.54, -0.27, 0, 0.27, 0.54].forEach((mz) => {
    const marker = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.08), amberLightMat);
    marker.position.set(-3.31, 2.12, mz);
    truck.add(marker);
  });

  // Recessed radiator grille with 5 horizontal chrome slats & red emblem
  const grilleRecess = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 1.12), darkTrimMat);
  grilleRecess.position.set(-3.38, 1.0, 0);
  truck.add(grilleRecess);

  for (let g = 0; g < 5; g++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.035, 1.04), chromeMat);
    slat.position.set(-3.41, 0.78 + g * 0.11, 0);
    truck.add(slat);
  }
  const grilleBadge = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.09, 0.28), redAccentMat);
  grilleBadge.position.set(-3.415, 1.0, 0);
  truck.add(grilleBadge);

  // Sculpted steel front bumper + LED projector headlights + amber indicators + fog lamps + Indian plate
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 1.56), darkTrimMat);
  frontBumper.position.set(-3.42, 0.46, 0);
  frontBumper.castShadow = true;
  truck.add(frontBumper);

  const lowerValence = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 1.48), redAccentMat);
  lowerValence.position.set(-3.42, 0.25, 0);
  truck.add(lowerValence);

  [-0.56, 0.56].forEach((lz) => {
    const hlBezel = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.28), chromeMat);
    hlBezel.position.set(-3.52, 0.5, lz);
    truck.add(hlBezel);
    const hlLens = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.22), headlightMat);
    hlLens.position.set(-3.54, 0.5, lz);
    truck.add(hlLens);
    const turnSignal = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.08), amberLightMat);
    turnSignal.position.set(-3.49, 0.5, lz > 0 ? 0.74 : -0.74);
    truck.add(turnSignal);
    const fogLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.05, 10), headlightMat);
    fogLamp.rotation.z = Math.PI / 2;
    fogLamp.position.set(-3.53, 0.34, lz * 0.85);
    truck.add(fogLamp);
  });

  const frontPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.12), plateMat);
  frontPlate.position.set(-3.545, 0.44, 0);
  frontPlate.rotation.y = -Math.PI / 2;
  truck.add(frontPlate);

  // Dual West-Coast Chrome Wing Mirrors + wide-angle convex spotters
  [-1, 1].forEach((side) => {
    const armTop = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 6), chromeMat);
    armTop.rotation.x = Math.PI / 2;
    armTop.position.set(-3.04, 1.92, side * 0.84);
    truck.add(armTop);
    const armBot = armTop.clone();
    armBot.position.set(-3.04, 1.54, side * 0.84);
    truck.add(armBot);
    const mirrorMain = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.36, 0.12), darkTrimMat);
    mirrorMain.position.set(-3.04, 1.75, side * 0.94);
    truck.add(mirrorMain);
    const mirrorChrome = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.33, 0.1), chromeMat);
    mirrorChrome.position.set(-3.07, 1.75, side * 0.94);
    truck.add(mirrorChrome);
    const spotterMirror = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.1), darkTrimMat);
    spotterMirror.position.set(-3.04, 1.5, side * 0.94);
    truck.add(spotterMirror);
  });

  // Twin vertical chrome exhaust stacks behind sleeper cab
  [-0.64, 0.64].forEach((ez) => {
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 1.98, 12), chromeMat);
    stack.position.set(-1.35, 1.76, ez);
    stack.castShadow = true;
    truck.add(stack);
    const heatGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.96, 12), alloyMat);
    heatGuard.position.set(-1.35, 1.46, ez);
    truck.add(heatGuard);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.22, 10), chromeMat);
    tip.position.set(-1.29, 2.78, ez);
    tip.rotation.z = -0.35;
    truck.add(tip);
  });

  // Coiled Red & Blue Pneumatic Air-Brake Suzie Lines
  [
    { z: -0.22, color: 0xdc2626 },
    { z: 0.22, color: 0x2563eb },
  ].forEach(({ z, color }) => {
    const hoseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.42, 1.45, z),
      new THREE.Vector3(-1.22, 0.98, z * 1.15),
      new THREE.Vector3(-1.05, 1.04, z * 0.85),
      new THREE.Vector3(-0.88, 1.24, z),
    ]);
    const hose = new THREE.Mesh(
      new THREE.TubeGeometry(hoseCurve, 14, 0.022, 6, false),
      new THREE.MeshStandardMaterial({ color, roughness: 0.55 }),
    );
    truck.add(hose);
  });

  // 2. HEAVY STEEL CHASSIS, FUEL TANKS, LANDING GEAR & SKELETAL TRAILER
  [-0.38, 0.38].forEach((rz) => {
    const mainRail = new THREE.Mesh(new THREE.BoxGeometry(6.95, 0.2, 0.14), chassisSteelMat);
    mainRail.position.set(0.22, 0.56, rz);
    mainRail.castShadow = true;
    truck.add(mainRail);
  });

  const fifthWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.1, 16), chassisSteelMat);
  fifthWheel.position.set(-0.86, 0.72, 0);
  truck.add(fifthWheel);

  [-0.64, 0.64].forEach((fz) => {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.94, 14), alloyMat);
    tank.rotation.z = Math.PI / 2;
    tank.position.set(-1.92, 0.44, fz);
    tank.castShadow = true;
    truck.add(tank);
    [-2.18, -1.66].forEach((sx) => {
      const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.212, 0.212, 0.045, 14), darkTrimMat);
      strap.rotation.z = Math.PI / 2;
      strap.position.set(sx, 0.44, fz);
      truck.add(strap);
    });
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.05, 8), chromeMat);
    cap.position.set(-1.74, 0.64, fz);
    truck.add(cap);
  });

  const trailerFrame = new THREE.Mesh(new THREE.BoxGeometry(4.64, 0.16, 1.48), chassisSteelMat);
  trailerFrame.position.set(1.4, 0.76, 0);
  trailerFrame.castShadow = true;
  truck.add(trailerFrame);

  [-0.86, 3.66].forEach((bx) => {
    [-0.68, 0.68].forEach((bz) => {
      const bolster = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.18), amberLightMat);
      bolster.position.set(bx, 0.84, bz);
      truck.add(bolster);
    });
  });

  [-0.48, 0.48].forEach((lz) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.48, 0.1), chassisSteelMat);
    leg.position.set(0.16, 0.48, lz);
    truck.add(leg);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 0.16), chassisSteelMat);
    shoe.position.set(0.16, 0.24, lz);
    truck.add(shoe);
  });
  const lgBrace = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.96), chassisSteelMat);
  lgBrace.position.set(0.16, 0.42, 0);
  truck.add(lgBrace);

  [-0.72, 0.72].forEach((uz) => {
    [0.34, 0.5].forEach((uy) => {
      const guardBar = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.065, 0.04), alloyMat);
      guardBar.position.set(1.06, uy, uz);
      truck.add(guardBar);
    });
    const tractorFlap = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.38, 0.42), darkTrimMat);
    tractorFlap.position.set(-0.04, 0.28, uz * 0.88);
    truck.add(tractorFlap);
    const trailerFlap = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.38, 0.44), darkTrimMat);
    trailerFlap.position.set(3.74, 0.28, uz * 0.88);
    truck.add(trailerFlap);
  });

  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 1.48), chassisSteelMat);
  rearBumper.position.set(3.74, 0.48, 0);
  truck.add(rearBumper);

  [-0.56, 0.56].forEach((rz) => {
    const tailLamp = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.1, 0.2), tailLightMat);
    tailLamp.position.set(3.83, 0.49, rz);
    truck.add(tailLamp);
    const rearAmber = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.1, 0.08), amberLightMat);
    rearAmber.position.set(3.83, 0.49, rz > 0 ? 0.69 : -0.69);
    truck.add(rearAmber);
  });

  const rearPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.11), plateMat);
  rearPlate.position.set(3.835, 0.48, 0);
  rearPlate.rotation.y = Math.PI / 2;
  truck.add(rearPlate);

  // 3. HIGH-DETAIL 40FT HIGH-CUBE CORRUGATED IMPORTNOW SHIPPING CONTAINER
  const containerSideTex = createBrandedContainerTexture('#E02424', true, maxAniso);
  const containerRearTex = createContainerRearDoorsTexture('#E02424', maxAniso);
  const containerSideMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: containerSideTex,
    bumpMap: containerBump,
    bumpScale: 0.045,
    roughness: 0.44,
    metalness: 0.18,
  });
  const containerRearMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: containerRearTex,
    roughness: 0.48,
    metalness: 0.22,
  });
  const containerPlainMat = new THREE.MeshStandardMaterial({
    color: 0xd92323,
    bumpMap: containerBump,
    bumpScale: 0.035,
    roughness: 0.48,
    metalness: 0.16,
  });

  const containerBox = new THREE.Mesh(new THREE.BoxGeometry(4.56, 1.72, 1.44), [
    containerRearMat,
    containerPlainMat,
    containerPlainMat,
    containerPlainMat,
    containerSideMat,
    containerSideMat,
  ]);
  containerBox.position.set(1.4, 1.71, 0);
  containerBox.castShadow = true;
  containerBox.receiveShadow = true;
  truck.add(containerBox);

  // 4. 18-WHEELER COMMERCIAL TIRES, DUAL REAR BOGIES, ALLOY RIMS & LUG STUDS
  const singleTireGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 20);
  singleTireGeo.rotateX(Math.PI / 2);
  const dualTireGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.19, 20);
  dualTireGeo.rotateX(Math.PI / 2);
  const sidewallRingGeo = new THREE.TorusGeometry(0.26, 0.068, 8, 20);
  const rimGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.25, 16);
  rimGeo.rotateX(Math.PI / 2);
  const hubCapGeo = new THREE.CylinderGeometry(0.08, 0.09, 0.29, 12);
  hubCapGeo.rotateX(Math.PI / 2);
  const lugGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.27, 6);
  lugGeo.rotateX(Math.PI / 2);
  const axleShaftGeo = new THREE.CylinderGeometry(0.055, 0.055, 1.24, 8);
  axleShaftGeo.rotateX(Math.PI / 2);

  const addWheelAxle = (axX: number, isDual: boolean) => {
    const axleShaft = new THREE.Mesh(axleShaftGeo, chassisSteelMat);
    axleShaft.position.set(axX, 0.34, 0);
    truck.add(axleShaft);

    [-1, 1].forEach((side) => {
      const wheelGrp = new THREE.Group();
      wheelGrp.position.set(axX, 0.34, side * (isDual ? 0.62 : 0.68));

      if (isDual) {
        [-0.115, 0.115].forEach((dz) => {
          const tire = new THREE.Mesh(dualTireGeo, tireMat);
          tire.position.z = dz;
          tire.castShadow = true;
          wheelGrp.add(tire);
        });
        const outerSidewall = new THREE.Mesh(sidewallRingGeo, tireMat);
        outerSidewall.position.z = side * 0.16;
        wheelGrp.add(outerSidewall);
      } else {
        const tire = new THREE.Mesh(singleTireGeo, tireMat);
        tire.castShadow = true;
        wheelGrp.add(tire);
        const outerSidewall = new THREE.Mesh(sidewallRingGeo, tireMat);
        outerSidewall.position.z = side * 0.07;
        wheelGrp.add(outerSidewall);
      }

      const rim = new THREE.Mesh(rimGeo, alloyMat);
      rim.position.z = isDual ? side * 0.1 : 0;
      wheelGrp.add(rim);

      const hub = new THREE.Mesh(hubCapGeo, chromeMat);
      hub.position.z = isDual ? side * 0.1 : 0;
      wheelGrp.add(hub);

      for (let b = 0; b < 8; b++) {
        const angle = (b * Math.PI * 2) / 8;
        const lug = new THREE.Mesh(lugGeo, darkTrimMat);
        lug.position.set(
          Math.cos(angle) * 0.135,
          Math.sin(angle) * 0.135,
          isDual ? side * 0.1 : 0,
        );
        wheelGrp.add(lug);
      }

      truck.add(wheelGrp);
      wheels.push(wheelGrp);
    });
  };

  addWheelAxle(-2.62, false);
  addWheelAxle(-1.26, true);
  addWheelAxle(-0.46, true);
  addWheelAxle(2.08, true);
  addWheelAxle(2.76, true);
  addWheelAxle(3.42, true);

  return { group: truck, wheels };
}

function buildPortQuay(
  isShanghai: boolean,
  maxAniso: number,
  apronTex: THREE.Texture,
  roadTex: THREE.Texture,
  warehouseFacadeTex: THREE.Texture,
  containerBump: THREE.Texture,
): {
  group: THREE.Group;
  primaryCrane: ReturnType<typeof buildGantryCrane>;
  secondaryCranes: Array<ReturnType<typeof buildGantryCrane>>;
  flagCloth: THREE.Mesh;
} {
  const group = new THREE.Group();
  const concreteSideMat = new THREE.MeshStandardMaterial({ color: 0x7a8592, roughness: 0.9 });
  const deckMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: apronTex,
    roughness: 0.86,
    metalness: 0.04,
  });
  const roadMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: roadTex,
    roughness: 0.88,
    metalness: 0.04,
  });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.65 });
  const fenderMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.82 });
  const pilingMat = new THREE.MeshStandardMaterial({ color: 0x26313e, roughness: 0.85 });
  const lightPoleMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.42, metalness: 0.45 });

  // Expanded massive deep-water mega-port concrete pier slab (62 x 26)
  const slab = new THREE.Mesh(new THREE.BoxGeometry(62, 1.84, 26), [
    concreteSideMat,
    concreteSideMat,
    deckMat,
    concreteSideMat,
    concreteSideMat,
    concreteSideMat,
  ]);
  slab.position.set(0, 0.92, -13);
  slab.receiveShadow = true;
  slab.castShadow = true;
  group.add(slab);

  // Dedicated paved asphalt port dispatch roadway passing directly under the STS crane portals
  const roadStrip = new THREE.Mesh(new THREE.BoxGeometry(60.5, 0.03, 3.6), roadMat);
  roadStrip.position.set(0, 1.855, CRANE_RAIL_CENTER_Z);
  roadStrip.receiveShadow = true;
  group.add(roadStrip);

  // Yellow safety quay coping edge
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(62, 0.22, 0.38), yellowMat);
  stripe.position.set(0, 1.84, -0.18);
  group.add(stripe);

  // Twin steel STS gantry crane rails running the full length of the pier
  [-0.85, -5.25].forEach((rz) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(60, 0.1, 0.16), railMat);
    rail.position.set(0, 1.86, rz);
    group.add(rail);
  });

  // Concrete pilings + black rubber quay fenders + cast-iron mooring bollards
  const pilingGeo = new THREE.CylinderGeometry(0.32, 0.34, 3.2, 10);
  const fenderGeo = new THREE.BoxGeometry(0.55, 0.95, 0.36);
  const bollardGeo = new THREE.CylinderGeometry(0.14, 0.18, 0.36, 8);
  for (let x = -29; x <= 29; x += 3.0) {
    const piling = new THREE.Mesh(pilingGeo, pilingMat);
    piling.position.set(x, -0.35, -0.35);
    group.add(piling);

    const fender = new THREE.Mesh(fenderGeo, fenderMat);
    fender.position.set(x + 1.5, 1.15, 0.12);
    group.add(fender);

    if (Math.abs(x) % 6 === 0) {
      const bollard = new THREE.Mesh(bollardGeo, yellowMat);
      bollard.position.set(x, 2.02, -0.42);
      group.add(bollard);
    }
  }

  // Three towering Post-Panamax STS Gantry Cranes positioned cleanly over aft & forward cargo bays
  const craneColor = isShanghai ? 0xd9382e : 0x1b1f26;
  const crane1 = buildGantryCrane(craneColor, !isShanghai);
  crane1.group.position.set(CRANE_HERO_LOCAL_X, QUAY_DECK_Y, CRANE_RAIL_CENTER_Z);
  group.add(crane1.group);

  const crane2 = buildGantryCrane(craneColor, !isShanghai);
  crane2.group.position.set(-12.2, QUAY_DECK_Y, CRANE_RAIL_CENTER_Z);
  group.add(crane2.group);

  const crane3 = buildGantryCrane(craneColor, !isShanghai);
  crane3.group.position.set(12.6, QUAY_DECK_Y, CRANE_RAIL_CENTER_Z);
  group.add(crane3.group);

  // Three industrial terminal warehouses along rear pier
  const roofColor = isShanghai ? 0x9b2722 : 0x15181e;
  const wh1 = buildWarehouse(roofColor, warehouseFacadeTex);
  wh1.scale.set(1.18, 1.12, 1.12);
  wh1.position.set(-13.5, 1.82, -20.2);
  group.add(wh1);

  const wh2 = buildWarehouse(roofColor, warehouseFacadeTex);
  wh2.scale.set(1.18, 1.12, 1.12);
  wh2.position.set(9.5, 1.82, -20.2);
  group.add(wh2);

  const wh3 = buildWarehouse(roofColor, warehouseFacadeTex);
  wh3.scale.set(0.84, 0.94, 0.92);
  wh3.position.set(24.0, 1.82, -20.4);
  group.add(wh3);

  // Dense corrugated stacked container yard via InstancedMesh
  const yardContainerGeo = new THREE.BoxGeometry(1.82, 0.82, 0.9);
  const yardMat = new THREE.MeshStandardMaterial({
    roughness: 0.62,
    metalness: 0.14,
    bumpMap: containerBump,
    bumpScale: 0.04,
  });
  const slots: Array<{ pos: [number, number, number]; color: string }> = [];

  const clusters = [
    { x0: -27.2, z0: -8.6, cols: 6, rows: 4 },
    { x0: -10.8, z0: -8.8, cols: 6, rows: 4 },
    { x0: 5.8, z0: -8.6, cols: 6, rows: 4 },
    { x0: 20.4, z0: -8.8, cols: 4, rows: 4 },
  ];

  let seed = isShanghai ? 29 : 83;
  const nextRand = () => {
    seed = (seed * 48271) % 2147483647;
    return seed / 2147483647;
  };

  clusters.forEach((cl) => {
    for (let c = 0; c < cl.cols; c++) {
      for (let r = 0; r < cl.rows; r++) {
        const h = 1 + Math.floor(nextRand() * 3.8);
        for (let s = 0; s < h; s++) {
          slots.push({
            pos: [cl.x0 + c * 2.02, 2.24 + s * 0.85, cl.z0 - r * 1.12],
            color: CONTAINER_COLORS[Math.floor(nextRand() * CONTAINER_COLORS.length)],
          });
        }
      }
    }
  });

  const yardInst = new THREE.InstancedMesh(yardContainerGeo, yardMat, slots.length);
  yardInst.castShadow = true;
  yardInst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  const colorObj = new THREE.Color();
  slots.forEach((slot, i) => {
    dummy.position.set(slot.pos[0], slot.pos[1], slot.pos[2]);
    dummy.updateMatrix();
    yardInst.setMatrixAt(i, dummy.matrix);
    colorObj.set(slot.color);
    yardInst.setColorAt(i, colorObj);
  });
  yardInst.instanceMatrix.needsUpdate = true;
  if (yardInst.instanceColor) yardInst.instanceColor.needsUpdate = true;
  yardInst.computeBoundingSphere();
  group.add(yardInst);

  // Port high-mast floodlight poles cleanly behind rear crane rail
  [-26.0, -10.2, 18.6, 27.0].forEach((lx) => {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 13.0, 8), lightPoleMat);
    mast.position.set(lx, 8.3, -6.4);
    mast.castShadow = true;
    group.add(mast);
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.26, 0.44),
      new THREE.MeshBasicMaterial({ color: 0xfefce8 }),
    );
    bar.position.set(lx, 14.85, -6.4);
    group.add(bar);
  });

  // Waving National Flag on tall mast behind rear crane rail
  const flagTex = isShanghai ? createChinaFlagTexture(maxAniso) : createIndiaFlagTexture(maxAniso);
  const { group: flagGroup, cloth: flagCloth } = buildFlagPole(flagTex);
  flagGroup.scale.setScalar(1.15);
  flagGroup.position.set(isShanghai ? -13.6 : -11.5, 1.82, -6.2);
  group.add(flagGroup);

  return { group, primaryCrane: crane1, secondaryCranes: [crane2, crane3], flagCloth };
}

function buildCoastalSkyline(towerTex: THREE.Texture): THREE.Group {
  const group = new THREE.Group();

  const hillMat = new THREE.MeshStandardMaterial({
    color: 0x9ab2c8,
    roughness: 0.96,
    metalness: 0,
  });
  const hills: Array<[number, number, number, number, number]> = [
    [-190, 4.0, -148, 52, 15],
    [-135, 5.0, -144, 58, 17],
    [-82, 3.8, -150, 50, 13],
    [82, 4.4, -126, 50, 14],
    [138, 5.6, -122, 58, 18],
    [194, 4.6, -124, 52, 15],
  ];
  hills.forEach(([x, y, z, r, h]) => {
    const hill = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), hillMat);
    hill.position.set(x, y - 1.5, z);
    hill.scale.set(1.75, 1, 0.72);
    group.add(hill);
  });

  // Low coastal landmasses cleanly grounding both distant metropolitan harbor skylines
  const coastMat = new THREE.MeshStandardMaterial({ color: 0xaab9c8, roughness: 0.95 });
  const shanghaiCoast = new THREE.Mesh(new THREE.BoxGeometry(92, 3.0, 16), coastMat);
  shanghaiCoast.position.set(-138, 0.2, -132);
  group.add(shanghaiCoast);
  const chennaiCoast = new THREE.Mesh(new THREE.BoxGeometry(96, 3.0, 16), coastMat);
  chennaiCoast.position.set(136, 0.2, -110);
  group.add(chennaiCoast);

  const towerMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    map: towerTex,
    roughness: 0.82,
    metalness: 0.08,
  });
  const towers: Array<[number, number, number, number, number]> = [
    // Distant Shanghai Pudong cluster grounded on embankment
    [-162, 8.2, -130, 5.2, 20],
    [-150, 12.5, -134, 5.8, 28],
    [-138, 7.6, -128, 5.0, 18],
    [-126, 11.4, -132, 5.4, 25],
    [-114, 6.8, -130, 4.8, 16],
    // Distant Chennai harbor skyline cluster grounded on embankment
    [104, 7.8, -108, 5.0, 18],
    [115, 11.6, -112, 5.6, 26],
    [126, 8.8, -106, 5.0, 20],
    [138, 13.0, -113, 5.8, 30],
    [150, 9.6, -109, 5.2, 22],
    [162, 7.6, -105, 4.8, 18],
    [172, 10.6, -110, 5.4, 24],
  ];
  towers.forEach(([x, y, z, w, h]) => {
    const t = new THREE.Mesh(new THREE.BoxGeometry(w, h, 4.5), towerMat);
    t.position.set(x, y, z);
    group.add(t);
  });

  return group;
}

/**
 * Sticky full-viewport Three.js 3D Port-to-Port Shipping Simulation featuring
 * a 4K-grade procedural ocean shader with Gerstner swells, subsurface scattering,
 * dynamic Kelvin V-wake, sunlit maritime clouds, massive Ultra-Large Container
 * Vessel, collision-free curved sea-lane transitions, and 6 interactive stages.
 */
export const ShippingSimulation: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);

  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [autoSail, setAutoSail] = useState(false);

  const targetStepRef = useRef(0);
  const manualLockUntilRef = useRef(0);
  const autoSailRef = useRef(false);

  useEffect(() => {
    targetStepRef.current = activeStepIndex;
  }, [activeStepIndex]);

  useEffect(() => {
    autoSailRef.current = autoSail;
  }, [autoSail]);

  // Auto-sail cycle timer (generous 4.2s dwell so every curved ocean transition completes gracefully)
  useEffect(() => {
    if (!autoSail) return;
    const timer = window.setInterval(() => {
      setActiveStepIndex((prev) => (prev + 1) % VOYAGE_STAGES.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [autoSail]);

  // Scroll sync listener
  useEffect(() => {
    const onScroll = () => {
      if (autoSailRef.current) return;
      if (Date.now() < manualLockUntilRef.current) return;
      const el = sectionRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const scrollable = el.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;

      const progress = THREE.MathUtils.clamp(-rect.top / scrollable, 0, 0.999);
      const nextStep = Math.floor(progress * VOYAGE_STAGES.length);
      setActiveStepIndex((prev) => (prev !== nextStep ? nextStep : prev));
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Mount Three.js scene once
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = mount.clientWidth || window.innerWidth;
    const height = mount.clientHeight || window.innerHeight;

    const fogColor = new THREE.Color(0xcce2f3);
    const fogNear = 210;
    const fogFar = 640;

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(fogColor.getHex(), fogNear, fogFar);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.5, 860);
    camera.position.set(...STAGE_POSES[0].camPos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    // Studio PMREM reflections for metallic cranes, lorry chrome, glass & vessel hull
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.75;
    pmrem.dispose();

    // Sun direction shared identically by DirectionalLight, Sky Dome, and 4K Ocean Shader
    const sunPos = new THREE.Vector3(-72, 74, 82);
    const sunDir = sunPos.clone().normalize();

    // Sunlit maritime coastal sky dome with procedural drifting clouds
    const skyDome = createMaritimeSkyDome(sunDir);
    scene.add(skyDome);

    // Balanced warm-sun / cool-ocean 3-point maritime lighting rig
    const hemi = new THREE.HemisphereLight(0xdbeeff, 0x1a395e, 1.05);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff6e3, 2.3);
    sun.position.copy(sunPos);
    sun.castShadow = !isSoftwareGl;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 420;
    sun.shadow.camera.left = -220;
    sun.shadow.camera.right = 220;
    sun.shadow.camera.top = 110;
    sun.shadow.camera.bottom = -110;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.02;
    scene.add(sun);

    const fill = new THREE.DirectionalLight(0x93c5fd, 0.65);
    fill.position.set(85, 30, -52);
    scene.add(fill);

    const maxAniso = Math.min(16, renderer.capabilities.getMaxAnisotropy());
    const apronTex = createConcreteApronTexture(maxAniso);
    const roadTex = createPortRoadTexture(maxAniso);
    const warehouseFacadeTex = createWarehouseFacadeTexture(maxAniso);
    const containerBump = createContainerBumpTexture(maxAniso);
    const skylineTex = createSkylineTowerTexture(maxAniso);
    const oceanNormalTex = createWaterNormalFallbackTexture(maxAniso);

    // 1. Enlarged Shanghai Origin Mega-Terminal
    const shanghai = buildPortQuay(true, maxAniso, apronTex, roadTex, warehouseFacadeTex, containerBump);
    shanghai.group.position.set(...SHANGHAI_ORIGIN);
    shanghai.group.scale.setScalar(WORLD_SCALE);
    scene.add(shanghai.group);

    // 2. Enlarged Chennai Destination Mega-Terminal
    const chennai = buildPortQuay(false, maxAniso, apronTex, roadTex, warehouseFacadeTex, containerBump);
    chennai.group.position.set(...CHENNAI_ORIGIN);
    chennai.group.scale.setScalar(WORLD_SCALE);
    scene.add(chennai.group);

    // Exact world-space pier footprints passed to ocean shader for harbor calming, AO & shoreline foam
    const shanghaiBounds = new THREE.Vector4(
      SHANGHAI_ORIGIN[0] - 31 * WORLD_SCALE,
      SHANGHAI_ORIGIN[0] + 31 * WORLD_SCALE,
      SHANGHAI_ORIGIN[2] - 26 * WORLD_SCALE,
      SHANGHAI_ORIGIN[2],
    );
    const chennaiBounds = new THREE.Vector4(
      CHENNAI_ORIGIN[0] - 31 * WORLD_SCALE,
      CHENNAI_ORIGIN[0] + 31 * WORLD_SCALE,
      CHENNAI_ORIGIN[2] - 26 * WORLD_SCALE,
      CHENNAI_ORIGIN[2],
    );

    // 3. Distant Coastal Headland & Architectural Port Skyline (grounded behind each port)
    const skyline = buildCoastalSkyline(skylineTex);
    skyline.scale.setScalar(1.22);
    scene.add(skyline);

    // Distant feeder ship cruising along far open-ocean horizon
    const distantShip = new THREE.Group();
    const dHull = new THREE.Mesh(
      new THREE.BoxGeometry(6.2, 0.9, 1.55),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 }),
    );
    const dCab = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 1.55, 1.3),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.5 }),
    );
    dCab.position.set(-2.1, 1.0, 0);
    const dCargo = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.72, 1.25),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.6 }),
    );
    dCargo.position.set(0.65, 0.68, 0);
    distantShip.add(dHull, dCab, dCargo);
    distantShip.position.set(-18, 0.28, -68);
    scene.add(distantShip);

    // Maritime lateral channel buoys marking the Chennai harbor approach fairway
    const buoyGeo = new THREE.CylinderGeometry(0.26, 0.48, 1.3, 10);
    const redBuoy = new THREE.Mesh(buoyGeo, new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 }));
    redBuoy.position.set(78.0, 0.34, 24.0);
    const greenBuoy = new THREE.Mesh(buoyGeo, new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.45 }));
    greenBuoy.position.set(86.0, 0.34, 48.0);
    scene.add(redBuoy, greenBuoy);

    // 4. Colossal Ultra-Large Container Vessel (scaled uniformly with mega-ports)
    const vessel = buildContainerShip(maxAniso, containerBump);
    vessel.group.position.set(SHANGHAI_SHIP_X, 0, SHANGHAI_SHIP_Z);
    vessel.group.scale.setScalar(WORLD_SCALE);
    scene.add(vessel.group);

    // Highlighted red IMPORTNOW container hoisted by Shanghai crane in Stages 1-3
    const hangingBox = new THREE.Mesh(
      new THREE.BoxGeometry(2.04, 0.86, 0.98),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: createBrandedContainerTexture('#E02424', true, maxAniso),
        bumpMap: containerBump,
        bumpScale: 0.045,
        roughness: 0.42,
        metalness: 0.18,
      }),
    );
    hangingBox.position.set(0, -HANGING_BOX_OFFSET_Y, 0);
    hangingBox.castShadow = true;
    shanghai.primaryCrane.spreaderGroup.add(hangingBox);

    // 5. Realistic 18-Wheeler Chennai Doorstep Delivery Lorry mounted flush on terminal asphalt road
    const truckRig = buildDeliveryTruck(maxAniso, containerBump);
    truckRig.group.position.set(STAGE_POSES[0].truckX, 1.87, CRANE_RAIL_CENTER_Z);
    chennai.group.add(truckRig.group);

    // 6. Cinema-Grade 4K Procedural Ocean (6-wave analytical Gerstner + Phillips ripples + SSS + Kelvin V-wake)
    const ocean = createRealisticOcean(
      isSoftwareGl,
      oceanNormalTex,
      sunDir,
      fogColor,
      fogNear,
      fogFar,
      shanghaiBounds,
      chennaiBounds,
    );
    ocean.uniforms.uShipHalfLen.value = 13.4 * WORLD_SCALE;
    ocean.uniforms.uShipHalfBeam.value = 2.85 * WORLD_SCALE;
    scene.add(ocean.mesh);

    // =========================================================================
    // VAST, COLLISION-FREE MARITIME SEA-LANE SPLINE (190+ UNITS OF OPEN OCEAN!)
    // Stays 21+ units south of Chennai pier (Z=+10) until curving parallel into berth!
    // =========================================================================
    const seaCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(SHANGHAI_SHIP_X, 0, SHANGHAI_SHIP_Z), // t = 0.00: Shanghai Berth
        new THREE.Vector3(-94.0, 0, -14.0),                     // t ~ 0.16: Shanghai Outer Fairway
        new THREE.Vector3(-44.0, 0, 18.0),                      // t ~ 0.34: East China Sea Strait
        new THREE.Vector3(0.0, 0, 36.0),                        // t = 0.50: Stage 4 Pure Open Ocean
        new THREE.Vector3(56.0, 0, 42.0),                       // t ~ 0.68: Bay of Bengal Approach (32u clear!)
        new THREE.Vector3(106.0, 0, 30.5),                      // t ~ 0.85: Chennai Turning Basin (20.5u clear!)
        new THREE.Vector3(CHENNAI_SHIP_X, 0, CHENNAI_SHIP_Z),   // t = 1.00: Chennai Berth
      ],
      false,
      'centripetal',
      0.5,
    );

    // Ship-relative helicopter camera offset curves (guarantees zero snap & rock-solid golden-ratio framing!)
    const s3Ship = new THREE.Vector3(SHANGHAI_SHIP_X, 0, SHANGHAI_SHIP_Z);
    const s4Ship = seaCurve.getPointAt(0.5);
    const s5Ship = new THREE.Vector3(CHENNAI_SHIP_X, 0, CHENNAI_SHIP_Z);

    const camOffset3 = new THREE.Vector3(...STAGE_POSES[2].camPos).sub(s3Ship);
    const camOffset4 = new THREE.Vector3(...STAGE_POSES[3].camPos).sub(s4Ship);
    const camOffset5 = new THREE.Vector3(...STAGE_POSES[4].camPos).sub(s5Ship);

    const lookOffset3 = new THREE.Vector3(...STAGE_POSES[2].camLook).sub(s3Ship);
    const lookOffset4 = new THREE.Vector3(...STAGE_POSES[3].camLook).sub(s4Ship);
    const lookOffset5 = new THREE.Vector3(...STAGE_POSES[4].camLook).sub(s5Ship);

    // Smooth starboard helicopter sweep arcs keeping camera over open sea and ship centered
    const relCam34Curve = new THREE.CatmullRomCurve3(
      [camOffset3, new THREE.Vector3(-19.5, 15.2, 41.5), camOffset4],
      false,
      'centripetal',
    );
    const relCam45Curve = new THREE.CatmullRomCurve3(
      [camOffset4, new THREE.Vector3(-27.5, 16.4, 44.5), camOffset5],
      false,
      'centripetal',
    );

    // Reusable zero-GC math helpers
    const curCamPos = new THREE.Vector3(...STAGE_POSES[0].camPos);
    const curCamLook = new THREE.Vector3(...STAGE_POSES[0].camLook);
    const _targetCamPos = new THREE.Vector3();
    const _targetCamLook = new THREE.Vector3();
    const _shipPoint = new THREE.Vector3();
    const _shipTangent = new THREE.Vector3();
    const _tmpVecA = new THREE.Vector3();
    const _tmpVecB = new THREE.Vector3();

    // Exact wall-clock cosine ease-in-out timeline (100% framerate-independent across 6 FPS to 240 FPS!)
    let curTimeline = 0;
    let curTimelineVel = 0;
    let animStartTimeline = 0;
    let animTargetTimeline = 0;
    let animStartTime = 0;
    let animDuration = 1.25;
    let curTruckX = STAGE_POSES[0].truckX;
    let curChennaiDrop = 2.1;
    let curWakeIntensity = 0;

    const startTime = performance.now();
    let prevTime = startTime;
    let frameId = 0;
    let disposed = false;

    const animateFlagCloth = (cloth: THREE.Mesh, elapsed: number, phaseOffset: number) => {
      const posAttr = cloth.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        const y = posAttr.getY(i);
        const factor = x / 3.2;
        const wave = Math.sin(x * 2.1 - elapsed * 4.6 + phaseOffset) * 0.16 * factor;
        const ripple = Math.cos(y * 2.2 - elapsed * 3.1) * 0.045 * factor;
        posAttr.setZ(i, wave + ripple);
      }
      posAttr.needsUpdate = true;
    };

    const updateCraneRig = (
      crane: ReturnType<typeof buildGantryCrane>,
      dropDepth: number,
    ) => {
      crane.spreaderGroup.position.y = -dropDepth;
      const cableOffsets: Array<[number, number]> = [
        [-1.18, -0.42],
        [1.18, -0.42],
        [-1.18, 0.42],
        [1.18, 0.42],
      ];
      crane.cables.forEach((cable, idx) => {
        const [cx, cz] = cableOffsets[idx];
        cable.scale.y = dropDepth;
        cable.position.set(cx, -dropDepth / 2, cz);
      });
    };

    // Initialize secondary cranes and Chennai crane spreader resting heights
    updateCraneRig(chennai.primaryCrane, 2.1);
    shanghai.secondaryCranes.forEach((c) => updateCraneRig(c, 1.5));
    chennai.secondaryCranes.forEach((c) => updateCraneRig(c, 1.5));

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const delta = Math.min((now - prevTime) / 1000, 0.25);
      prevTime = now;
      const elapsed = (now - startTime) / 1000;

      // Detect stage target changes and start an exact wall-clock cosine ease-in-out glide
      const desiredTarget = targetStepRef.current;
      if (desiredTarget !== animTargetTimeline) {
        animStartTimeline = curTimeline;
        animTargetTimeline = desiredTarget;
        animStartTime = elapsed;
        const span = Math.abs(animTargetTimeline - animStartTimeline);
        // 1.25s for single-stage transitions (e.g. 4->5), scales cleanly to 1.65s max for multi-stage jumps
        animDuration = Math.max(0.45, Math.min(1.65, 1.25 + Math.max(0, span - 1) * 0.2));
      }

      const rawP = animDuration > 0 ? THREE.MathUtils.clamp((elapsed - animStartTime) / animDuration, 0, 1) : 1;
      const easedP = 0.5 - 0.5 * Math.cos(Math.PI * rawP);
      const easeDeriv = 0.5 * Math.PI * Math.sin(Math.PI * rawP);
      curTimeline = THREE.MathUtils.lerp(animStartTimeline, animTargetTimeline, easedP);
      curTimelineVel = rawP < 1 ? ((animTargetTimeline - animStartTimeline) * easeDeriv) / animDuration : 0;

      // 1. Evaluate Vessel Position & Tangent Heading along the Curved Maritime Sea-Lane
      const seaT = THREE.MathUtils.clamp((curTimeline - 2.0) / 2.0, 0, 1);
      seaCurve.getPointAt(seaT, _shipPoint);
      seaCurve.getTangentAt(seaT, _shipTangent);

      // Blend heading cleanly to 0 when berthed parallel to Shanghai or Chennai quay
      const channelHeading = Math.atan2(-_shipTangent.z, _shipTangent.x);
      const headingBlend = smoothstep(0.0, 0.13, seaT) * (1.0 - smoothstep(0.87, 1.0, seaT));
      const shipRotY = channelHeading * headingBlend;

      // Realistic sea-state heave & roll (gentler inside sheltered ports, grander in open ocean)
      const openSeaFactor = Math.sin(seaT * Math.PI);
      const heave = Math.sin(elapsed * 1.42) * (0.045 + 0.13 * openSeaFactor);
      const roll = Math.sin(elapsed * 1.02) * (0.008 + 0.018 * openSeaFactor);
      const pitch = Math.cos(elapsed * 1.22) * (0.003 + 0.008 * openSeaFactor);
      vessel.group.position.set(_shipPoint.x, heave, _shipPoint.z);
      vessel.group.rotation.set(roll, shipRotY, pitch);

      // Rotate dual ship navigation radar scanners
      vessel.radarBarMain.rotation.y = elapsed * 2.1;
      vessel.radarBarTop.rotation.y = -elapsed * 3.4;

      // Dynamic ocean wake intensity: roaring at Stage 4 open sea & while sailing 3->4->5, calm at berth
      const speedWake = Math.min(Math.abs(curTimelineVel) * 1.35, 1.0) * (seaT > 0.01 && seaT < 0.99 ? 1.0 : 0.0);
      const stage4CruiseWake = Math.pow(openSeaFactor, 1.35) * 0.98;
      const targetWake = Math.max(stage4CruiseWake, speedWake);
      curWakeIntensity += (targetWake - curWakeIntensity) * (1 - Math.exp(-5.5 * delta));

      // Push live vessel kinematics directly to 4K ocean shader for real-time hull AO & Kelvin V-wake
      const fwdX = Math.cos(shipRotY);
      const fwdZ = -Math.sin(shipRotY);
      const rightX = Math.sin(shipRotY);
      const rightZ = Math.cos(shipRotY);
      const hullCenterOffset = 2.4 * WORLD_SCALE;
      ocean.uniforms.uShipPos.value.set(
        _shipPoint.x + fwdX * hullCenterOffset,
        _shipPoint.z + fwdZ * hullCenterOffset,
      );
      ocean.uniforms.uShipForward.value.set(fwdX, fwdZ);
      ocean.uniforms.uShipRight.value.set(rightX, rightZ);
      ocean.uniforms.uWakeIntensity.value = curWakeIntensity;

      // 2. Evaluate Ship-Relative Helicopter Camera Tracking (zero jumps, cinema-smooth 4->5!)
      const segIndex = Math.min(Math.floor(curTimeline), 4);
      const segFrac = curTimeline - segIndex;
      const segSmooth = segFrac * segFrac * (3 - 2 * segFrac);

      if (curTimeline >= 2.0 && curTimeline < 3.0) {
        // Silky Stage 3 -> Stage 4 departure: helicopter camera sweeps smoothly with moving ship
        const u = curTimeline - 2.0;
        relCam34Curve.getPointAt(u, _tmpVecA);
        _targetCamPos.copy(_shipPoint).add(_tmpVecA);
        _tmpVecB.lerpVectors(lookOffset3, lookOffset4, segSmooth);
        _targetCamLook.copy(_shipPoint).add(_tmpVecB);
      } else if (curTimeline >= 3.0 && curTimeline < 4.0) {
        // Silky Stage 4 -> Stage 5 coastal arrival: sweeps around starboard side locking ship in hero frame
        // while Chennai mega-port, charcoal gantry cranes & waving Indian flag rise smoothly ahead!
        const u = curTimeline - 3.0;
        relCam45Curve.getPointAt(u, _tmpVecA);
        _targetCamPos.copy(_shipPoint).add(_tmpVecA);
        _tmpVecB.lerpVectors(lookOffset4, lookOffset5, segSmooth);
        _targetCamLook.copy(_shipPoint).add(_tmpVecB);
      } else {
        // Smooth Hermite interpolation between harbor stages (0-1, 1-2, 4-5)
        const poseA = STAGE_POSES[segIndex];
        const poseB = STAGE_POSES[segIndex + 1];
        _tmpVecA.set(...poseA.camPos);
        _tmpVecB.set(...poseB.camPos);
        _targetCamPos.lerpVectors(_tmpVecA, _tmpVecB, segSmooth);
        _tmpVecA.set(...poseA.camLook);
        _tmpVecB.set(...poseB.camLook);
        _targetCamLook.lerpVectors(_tmpVecA, _tmpVecB, segSmooth);
      }

      // Subtle cinematic drone breathing motion
      _targetCamPos.x += Math.sin(elapsed * 0.36) * 0.25;
      _targetCamPos.y += Math.cos(elapsed * 0.30) * 0.12;

      const camDamp = 1 - Math.exp(-22.0 * delta);
      curCamPos.lerp(_targetCamPos, camDamp);
      curCamLook.lerp(_targetCamLook, camDamp);
      camera.position.copy(curCamPos);
      camera.lookAt(curCamLook);

      // 3. Shanghai STS Crane Hoist & Flush Deck Handoff (Stages 1 -> 3)
      const craneLift =
        curTimeline <= 2.0
          ? THREE.MathUtils.lerp(
              STAGE_POSES[Math.min(Math.floor(curTimeline), 1)].craneLift,
              STAGE_POSES[Math.min(Math.floor(curTimeline) + 1, 2)].craneLift,
              curTimeline - Math.floor(curTimeline),
            )
          : Math.max(0, 1.0 - (curTimeline - 2.0) * 3.0);

      const shanghaiDrop = CRANE_DROP_HIGH + craneLift * (CRANE_DROP_LANDED - CRANE_DROP_HIGH);
      updateCraneRig(shanghai.primaryCrane, shanghaiDrop);

      const isLandedOnDeck = curTimeline >= 1.96;
      hangingBox.visible = !isLandedOnDeck;
      vessel.loadedSlotContainer.visible = isLandedOnDeck;

      // 4. Chennai STS Crane Customs Inspection Dip at Stage 5
      const chennaiTargetDrop = Math.abs(curTimeline - 4.0) < 0.35 ? 4.8 : 2.1;
      curChennaiDrop += (chennaiTargetDrop - curChennaiDrop) * (1 - Math.exp(-4.5 * delta));
      updateCraneRig(chennai.primaryCrane, curChennaiDrop);

      // 5. Chennai 18-Wheeler Delivery Lorry Rollout with Physics-Coupled Rolling Wheels (Stage 6)
      const truckRollProgress = smoothstep(4.05, 5.0, curTimeline);
      const targetTruckX = THREE.MathUtils.lerp(STAGE_POSES[4].truckX, STAGE_POSES[5].truckX, truckRollProgress);
      const prevTruckX = curTruckX;
      curTruckX += (targetTruckX - curTruckX) * (1 - Math.exp(-7.0 * delta));
      truckRig.group.position.x = curTruckX;
      const truckDeltaX = curTruckX - prevTruckX;
      if (Math.abs(truckDeltaX) > 0.0001) {
        const wheelSpin = -truckDeltaX / 0.34;
        truckRig.wheels.forEach((w) => {
          w.rotation.z += wheelSpin;
        });
      }

      // 6. Ambient Harbor Life, Drifting Sky Clouds & 4K Ocean Swells
      distantShip.position.x = -4 + Math.sin(elapsed * 0.055) * 14;
      redBuoy.position.y = 0.28 + Math.sin(elapsed * 2.1) * 0.09;
      greenBuoy.position.y = 0.28 + Math.cos(elapsed * 1.9 + 1.1) * 0.09;

      animateFlagCloth(shanghai.flagCloth, elapsed, 0);
      animateFlagCloth(chennai.flagCloth, elapsed, 1.8);

      ocean.uniforms.uTime.value = elapsed;
      (skyDome.material as THREE.ShaderMaterial).uniforms.uTime.value = elapsed;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, (id) => {
          frameId = id;
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    const onResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || window.innerWidth;
      const h = mount.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      envTarget.dispose();
      apronTex.dispose();
      roadTex.dispose();
      warehouseFacadeTex.dispose();
      containerBump.dispose();
      skylineTex.dispose();
      oceanNormalTex.dispose();
      ocean.mesh.geometry.dispose();
      ocean.material.dispose();
      skyDome.geometry.dispose();
      (skyDome.material as THREE.Material).dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  const currentStage = VOYAGE_STAGES[activeStepIndex];

  const handleSelectStep = (idx: number) => {
    setAutoSail(false);
    manualLockUntilRef.current = Date.now() + 2800;
    setActiveStepIndex(idx);
  };

  const handleToggleAutoSail = () => {
    manualLockUntilRef.current = Date.now() + 60000;
    setAutoSail((prev) => !prev);
  };

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      data-testid="shipping-simulation"
      data-stage={currentStage.step}
      className="relative h-[320vh] lg:h-[420vh] bg-[#cfd9e2]"
    >
      {/* Sticky Full-Viewport 3D Stage */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Isolated WebGL Canvas Mount */}
        <div ref={mountRef} className="absolute inset-0 w-full h-full" />

        {/* Subtle top atmospheric scrim so dark headline always reads cleanly */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-white/50 via-white/12 to-transparent" />

        {/* HUD Overlay Layer (zero backdrop-filter over WebGL for responsive frames) */}
        <div className="relative z-10 h-full max-w-[1360px] mx-auto px-5 sm:px-8 pt-20 sm:pt-24 pb-6 flex flex-col justify-between pointer-events-none">
          {/* Top Row: Title Left + Live Simulation Telemetry Right */}
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="max-w-lg">
              <div className="flex items-center gap-2.5 text-[12px] font-bold tracking-[0.14em] uppercase text-[#E02424] mb-3">
                <span className="inline-block w-5 h-[2px] bg-[#E02424]" />
                <span>How it works</span>
              </div>
              <h2 className="text-[32px] sm:text-[44px] lg:text-[50px] font-extrabold leading-[1.06] text-[#111113]">
                Watch your order travel from China to India.
              </h2>

              {/* Left Floating Step Card */}
              <div className="pointer-events-auto mt-6 bg-white/95 rounded-2xl p-5 sm:p-6 shadow-[0_14px_40px_rgba(15,23,42,0.12)] border border-black/5 max-w-[430px]">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-[#E02424] text-white font-extrabold text-[15px] flex items-center justify-center shrink-0 tabular-nums">
                    {currentStage.step}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-[18px] font-bold text-[#111113] leading-snug">
                        {currentStage.title}
                      </h3>
                    </div>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-[#52525B]">
                      {currentStage.description}
                    </p>
                    <p className="mt-2.5 text-[12px] font-semibold text-[#111113]/70">
                      {currentStage.stageTag} · {currentStage.dayLabel}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Top-Right Telemetry & Status Pills */}
            <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-[13px] font-semibold text-[#111113] shadow-[0_8px_24px_rgba(15,23,42,0.1)] border border-black/5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E02424]" aria-hidden="true" />
                <span>Live shipment simulation</span>
              </div>
              <div
                className="inline-flex items-center rounded-full bg-[#111113]/92 px-3.5 py-1.5 text-[11px] font-medium text-white/90 tracking-wider tabular-nums shadow-sm"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {currentStage.telemetry}
              </div>
            </div>
          </div>

          {/* Bottom Row: Route Progress Bar + Interactive Step Controls & Auto-Sail */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 lg:pr-16 pointer-events-auto">
            {/* Shanghai -> Chennai Progress Tracker */}
            <div className="bg-white/95 rounded-2xl px-4 sm:px-5 py-3.5 shadow-[0_14px_38px_rgba(15,23,42,0.14)] border border-black/5 flex items-center gap-3 sm:gap-5 max-w-full lg:w-[600px]">
              <div className="flex items-center gap-2 shrink-0">
                <ChinaFlag className="w-5 h-3.5" />
                <div className="leading-tight">
                  <div className="text-[13px] font-bold text-[#111113]">Shanghai</div>
                  <div className="text-[11px] text-[#71717A]">Origin port</div>
                </div>
              </div>

              {/* Animated Track Line with Moving Ship Marker */}
              <div className="relative flex-1 h-7 flex items-center min-w-[110px]">
                <div className="w-full h-[3px] border-t-[3px] border-dashed border-[#D4D4D8]" />
                <div
                  className="absolute left-0 top-1/2 -translate-y-1/2 h-[3px] bg-[#E02424] rounded-full transition-all duration-500"
                  style={{ width: `${Math.round(currentStage.progress * 100)}%` }}
                />
                <div
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white border-2 border-[#E02424]/25 shadow-md flex items-center justify-center transition-all duration-500"
                  style={{ left: `${Math.round(currentStage.progress * 100)}%` }}
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#111113]" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M2 20c2 0 3-1 5-1s3 1 5 1 3-1 5-1 3 1 5 1" />
                    <path d="M4 16l2-7h12l2 7" />
                    <path d="M9 9V5h6v4" />
                  </svg>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="leading-tight text-right">
                  <div className="text-[13px] font-bold text-[#111113]">Chennai</div>
                  <div className="text-[11px] text-[#71717A]">Destination</div>
                </div>
                <IndiaFlag className="w-5 h-3.5" />
              </div>

              <div className="pl-3 border-l border-[#E4E4E7] text-[14px] font-extrabold text-[#111113] tabular-nums whitespace-nowrap shrink-0">
                {currentStage.dayLabel}
              </div>
            </div>

            {/* Interactive Step Selector (1–6) & Auto-Sail Button */}
            <div className="bg-white/95 rounded-2xl px-3 py-2.5 shadow-[0_14px_38px_rgba(15,23,42,0.14)] border border-black/5 flex items-center gap-1.5 flex-wrap sm:flex-nowrap">
              <div className="flex items-center gap-1" role="tablist" aria-label="Voyage stages">
                {VOYAGE_STAGES.map((stage, idx) => {
                  const isActive = idx === activeStepIndex;
                  return (
                    <button
                      key={stage.step}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Stage ${stage.step}: ${stage.title}`}
                      onClick={() => handleSelectStep(idx)}
                      className={`w-9 h-9 rounded-full text-[13px] font-bold transition-colors cursor-pointer tabular-nums ${
                        isActive
                          ? 'bg-[#E02424] text-white shadow-sm'
                          : 'bg-[#F4F4F5] text-[#52525B] hover:bg-[#E4E4E7] hover:text-[#111113]'
                      }`}
                    >
                      {stage.step}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleToggleAutoSail}
                className={`ml-1 inline-flex items-center gap-1.5 rounded-full px-4 h-9 text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  autoSail
                    ? 'bg-[#E02424] text-white hover:bg-[#B91C1C]'
                    : 'bg-[#111113] text-white hover:bg-[#27272A]'
                }`}
              >
                {autoSail ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Pause Voyage</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Auto-Sail Voyage</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
