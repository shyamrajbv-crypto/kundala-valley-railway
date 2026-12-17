// Complete 3D World for "The Lost Train of Munnar" (Kundala Valley Railway, 1902-1924).
// Uses nature.ts (SkyDome volumetric clouds, makeTerrain, makeGrass, buildTree) + KVR_MATS procedural bump textures.
// All weather, landslides, water ripples, rain & lights are pure functions of time t.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  V3, ZONE, shotNo, palette, groundY, rnd, clamp, lerp, sprog, slideU, washU, steamZ,
} from './cues';
import { KVR_MATS, signTex } from './kvrtex';
import {
  skyMaterial, makeTerrain, makeGrass, groundTex, buildTree, leafMaterial, coreMaterial, barkMaterial, FOLIAGE,
} from './nature';
import { EwingMonorailSystem, SteamTrain1908, TopStationRopeway, TeaChest } from './train';
import type { Actor } from './cast';

export type FxLight = { pos: V3; col: string; i: number };

export function fxLights(t: number): FxLight[] {
  const n = shotNo(t);
  if (n === 3) {
    // Station shed warm oil lantern
    return [{ pos: [ZONE.B + 3.4, 2.35, -3.2], col: '#FFB868', i: 16 }];
  }
  if (n === 7) {
    // 1908 Locomotive warm brass headlamp illuminating rails ahead
    const sz = steamZ(t);
    return [{ pos: [ZONE.C, 1.65, sz - 2.3], col: '#FFD588', i: 18 }];
  }
  if (n === 11 && t < 69.5) {
    // Tata Tea office verandah warm heritage lamp
    return [{ pos: [ZONE.F - 2.4, 2.8, 5.4], col: '#FFD38A', i: 18 }];
  }
  return [];
}

// SkyDome wrapped around camera
const SkyDome: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const pal = palette(t);
  const mat = useMemo(
    () =>
      skyMaterial({
        zen: pal.skyTop,
        hor: pal.skyBot,
        sun: pal.sunDir,
        sunCol: pal.sun,
        cover: pal.cloudCover,
        off: [t * 0.012, 0.25],
        base: 1.45,
        thick: 0.95,
        belly: pal.cloudBelly,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pal.skyTop, pal.skyBot, pal.cloudCover, pal.cloudBelly]
  );
  mat.uniforms.uSun.value.set(...pal.sunDir).normalize();
  mat.uniforms.uCover.value = pal.cloudCover;
  mat.uniforms.uOff.value.set(t * 0.012, 0.25);
  mat.uniforms.uZen.value.set(pal.skyTop);
  mat.uniforms.uHor.value.set(pal.skyBot);
  mat.uniforms.uBelly.value.set(pal.cloudBelly);
  return (
    <mesh position={cam} material={mat} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[2400, 32, 20]} />
    </mesh>
  );
};

// Terrain patch + Munnar terraced tea bushes + shola trees + grass tufts + stone scatter for a zone
const ZoneNature: React.FC<{
  cx: number;
  cz: number;
  seed: number;
  foliageKey: 'summer' | 'golden' | 'overcast';
  sun: V3;
  noTeaIn?: (x: number, z: number) => boolean;
  noGrassIn?: (x: number, z: number) => boolean;
  extraFarHills?: boolean;
}> = ({ cx, cz, seed, foliageKey, sun, noTeaIn, noGrassIn, extraFarHills }) => {
  const terrainGeo = useMemo(() => {
    const cTmp = new THREE.Color();
    return makeTerrain(
      220,
      128,
      (lx, lz) => groundY(cx + lx, cz + lz),
      (lx, lz, y) => {
        const wx = cx + lx, wz = cz + lz;
        const slope = Math.abs(groundY(wx + 0.8, wz) - y) + Math.abs(groundY(wx, wz + 0.8) - y);
        // Road / rail bench tint vs lush tea green vs rocky cliff
        if (noTeaIn && noTeaIn(wx, wz)) {
          return cTmp.set('#7A563C');
        }
        if (y < -45 || slope > 1.35) {
          return cTmp.set('#5F6358').lerp(new THREE.Color('#47573D'), 0.35);
        }
        const v = 0.5 + 0.5 * Math.sin(wx * 0.11 + wz * 0.09);
        return cTmp.set('#3F6E2A').lerp(new THREE.Color('#5A8C38'), v * 0.65);
      }
    );
  }, [cx, cz, noTeaIn]);

  const terrainMat = useMemo(() => {
    const map = groundTex('#C6D4B8', ['#92AC78', '#5E7C48', '#D8DEC4'], seed, 28);
    return new THREE.MeshStandardMaterial({
      map,
      vertexColors: true,
      roughness: 0.94,
      metalness: 0.0,
    });
  }, [seed]);

  // Instanced Munnar tea bushes arranged in contour rows on slopes!
  const teaBushMesh = useMemo(() => {
    const bushGeo = new THREE.IcosahedronGeometry(0.46, 1);
    bushGeo.scale(1.25, 0.72, 1.15);
    const mats = KVR_MATS();
    const mat = mats.teaBush().clone();
    mat.roughness = 0.86;
    const pts: { x: number; y: number; z: number; sx: number; sy: number; sz: number; ry: number; col: THREE.Color }[] = [];
    const c = new THREE.Color();
    let idx = 0;
    for (let z = cz - 46; z <= cz + 46; z += 1.55) {
      for (let x = cx - 44; x <= cx + 44; x += 1.35) {
        const jx = x + (rnd(seed + idx * 3) - 0.5) * 0.45;
        const jz = z + (rnd(seed + idx * 3 + 1) - 0.5) * 0.45;
        idx++;
        if (noTeaIn && noTeaIn(jx, jz)) continue;
        const y = groundY(jx, jz);
        if (y < -2.2) continue; // skip river beds & deep cliff abyss
        const slope = Math.abs(groundY(jx + 0.6, jz) - y);
        if (slope > 0.85) continue;
        if (rnd(seed + idx * 7) < 0.14) continue;
        const sc = 0.75 + rnd(seed + idx * 11) * 0.55;
        c.setHSL(0.25 + rnd(seed + idx * 13) * 0.05, 0.55 + rnd(seed + idx * 17) * 0.2, 0.36 + rnd(seed + idx * 19) * 0.16);
        pts.push({ x: jx, y: y + 0.18 * sc, z: jz, sx: sc, sy: sc * (0.75 + rnd(idx) * 0.3), sz: sc, ry: rnd(idx * 5) * 6.28, col: c.clone() });
      }
    }
    const im = new THREE.InstancedMesh(bushGeo, mat, Math.max(1, pts.length));
    const ob = new THREE.Object3D();
    pts.forEach((p, i) => {
      ob.position.set(p.x, p.y, p.z);
      ob.rotation.set(0, p.ry, 0);
      ob.scale.set(p.sx, p.sy, p.sz);
      ob.updateMatrix();
      im.setMatrixAt(i, ob.matrix);
      im.setColorAt(i, p.col);
    });
    im.castShadow = true;
    im.receiveShadow = true;
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    return im;
  }, [cx, cz, seed, noTeaIn]);

  // Grass tufts near camera / banks (skipped in audit)
  const grassMesh = useMemo(() => {
    const im = makeGrass({
      n: 2600,
      seed: seed + 41,
      tuft: [18, 0.14],
      h: [0.14, 0.38],
      w: [0.018, 0.032],
      hue: [0.22, 0.29],
      sat: [0.65, 0.88],
      lig: [0.34, 0.50],
      dry: 0.06,
      yAt: (x, z) => groundY(x, z),
      place: (r) => {
        const x = cx + (r() - 0.5) * 52;
        const z = cz + (r() - 0.5) * 52;
        if (noGrassIn && noGrassIn(x, z)) return null;
        if (groundY(x, z) < -2.5) return null;
        return [x, z];
      },
    });
    im.userData = { auditSkip: true };
    return im;
  }, [cx, cz, seed, noGrassIn]);

  // Faceted pebble & stone scatter (2,000+ pieces)
  const scatterMesh = useMemo(() => {
    const geo = new THREE.DodecahedronGeometry(0.06, 0);
    const mat = new THREE.MeshStandardMaterial({ vertexColors: false, roughness: 0.9, metalness: 0.05 });
    const count = 2200;
    const im = new THREE.InstancedMesh(geo, mat, count);
    const ob = new THREE.Object3D();
    const c = new THREE.Color();
    let k = 0;
    for (let i = 0; i < count; i++) {
      const x = cx + (rnd(seed + i * 3) - 0.5) * 56;
      const z = cz + (rnd(seed + i * 3 + 1) - 0.5) * 56;
      const y = groundY(x, z);
      if (y < -5.5) continue;
      const sc = 0.45 + rnd(seed + i * 7) * 1.65;
      ob.position.set(x, y + 0.02 * sc, z);
      ob.rotation.set(rnd(i) * 3, rnd(i + 1) * 3, rnd(i + 2) * 3);
      ob.scale.set(sc * 1.2, sc * 0.65, sc);
      ob.updateMatrix();
      im.setMatrixAt(k, ob.matrix);
      c.set(['#6E655A', '#8D7864', '#584E45', '#9A8E7E'][i % 4]);
      im.setColorAt(k, c);
      k++;
    }
    im.count = k;
    im.receiveShadow = true;
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    return im;
  }, [cx, cz, seed]);

  // Shola / Silver-Oak shade trees using buildTree from nature.ts
  const trees = useMemo(() => {
    const fol = FOLIAGE[foliageKey];
    const t1 = buildTree({
      seed: seed + 101,
      trunkH: 2.8,
      trunkR: 0.24,
      trunkWobble: 0.14,
      limbs: 5,
      lenK: 0.72,
      spread: [0.75, 0.62, 0.52],
      up: 0.32,
      wobble: 0.12,
      depth: 2,
      leafR: [1.1, 1.55],
      cardsPerM2: 7,
      card: 0.48,
      fill: 14,
      minY: 0.78,
      sun,
      leafCol: fol.leaf,
      shade: fol.shade,
    });
    const lMat = leafMaterial('round', fol, sun);
    const cMat = coreMaterial(fol, sun, seed + 101);
    const bMat = barkMaterial('#4D3B2C', '#2E2218', '#6B5844', seed + 101);
    const placements: [number, number, number, number][] = [];
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2 + rnd(seed + i) * 0.4;
      const dist = 14 + rnd(seed + i * 5) * 32;
      const tx = cx + Math.cos(ang) * dist;
      const tz = cz + Math.sin(ang) * dist;
      if (noTeaIn && noTeaIn(tx, tz)) continue;
      if (groundY(tx, tz) < -1.5) continue;
      placements.push([tx, groundY(tx, tz), tz, 0.75 + rnd(seed + i * 9) * 0.6]);
    }
    return { t1, lMat, cMat, bMat, placements };
  }, [cx, cz, seed, foliageKey, sun, noTeaIn]);

  // Distant Western Ghats mountain ridges surrounding the set
  const farRidges = useMemo(() => {
    const arr: { x: number; y: number; z: number; rx: number; ry: number; s: [number, number, number]; col: string }[] = [];
    const n = extraFarHills ? 14 : 10;
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2;
      const dist = 135 + rnd(seed + i * 13) * 90;
      arr.push({
        x: cx + Math.cos(ang) * dist,
        y: -8 + rnd(seed + i * 17) * 10,
        z: cz + Math.sin(ang) * dist,
        rx: 0,
        ry: ang + 0.5,
        s: [90 + rnd(i) * 50, 26 + rnd(i + 2) * 28, 45 + rnd(i + 3) * 30],
        col: i % 2 === 0 ? '#4A6658' : '#58707A',
      });
    }
    return arr;
  }, [cx, cz, seed, extraFarHills]);

  return (
    <group>
      <mesh position={[cx, 0, cz]} geometry={terrainGeo} material={terrainMat} receiveShadow />
      <primitive object={teaBushMesh} />
      <primitive object={grassMesh} />
      <primitive object={scatterMesh} />
      {trees.placements.map(([tx, ty, tz, sc], idx) => (
        <group key={'tr' + idx} position={[tx, ty, tz]} scale={[sc, sc, sc]} rotation={[0, idx * 1.1, 0]}>
          <mesh geometry={trees.t1.wood} material={trees.bMat} castShadow receiveShadow />
          <mesh geometry={trees.t1.cores} material={trees.cMat} castShadow />
          <mesh geometry={trees.t1.leaves} material={trees.lMat} castShadow />
        </group>
      ))}
      {farRidges.map((r, idx) => (
        <mesh key={'fr' + idx} position={[r.x, r.y, r.z]} rotation={[r.rx, r.ry, 0]} scale={r.s}>
          <coneGeometry args={[1, 1, 7]} />
          <meshStandardMaterial color={r.col} roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
};

// Monsoon rain particles around camera for S9-S10
const MonsoonRain: React.FC<{ t: number; cam: V3; strength: number }> = ({ t, cam, strength }) => {
  const count = 1400;
  const geo = useMemo(() => new THREE.BoxGeometry(0.012, 0.55, 0.012), []);
  const mat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#C8D6EA', transparent: true, opacity: 0.45, depthWrite: false }),
    []
  );
  const im = useMemo(() => new THREE.InstancedMesh(geo, mat, count), [geo, mat]);
  const ob = useMemo(() => new THREE.Object3D(), []);
  mat.opacity = 0.42 * strength;
  for (let i = 0; i < count; i++) {
    const rx = (rnd(i * 3) - 0.5) * 26;
    const rz = (rnd(i * 3 + 1) - 0.5) * 26;
    const ry = ((rnd(i * 3 + 2) * 18 - t * 11.5) % 18 + 18) % 18 - 4;
    ob.position.set(cam[0] + rx + ry * 0.14, cam[1] + ry, cam[2] + rz);
    ob.rotation.set(0, 0, -0.18);
    ob.updateMatrix();
    im.setMatrixAt(i, ob.matrix);
  }
  im.instanceMatrix.needsUpdate = true;
  im.userData = { auditSkip: true };
  return <primitive object={im} />;
};

export const World: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t, cam }) => {
  const n = shotNo(t);
  const pal = palette(t);
  const mats = useMemo(() => KVR_MATS(), []);
  const rustMat = useMemo(() => mats.railRust(), [mats]);
  const steelMat = useMemo(() => mats.railSteel(), [mats]);
  const sleeperMat = useMemo(() => mats.sleeper(), [mats]);
  const stoneMat = useMemo(() => mats.stone(), [mats]);
  const ruinStoneMat = useMemo(() => mats.ruinStone(), [mats]);
  const roofMat = useMemo(() => mats.roofTile(), [mats]);
  const stuccoMat = useMemo(() => mats.stuccoYellow(), [mats]);
  const trussMat = useMemo(() => mats.trussSteel(), [mats]);
  const plankMat = useMemo(() => mats.plank(), [mats]);
  const chestMat = useMemo(() => mats.teaChest(), [mats]);
  const mudMat = useMemo(() => mats.mud(), [mats]);

  // Readable in-world signs
  const milestoneTex = useMemo(
    () => signTex('mile', '#D9CEB4', '#2C221A', ['MUNNAR - TOP STATION', '35 KM · ESTD 1902'], '#4A3C2C'),
    []
  );
  const kvrSignTex = useMemo(
    () => signTex('kvr', '#F4EAD2', '#1C140E', ['KUNDALA VALLEY RAILWAY', 'MONORAIL SECTION · 1902'], '#3A281A'),
    []
  );
  const tataSignTex = useMemo(
    () => signTex('tata', '#FBF6E8', '#1C3554', ['K.D.H.P. REGIONAL OFFICE', 'OLD MUNNAR STATION (1902)'], '#1C3554'),
    []
  );
  const alumSignTex = useMemo(
    () => signTex('alum', '#E8ECEF', '#1B222C', ['ALUMINIUM BRIDGE', 'MUNNAR HERITAGE ROUTE'], '#343C46'),
    []
  );

  // Exclusion zones so tea bushes & grass don't grow inside roads, rails, rivers, or buildings
  const noZoneA = useMemo(
    () => (x: number, z: number) => Math.abs(x - ZONE.A) < 1.95 && Math.abs(z) < 38,
    []
  );
  const noZoneB = useMemo(
    () => (x: number, z: number) =>
      (x > ZONE.B - 2.2 && x < ZONE.B + 2.6 && Math.abs(z) < 42) ||
      (x > ZONE.B + 2.2 && x < ZONE.B + 6.5 && z > -7.5 && z < -0.5),
    []
  );
  const noZoneC = useMemo(
    () => (x: number, z: number) => Math.abs(x - ZONE.C) < 2.2 || Math.abs(z) < 13.5,
    []
  );
  const noZoneD = useMemo(
    () => (x: number, z: number) => (Math.abs(x - ZONE.D) < 5.0 && z > -1 && z < 8) || z < -3.0,
    []
  );
  const noZoneE = useMemo(
    () => (x: number, z: number) => Math.abs(x - ZONE.E) < 2.8 || Math.abs(z) < 11.0,
    []
  );
  const noZoneF = useMemo(
    () => (x: number, z: number) =>
      (Math.abs(x - ZONE.F) < 9.5 && z > -8 && z < 16) ||
      (z > -34 && z < -12) ||
      (Math.abs(x - ZONE.F) < 6 && z < -54 && z > -72),
    []
  );

  return (
    <group>
      <SkyDome t={t} cam={cam} />

      {/* ---------------- ZONE A: S1-S2 Present-day Munnar Tea Valley & Buried Ghost Rail ---------------- */}
      {n <= 2 && (
        <group>
          <ZoneNature cx={ZONE.A} cz={0} seed={11} foliageKey="golden" sun={pal.sunDir} noTeaIn={noZoneA} noGrassIn={noZoneA} />
          {/* Overgrown rusted iron rail half-buried in moss & tea roots */}
          <mesh position={[0, 0.04, -4]} rotation={[0.01, 0.02, 0.04]} material={rustMat} castShadow receiveShadow>
            <boxGeometry args={[0.08, 0.07, 46]} />
          </mesh>
          {Array.from({ length: 34 }, (_, i) => {
            const sz = -26 + i * 1.4;
            return (
              <mesh
                key={'slA' + i}
                position={[(rnd(i * 5) - 0.5) * 0.08, 0.01, sz]}
                rotation={[0, (rnd(i * 7) - 0.5) * 0.16, (rnd(i * 9) - 0.5) * 0.08]}
                material={sleeperMat}
                receiveShadow
              >
                <boxGeometry args={[0.85, 0.05, 0.15]} />
              </mesh>
            );
          })}
          {/* Weathered stone & wood railway milestone sign at (-1.15, 0, -2.2) */}
          <group position={[-1.15, 0, -2.2]} rotation={[0, 0.42, 0.04]}>
            <mesh position={[0, 0.45, 0]} material={sleeperMat} castShadow>
              <boxGeometry args={[0.1, 0.9, 0.1]} />
            </mesh>
            <mesh position={[0, 0.78, 0.06]} castShadow>
              <boxGeometry args={[0.74, 0.36, 0.05]} />
              <meshStandardMaterial map={milestoneTex} roughness={0.85} />
            </mesh>
          </group>
        </group>
      )}

      {/* ---------------- ZONE B: S3-S6 1902 Construction, Ewing Monorail & Villagers ---------------- */}
      {n >= 3 && n <= 6 && (
        <group>
          <ZoneNature cx={ZONE.B} cz={n === 6 ? -18 : -4} seed={23} foliageKey="summer" sun={pal.sunDir} noTeaIn={noZoneB} noGrassIn={noZoneB} />
          <EwingMonorailSystem t={t} showTrain={n >= 4} />

          {/* 1902 Construction Depot & Tea-Chest Loading Shed (seen in S3) */}
          <group position={[ZONE.B + 3.6, 0, -4.2]}>
            {/* Timber platform */}
            <mesh position={[0, 0.16, 0]} material={plankMat} receiveShadow castShadow>
              <boxGeometry args={[2.6, 0.32, 4.8]} />
            </mesh>
            {/* Open-front timber shed with pitched corrugated/tile roof */}
            {[[-1.1, -2.1], [1.1, -2.1], [-1.1, 2.1], [1.1, 2.1]].map(([px, pz], i) => (
              <mesh key={'sp' + i} position={[px, 1.35, pz]} material={sleeperMat} castShadow>
                <boxGeometry args={[0.14, 2.3, 0.14]} />
              </mesh>
            ))}
            <mesh position={[0, 2.65, 0]} rotation={[0, 0, 0.22]} material={roofMat} castShadow receiveShadow>
              <boxGeometry args={[3.2, 0.14, 5.2]} />
            </mesh>
            {/* Hanging warm lantern */}
            <mesh position={[-0.2, 2.35, 1.0]}>
              <sphereGeometry args={[0.11, 10, 10]} />
              <meshStandardMaterial color="#FFE2A8" emissive="#FFAA40" emissiveIntensity={14} />
            </mesh>
            {/* Stacked K.D.H.P. tea chests ready for transport */}
            <TeaChest pos={[-0.55, 0.32, -1.2]} rotY={0.12} size={0.56} mat={chestMat} />
            <TeaChest pos={[0.15, 0.32, -1.15]} rotY={-0.06} size={0.54} mat={chestMat} />
            <TeaChest pos={[-0.22, 0.88, -1.18]} rotY={0.22} size={0.50} mat={chestMat} />
            <TeaChest pos={[-0.45, 0.32, 0.8]} rotY={-0.1} size={0.56} mat={chestMat} />
            {/* Signboard facing road */}
            <mesh position={[-1.2, 1.85, 1.8]} rotation={[0, -Math.PI / 2, 0]} castShadow>
              <boxGeometry args={[1.45, 0.62, 0.06]} />
              <meshStandardMaterial map={kvrSignTex} roughness={0.78} />
            </mesh>
          </group>
        </group>
      )}

      {/* ---------------- ZONE C: S7 1908 Steam Narrow-Gauge Bridge & Valley ---------------- */}
      {n === 7 && (
        <group>
          <ZoneNature cx={ZONE.C} cz={0} seed={37} foliageKey="golden" sun={pal.sunDir} noTeaIn={noZoneC} noGrassIn={noZoneC} />
          {/* Sparkling mountain stream flowing under the bridge */}
          <mesh position={[ZONE.C, -4.4, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[140, 18]} />
            <meshStandardMaterial color="#2D5A6B" roughness={0.18} metalness={0.35} />
          </mesh>
          <SteamTrain1908 t={t} />
        </group>
      )}

      {/* ---------------- ZONE D: S8 Top Station Cliff & Kottagudi Ropeway ---------------- */}
      {n === 8 && (
        <group>
          <ZoneNature cx={ZONE.D} cz={0} seed={53} foliageKey="summer" sun={pal.sunDir} noTeaIn={noZoneD} noGrassIn={noZoneD} extraFarHills />
          {/* Distant Kottagudi Tamil Nadu valley floor & miniature estate patchwork far below (y = -82) */}
          <mesh position={[ZONE.D, -82, -260]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[520, 420]} />
            <meshStandardMaterial color="#7C9062" roughness={0.95} />
          </mesh>
          <TopStationRopeway t={t} />
        </group>
      )}

      {/* ---------------- ZONE E: S9-S10 1924 Great Flood of '99 & Aftermath ---------------- */}
      {(n === 9 || n === 10) && (() => {
        const sU = n === 10 ? 1 : slideU(t);
        const wU = n === 10 ? 1 : washU(t);
        const riverY = n === 10 ? -2.4 : lerp(-3.1, -0.95, sprog(t, 54.0, 61.5));
        return (
          <group>
            <ZoneNature cx={ZONE.E} cz={0} seed={71} foliageKey="overcast" sun={pal.sunDir} noTeaIn={noZoneE} noGrassIn={noZoneE} />

            {/* Surging muddy flood river */}
            <mesh position={[ZONE.E, riverY, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[140, 22]} />
              <meshStandardMaterial color="#5E4530" roughness={0.28} metalness={0.25} />
            </mesh>
            {/* White churning floodwater foam crests */}
            {Array.from({ length: 16 }, (_, i) => {
              const fx = ZONE.E - 18 + ((i * 3.1 + t * 5.2) % 36);
              const fz = -5 + (i % 5) * 2.4;
              return (
                <mesh key={'fm' + i} position={[fx, riverY + 0.06, fz]} rotation={[-Math.PI / 2, 0, 0]}>
                  <planeGeometry args={[1.4, 0.35]} />
                  <meshBasicMaterial color="#D8D2C6" transparent opacity={0.48} depthWrite={false} />
                </mesh>
              );
            })}

            {/* Approach embankments & intact end piers */}
            {[-9.5, 9.5].map((pz, i) => (
              <mesh key={'ep' + i} position={[ZONE.E, -2.1, pz]} material={stoneMat} castShadow receiveShadow>
                <boxGeometry args={[2.3, 4.4, 1.8]} />
              </mesh>
            ))}

            {/* Twin rails on approach embankments */}
            {[-0.325, 0.325].map((dx, i) => (
              <React.Fragment key={'ar' + i}>
                <mesh position={[ZONE.E + dx, 0.10, 17.5]} material={rustMat} castShadow>
                  <boxGeometry args={[0.06, 0.08, 16]} />
                </mesh>
                <mesh position={[ZONE.E + dx, 0.10, -17.5]} material={rustMat} castShadow>
                  <boxGeometry args={[0.06, 0.08, 16]} />
                </mesh>
              </React.Fragment>
            ))}

            {/* Center bridge span: intact before washU, snaps & tumbles downstream into flood! */}
            <group
              position={[ZONE.E + wU * 8.5, -wU * 2.6, 0]}
              rotation={[wU * 0.25, wU * 0.35, -wU * 0.55]}
            >
              <mesh position={[0, -0.05, 0]} material={sleeperMat} castShadow>
                <boxGeometry args={[1.8, 0.16, 17.5]} />
              </mesh>
              {[-0.78, 0.78].map((gx, i) => (
                <mesh key={'bg' + i} position={[gx, -0.22, 0]} material={trussMat} castShadow>
                  <boxGeometry args={[0.16, 0.5, 17.5]} />
                </mesh>
              ))}
              {[-0.325, 0.325].map((dx, i) => (
                <mesh key={'br' + i} position={[dx, 0.1, 0]} material={steelMat} castShadow>
                  <boxGeometry args={[0.06, 0.08, 17.5]} />
                </mesh>
              ))}
            </group>

            {/* Lone bent rail jutting out over the broken pier in S9 aftermath / S10 */}
            {wU > 0.2 && (
              <mesh position={[ZONE.E - 0.325, 0.06, 8.2]} rotation={[0.18, 0.12, 0]} material={rustMat} castShadow>
                <boxGeometry args={[0.07, 0.09, 3.2]} />
              </mesh>
            )}

            {/* Cascading Landslide Mud Wave & Tumbling Boulders from left hillside (x = ZONE.E - 14 -> ZONE.E + 2) */}
            {sU > 0.02 && (
              <group>
                {/* Mudflow tongue sliding down the slope */}
                <mesh
                  position={[ZONE.E - 11 + sU * 11.5, 4.2 - sU * 4.8, 0.5]}
                  rotation={[0, 0, -0.42]}
                  material={mudMat}
                  castShadow
                  receiveShadow
                >
                  <boxGeometry args={[14, 1.4, 9.5]} />
                </mesh>
                {/* 42 Faceted tumbling boulders */}
                {Array.from({ length: 42 }, (_, i) => {
                  const delay = rnd(i * 11) * 0.45;
                  const bu = clamp((sU - delay) / 0.55);
                  const bx = ZONE.E - 13.5 + bu * (12.5 + rnd(i * 5) * 6.5);
                  const bz = (rnd(i * 7) - 0.5) * 11;
                  const by = (1 - bu) * (4.5 + rnd(i * 13) * 4.5) + bu * (riverY + 0.35);
                  const r = 0.22 + rnd(i * 3) * 0.55;
                  return (
                    <mesh
                      key={'bd' + i}
                      position={[bx, by, bz]}
                      rotation={[bu * 4 + i, bu * 3, i]}
                      material={mudMat}
                      castShadow
                    >
                      <dodecahedronGeometry args={[r, 0]} />
                    </mesh>
                  );
                })}
              </group>
            )}

            <MonsoonRain t={t} cam={cam} strength={pal.rain} />
          </group>
        );
      })()}

      {/* ---------------- ZONE F: S11 Present-Day Munnar Heritage Landmarks ---------------- */}
      {n === 11 && (
        <group>
          <ZoneNature cx={ZONE.F} cz={-24} seed={97} foliageKey="golden" sun={pal.sunDir} noTeaIn={noZoneF} noGrassIn={noZoneF} extraFarHills />

          {/* 1. OLD MUNNAR STATION / TATA TEA (KDHP) REGIONAL OFFICE (z = 2.0) */}
          <group position={[ZONE.F, 0, 2.0]}>
            {/* Stone plinth */}
            <mesh position={[0, 0.2, 0]} material={stoneMat} receiveShadow castShadow>
              <boxGeometry args={[12.8, 0.4, 7.6]} />
            </mesh>
            {/* Pale-yellow colonial stucco walls */}
            <mesh position={[0, 2.1, 0]} material={stuccoMat} castShadow receiveShadow>
              <boxGeometry args={[12.0, 3.4, 6.4]} />
            </mesh>
            {/* Steeply pitched red-clay tile gable roof */}
            <mesh position={[0, 4.35, 1.75]} rotation={[0.42, 0, 0]} material={roofMat} castShadow receiveShadow>
              <boxGeometry args={[12.8, 0.22, 4.4]} />
            </mesh>
            <mesh position={[0, 4.35, -1.75]} rotation={[-0.42, 0, 0]} material={roofMat} castShadow receiveShadow>
              <boxGeometry args={[12.8, 0.22, 4.4]} />
            </mesh>
            {/* Front verandah porch canopy & pillars */}
            <mesh position={[0, 3.05, 3.9]} rotation={[0.2, 0, 0]} material={roofMat} castShadow>
              <boxGeometry args={[8.4, 0.14, 1.9]} />
            </mesh>
            {[-3.6, -1.2, 1.2, 3.6].map((px, i) => (
              <mesh key={'vp' + i} position={[px, 1.65, 4.5]} castShadow>
                <cylinderGeometry args={[0.09, 0.11, 2.7, 10]} />
                <meshStandardMaterial color="#F7F3E8" roughness={0.6} />
              </mesh>
            ))}
            {/* Warm white-trimmed windows */}
            {[-4.2, -2.0, 2.0, 4.2].map((wx, i) => (
              <group key={'win' + i} position={[wx, 2.15, 3.22]}>
                <mesh>
                  <boxGeometry args={[1.15, 1.45, 0.08]} />
                  <meshStandardMaterial color="#F6F2E6" roughness={0.5} />
                </mesh>
                <mesh position={[0, 0, 0.03]}>
                  <boxGeometry args={[0.92, 1.22, 0.06]} />
                  <meshStandardMaterial color="#3A2E26" emissive="#FFD590" emissiveIntensity={0.85} roughness={0.3} />
                </mesh>
              </group>
            ))}
            {/* Old iron rails reused as heritage gateposts out front */}
            {[-3.2, 3.2].map((gx, i) => (
              <mesh key={'gp' + i} position={[gx, 0.85, 6.2]} material={rustMat} castShadow>
                <boxGeometry args={[0.12, 1.7, 0.12]} />
              </mesh>
            ))}
            {/* Readable Signboard */}
            <mesh position={[0, 3.45, 4.75]} castShadow>
              <boxGeometry args={[3.4, 0.88, 0.08]} />
              <meshStandardMaterial map={tataSignTex} roughness={0.6} />
            </mesh>
          </group>

          {/* 2. ALUMINIUM BRIDGE (Silver-grey steel truss road bridge over river at z = -23) */}
          <group position={[ZONE.F, 0, -23.0]}>
            {/* River water below */}
            <mesh position={[0, -2.8, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[140, 18]} />
              <meshStandardMaterial color="#2C5E6E" roughness={0.2} metalness={0.35} />
            </mesh>
            {/* Masonry abutments */}
            {[-9.8, 9.8].map((az, i) => (
              <mesh key={'aa' + i} position={[0, -1.5, az]} material={stoneMat} castShadow receiveShadow>
                <boxGeometry args={[4.4, 3.2, 2.2]} />
              </mesh>
            ))}
            {/* Asphalt road deck */}
            <mesh position={[0, 0.08, 0]} receiveShadow castShadow>
              <boxGeometry args={[3.8, 0.22, 20.0]} />
              <meshStandardMaterial color="#3A3D42" roughness={0.85} />
            </mesh>
            {/* Pratt-truss silver-grey steel girders on both sides */}
            {[-1.95, 1.95].map((tx, side) => (
              <group key={'tr' + side} position={[tx, 0, 0]}>
                {/* Top & bottom chords */}
                <mesh position={[0, 2.2, 0]} material={trussMat} castShadow>
                  <boxGeometry args={[0.18, 0.18, 19.6]} />
                </mesh>
                <mesh position={[0, 0.18, 0]} material={trussMat} castShadow>
                  <boxGeometry args={[0.2, 0.2, 19.6]} />
                </mesh>
                {/* Vertical & diagonal web struts */}
                {[-9, -6, -3, 0, 3, 6, 9].map((tz, vi) => (
                  <React.Fragment key={'tv' + vi}>
                    <mesh position={[0, 1.18, tz]} material={trussMat} castShadow>
                      <boxGeometry args={[0.14, 2.1, 0.14]} />
                    </mesh>
                    {vi < 6 && (
                      <mesh position={[0, 1.18, tz + 1.5]} rotation={[0.92, 0, 0]} material={trussMat} castShadow>
                        <boxGeometry args={[0.11, 3.6, 0.11]} />
                      </mesh>
                    )}
                  </React.Fragment>
                ))}
              </group>
            ))}
            {/* Top overhead portal bracing */}
            {[-6, 0, 6].map((pz, i) => (
              <mesh key={'pb' + i} position={[0, 2.2, pz]} material={trussMat} castShadow>
                <boxGeometry args={[4.05, 0.15, 0.15]} />
              </mesh>
            ))}
            {/* Bridge nameplate */}
            <mesh position={[2.08, 1.35, 5.2]} rotation={[0, Math.PI / 2, 0]} castShadow>
              <boxGeometry args={[2.1, 0.65, 0.06]} />
              <meshStandardMaterial map={alumSignTex} roughness={0.6} />
            </mesh>
          </group>

          {/* 3. TOP STATION RUINS (Weathered stone ropeway pillars on cliff edge at z = -64) */}
          <group position={[ZONE.F, 0, -64.0]}>
            {/* Broken masonry platform */}
            <mesh position={[0, 0.15, 0]} material={ruinStoneMat} receiveShadow castShadow>
              <boxGeometry args={[6.2, 0.45, 4.8]} />
            </mesh>
            {/* Weathered stone pillars & rusted anchor wheel */}
            {[-1.7, 1.7].map((px, i) => (
              <mesh key={'rp' + i} position={[px, 1.35, -0.6]} rotation={[0.03 * (i ? 1 : -1), 0, 0.04]} material={ruinStoneMat} castShadow>
                <boxGeometry args={[0.72, 2.4, 0.72]} />
              </mesh>
            ))}
            <mesh position={[0, 0.8, 0.4]} rotation={[0.12, 0.4, 0.25]} material={rustMat} castShadow>
              <torusGeometry args={[0.75, 0.09, 10, 24]} />
            </mesh>
            <mesh position={[-1.4, 0.42, 1.4]} rotation={[0.1, 0.3, -0.2]} material={rustMat} castShadow>
              <boxGeometry args={[0.08, 0.08, 2.6]} />
            </mesh>
          </group>
        </group>
      )}
    </group>
  );
};
