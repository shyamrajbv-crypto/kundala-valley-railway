// Multi-part 3D hero vehicles & machinery for Kundala Valley Railway (1902-1924).
// All kinematics, wheel rotations, bullock gaits, coupling rods, steam puffs & ropeway crates are pure functions of t.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, ZONE, MONO, monoZ, steamZ, rnd, lerp } from './cues';
import { KVR_MATS } from './kvrtex';

// Reusable detailed spoked iron wheel (rim, hub, radial spokes, optional double flange for Ewing rail wheel)
const SpokedWheel: React.FC<{
  radius: number;
  width: number;
  spokes: number;
  rotX: number;
  doubleFlange?: boolean;
  mat: THREE.Material;
  hubMat?: THREE.Material;
}> = ({ radius, width, spokes, rotX, doubleFlange, mat, hubMat }) => {
  const spokeAngles = useMemo(() => Array.from({ length: spokes }, (_, i) => (i / spokes) * Math.PI * 2), [spokes]);
  return (
    <group rotation={[rotX, 0, 0]}>
      {/* Outer iron tread */}
      <mesh rotation={[0, 0, Math.PI / 2]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, width, 28, 1, true]} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]} material={mat} castShadow>
        <torusGeometry args={[radius - 0.025, 0.028, 10, 28]} />
      </mesh>
      {/* Double flanges on Ewing rail wheel so it locks safely onto the single iron rail */}
      {doubleFlange && (
        <>
          <mesh position={[-width * 0.48, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mat} castShadow>
            <cylinderGeometry args={[radius + 0.045, radius + 0.045, 0.018, 24]} />
          </mesh>
          <mesh position={[width * 0.48, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mat} castShadow>
            <cylinderGeometry args={[radius + 0.045, radius + 0.045, 0.018, 24]} />
          </mesh>
        </>
      )}
      {/* Center axle hub */}
      <mesh rotation={[0, 0, Math.PI / 2]} material={hubMat ?? mat} castShadow>
        <cylinderGeometry args={[radius * 0.22, radius * 0.22, width * 1.25, 14]} />
      </mesh>
      {/* Radial spokes */}
      {spokeAngles.map((a, idx) => (
        <mesh
          key={idx}
          position={[0, Math.cos(a) * radius * 0.48, Math.sin(a) * radius * 0.48]}
          rotation={[a, 0, 0]}
          material={mat}
          castShadow
        >
          <cylinderGeometry args={[0.018, 0.022, radius * 0.92, 6]} />
        </mesh>
      ))}
    </group>
  );
};

// Stenciled wooden tea chest
export const TeaChest: React.FC<{ pos: V3; rotY?: number; size?: number; mat: THREE.Material }> = ({
  pos, rotY = 0, size = 0.56, mat,
}) => (
  <mesh position={[pos[0], pos[1] + size / 2, pos[2]]} rotation={[0, rotY, 0]} material={mat} castShadow receiveShadow>
    <boxGeometry args={[size, size, size]} />
  </mesh>
);

// Articulated 3D Zebu Bullock with curved horns, hump, yoke harness & 4 walking legs
const Bullock: React.FC<{ pos: V3; walkDist: number; phaseOff: number; hideCol: string; spotCol: string }> = ({
  pos, walkDist, phaseOff, hideCol, spotCol,
}) => {
  const ph = (walkDist / 1.1) * Math.PI * 2 + phaseOff;
  const fl = Math.sin(ph) * 0.34;
  const fr = -Math.sin(ph) * 0.34;
  const bl = -Math.sin(ph) * 0.32;
  const br = Math.sin(ph) * 0.32;
  const bob = Math.abs(Math.cos(ph)) * 0.02;
  const tailSwing = Math.sin(ph * 1.5) * 0.22;

  const legGeo = (x: number, z: number, ang: number, key: string) => (
    <group key={key} position={[x, 0.58, z]} rotation={[ang, 0, 0]}>
      <mesh position={[0, -0.26, 0]} castShadow>
        <cylinderGeometry args={[0.065, 0.045, 0.56, 8]} />
        <meshStandardMaterial color={hideCol} roughness={0.85} />
      </mesh>
      <mesh position={[0, -0.55, 0]} castShadow>
        <cylinderGeometry args={[0.048, 0.052, 0.07, 8]} />
        <meshStandardMaterial color="#2A221C" roughness={0.7} />
      </mesh>
    </group>
  );

  return (
    <group position={[pos[0], pos[1] + bob, pos[2]]}>
      {/* Torso */}
      <mesh position={[0, 0.88, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <capsuleGeometry args={[0.32, 0.88, 6, 14]} />
        <meshStandardMaterial color={hideCol} roughness={0.86} />
      </mesh>
      {/* Saddle patch */}
      <mesh position={[0.04, 0.96, 0.08]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <capsuleGeometry args={[0.27, 0.42, 4, 10]} />
        <meshStandardMaterial color={spotCol} roughness={0.88} />
      </mesh>
      {/* Distinctive Indian Zebu shoulder hump */}
      <mesh position={[0, 1.24, -0.32]} castShadow>
        <sphereGeometry args={[0.22, 12, 10]} />
        <meshStandardMaterial color={hideCol} roughness={0.85} />
      </mesh>
      {/* Neck & Head facing -Z */}
      <group position={[0, 1.02, -0.62]} rotation={[0.18 + Math.sin(ph) * 0.04, 0, 0]}>
        <mesh position={[0, 0.04, -0.14]} rotation={[Math.PI / 2.3, 0, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.22, 0.42, 10]} />
          <meshStandardMaterial color={hideCol} roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.1, -0.4]} rotation={[0.45, 0, 0]} castShadow>
          <boxGeometry args={[0.24, 0.26, 0.44]} />
          <meshStandardMaterial color={hideCol} roughness={0.85} />
        </mesh>
        {/* Dark muzzle & eyes */}
        <mesh position={[0, 0.02, -0.6]} castShadow>
          <boxGeometry args={[0.19, 0.16, 0.12]} />
          <meshStandardMaterial color="#3A2D28" roughness={0.75} />
        </mesh>
        {/* Curved horns */}
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[side * 0.14, 0.28, -0.34]}
            rotation={[0.4, 0, side * -0.55]}
            castShadow
          >
            <coneGeometry args={[0.04, 0.34, 8]} />
            <meshStandardMaterial color="#4B3E32" roughness={0.55} />
          </mesh>
        ))}
        {/* Ears */}
        {[-1, 1].map((side) => (
          <mesh key={'e' + side} position={[side * 0.17, 0.14, -0.32]} rotation={[0, 0, side * 0.8]} castShadow>
            <boxGeometry args={[0.14, 0.05, 0.08]} />
            <meshStandardMaterial color={spotCol} roughness={0.85} />
          </mesh>
        ))}
      </group>
      {/* Tail */}
      <group position={[0, 1.0, 0.58]} rotation={[0.28, 0, tailSwing]}>
        <mesh position={[0, -0.26, 0.04]} castShadow>
          <cylinderGeometry args={[0.025, 0.015, 0.56, 6]} />
          <meshStandardMaterial color={hideCol} roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.54, 0.06]} castShadow>
          <sphereGeometry args={[0.045, 6, 6]} />
          <meshStandardMaterial color="#2C221E" roughness={0.9} />
        </mesh>
      </group>
      {/* 4 Articulated Legs */}
      {legGeo(-0.18, -0.36, fl, 'fl')}
      {legGeo(0.18, -0.36, fr, 'fr')}
      {legGeo(-0.18, 0.36, bl, 'bl')}
      {legGeo(0.18, 0.36, br, 'br')}
    </group>
  );
};

// ---------- ZONE B (1902): Single-Rail Track + Dirt Cart Road + Ewing Monorail + Bullock Team ----------
export const EwingMonorailSystem: React.FC<{ t: number; showTrain: boolean }> = ({ t, showTrain }) => {
  const mats = useMemo(() => KVR_MATS(), []);
  const railMat = useMemo(() => mats.railSteel(), [mats]);
  const sleeperMat = useMemo(() => mats.sleeper(), [mats]);
  const roadMat = useMemo(() => mats.laterite(), [mats]);
  const plankMat = useMemo(() => mats.plank(), [mats]);
  const chestMat = useMemo(() => mats.teaChest(), [mats]);
  const blackIron = useMemo(() => mats.locoBlack(), [mats]);
  const redIron = useMemo(() => mats.locoRed(), [mats]);

  const sleepers = useMemo(() => {
    const arr: number[] = [];
    for (let z = -46; z <= 22; z += 0.85) arr.push(z);
    return arr;
  }, []);

  const mz = monoZ(t);
  const dist = Math.max(0, 10.0 - mz);
  const rotSmall = -(dist / MONO.smallR);
  const rotBig = -(dist / MONO.bigR);
  // Subtle bounce of the helical suspension spring as the big road wheel rolls over pebbles
  const springFlex = Math.sin(dist * 3.4) * 0.015;

  return (
    <group>
      {/* Packed red laterite mountain cart road */}
      <mesh position={[ZONE.B + 0.5, 0.008, -12]} rotation={[-Math.PI / 2, 0, 0]} material={roadMat} receiveShadow>
        <planeGeometry args={[4.1, 72]} />
      </mesh>

      {/* Single Iron Rail on timber sleepers along left edge of road (x = MONO.railX) */}
      <mesh position={[MONO.railX, MONO.railTopY - 0.04, -12]} material={railMat} castShadow receiveShadow>
        <boxGeometry args={[0.08, 0.08, 70]} />
      </mesh>
      {/* Rail web & foot */}
      <mesh position={[MONO.railX, MONO.railTopY - 0.08, -12]} material={blackIron} receiveShadow>
        <boxGeometry args={[0.14, 0.03, 70]} />
      </mesh>
      {sleepers.map((z, i) => (
        <mesh
          key={i}
          position={[MONO.railX + 0.02, 0.03, z]}
          rotation={[0, (rnd(i) - 0.5) * 0.03, 0]}
          material={sleeperMat}
          receiveShadow
          castShadow
        >
          <boxGeometry args={[0.88, 0.06, 0.16]} />
        </mesh>
      ))}

      {showTrain && (
        <group>
          {/* EWING MONORAIL WAGON at z = mz */}
          <group position={[0, 0, mz]}>
            {/* Two small double-flanged iron wheels riding directly on top of the single iron rail */}
            {[-1.35, 1.35].map((dz, idx) => (
              <group key={idx} position={[MONO.railX, MONO.railTopY + MONO.smallR, dz]}>
                <SpokedWheel radius={MONO.smallR} width={0.14} spokes={8} rotX={rotSmall} doubleFlange mat={blackIron} />
              </group>
            ))}

            {/* Longitudinal steel spine frame above small rail wheels */}
            <mesh position={[MONO.railX, 0.54, 0]} material={redIron} castShadow receiveShadow>
              <boxGeometry args={[0.26, 0.14, 3.8]} />
            </mesh>
            {/* Axle brackets down to small wheels */}
            {[-1.35, 1.35].map((dz, idx) => (
              <mesh key={'ax' + idx} position={[MONO.railX, 0.42, dz]} material={blackIron} castShadow>
                <boxGeometry args={[0.24, 0.2, 0.18]} />
              </mesh>
            ))}

            {/* Outrigger Steel Arm + Coiled Helical Suspension Spring -> Large Spoked Road Balance Wheel */}
            <mesh position={[(MONO.railX + MONO.bigWheelX) / 2, 0.72, 0]} material={blackIron} castShadow>
              <boxGeometry args={[MONO.bigWheelX - MONO.railX + 0.15, 0.1, 0.22]} />
            </mesh>
            {/* Diagonal brace strut */}
            <mesh
              position={[(MONO.railX + MONO.bigWheelX) / 2, 0.86, 0.28]}
              rotation={[0, 0, -0.22]}
              material={blackIron}
              castShadow
            >
              <boxGeometry args={[1.65, 0.06, 0.06]} />
            </mesh>
            {/* Helical suspension spring stack over the big wheel axle */}
            <group position={[MONO.bigWheelX - 0.14, 0.70 + springFlex * 0.5, 0]}>
              {[0, 1, 2, 3, 4].map((c) => (
                <mesh key={c} position={[0, c * 0.032, 0]} rotation={[Math.PI / 2, 0, 0]} material={railMat} castShadow>
                  <torusGeometry args={[0.065, 0.014, 8, 16]} />
                </mesh>
              ))}
            </group>

            {/* HUGE 1.36m Spoked Road Balance Wheel rolling on the dirt track (x = MONO.bigWheelX) */}
            <group position={[MONO.bigWheelX, MONO.roadY + MONO.bigR, 0]}>
              <SpokedWheel radius={MONO.bigR} width={0.11} spokes={14} rotX={rotBig} mat={blackIron} hubMat={redIron} />
            </group>

            {/* Wagon wooden deck & side stakes */}
            <mesh position={[MONO.railX + 0.22, 0.68, 0]} material={plankMat} castShadow receiveShadow>
              <boxGeometry args={[1.38, 0.1, 3.9]} />
            </mesh>
            {/* Side wooden rails */}
            {[-0.44, 0.88].map((dx, k) => (
              <mesh key={'sr' + k} position={[MONO.railX + dx, 0.88, 0]} material={plankMat} castShadow>
                <boxGeometry args={[0.07, 0.34, 3.8]} />
              </mesh>
            ))}

            {/* Stacked K.D.H.P. Tea Chests on the flatbed */}
            <TeaChest pos={[MONO.railX - 0.08, 0.73, -1.1]} rotY={0.04} size={0.56} mat={chestMat} />
            <TeaChest pos={[MONO.railX + 0.52, 0.73, -1.05]} rotY={-0.05} size={0.56} mat={chestMat} />
            <TeaChest pos={[MONO.railX - 0.06, 0.73, -0.35]} rotY={-0.03} size={0.58} mat={chestMat} />
            <TeaChest pos={[MONO.railX + 0.54, 0.73, -0.32]} rotY={0.06} size={0.56} mat={chestMat} />
            <TeaChest pos={[MONO.railX + 0.2, 1.30, -0.72]} rotY={0.1} size={0.52} mat={chestMat} />
            <TeaChest pos={[MONO.railX - 0.05, 0.73, 0.48]} rotY={0.02} size={0.56} mat={chestMat} />
            <TeaChest pos={[MONO.railX + 0.52, 0.73, 0.52]} rotY={-0.04} size={0.56} mat={chestMat} />
            <TeaChest pos={[MONO.railX + 0.22, 1.29, 0.12]} rotY={-0.08} size={0.52} mat={chestMat} />
          </group>

          {/* PAIR OF ARTICULATED ZEBU BULLOCKS pulling from ahead (z = mz - 3.65) */}
          <group position={[0, 0, mz - 3.65]}>
            {/* Wooden neck yoke connecting the two bullocks */}
            <mesh position={[MONO.railX + 1.18, 1.18, -0.36]} rotation={[0, 0, Math.PI / 2]} material={sleeperMat} castShadow>
              <cylinderGeometry args={[0.055, 0.055, 1.45, 10]} />
            </mesh>
            {/* Drawbar & iron hitch chains running back to wagon front */}
            <mesh position={[MONO.railX + 0.72, 0.76, 0.85]} rotation={[-0.22, -0.25, 0]} material={blackIron} castShadow>
              <cylinderGeometry args={[0.03, 0.03, 2.25, 8]} />
            </mesh>
            <Bullock pos={[MONO.railX + 0.72, 0, 0]} walkDist={dist} phaseOff={0} hideCol="#E8DEC8" spotCol="#7A5236" />
            <Bullock pos={[MONO.railX + 1.62, 0, 0.06]} walkDist={dist} phaseOff={1.8} hideCol="#EFE8D8" spotCol="#543B2B" />
          </group>
        </group>
      )}
    </group>
  );
};

// ---------- ZONE C (1908): 2 ft Narrow-Gauge Steam Locomotive + River Bridge + Tea Boxcars ----------
export const SteamTrain1908: React.FC<{ t: number }> = ({ t }) => {
  const mats = useMemo(() => KVR_MATS(), []);
  const railMat = useMemo(() => mats.railSteel(), [mats]);
  const sleeperMat = useMemo(() => mats.sleeper(), [mats]);
  const stoneMat = useMemo(() => mats.stone(), [mats]);
  const trussMat = useMemo(() => mats.trussSteel(), [mats]);
  const locoGreen = useMemo(() => mats.locoGreen(), [mats]);
  const locoBlack = useMemo(() => mats.locoBlack(), [mats]);
  const locoRed = useMemo(() => mats.locoRed(), [mats]);
  const brassMat = useMemo(() => mats.brass(), [mats]);
  const plankMat = useMemo(() => mats.plank(), [mats]);
  const chestMat = useMemo(() => mats.teaChest(), [mats]);

  const sz = steamZ(t);
  const dist = Math.max(0, 17.5 - sz);
  const wheelR = 0.40;
  const theta = -(dist / wheelR);
  // Linked side coupling rod offset (template effect 4: driven strictly by wheel crank angle!)
  const crankR = 0.16;
  const rodY = Math.sin(theta) * crankR;
  const rodZ = Math.cos(theta) * crankR;

  const sleepers = useMemo(() => {
    const arr: number[] = [];
    for (let z = -34; z <= 28; z += 0.55) arr.push(z);
    return arr;
  }, []);

  // Volumetric steam & coal smoke puffs rising from chimney at (ZONE.C, 2.38, sz - 1.45)
  const puffs = useMemo(() => {
    const out: { y: number; z: number; x: number; r: number; op: number; col: string }[] = [];
    for (let i = 0; i < 20; i++) {
      const birth = Math.floor(t * 5 - i) / 5;
      const age = t - birth;
      if (age < 0 || age > 3.6) continue;
      const z0 = lerp(17.5, -21.0, Math.min(1, Math.max(0, (birth - 38.5) / (47.55 - 38.5))));
      const rise = age * 1.45;
      const driftZ = age * 0.9;
      const driftX = Math.sin(birth * 7.3) * 0.15 + age * 0.25;
      out.push({
        x: ZONE.C + driftX,
        y: 2.38 + rise,
        z: z0 - 1.45 + driftZ,
        r: 0.18 + age * 0.36,
        op: Math.max(0, 0.72 * (1 - age / 3.6)),
        col: i % 3 === 0 ? '#C8CED6' : '#F2F4F8',
      });
    }
    return out;
  }, [t]);

  return (
    <group>
      {/* Twin 2 ft (0.65m) Narrow-Gauge Rails */}
      {[-0.325, 0.325].map((dx, i) => (
        <mesh key={i} position={[ZONE.C + dx, 0.10, -3]} material={railMat} castShadow receiveShadow>
          <boxGeometry args={[0.06, 0.08, 66]} />
        </mesh>
      ))}
      {sleepers.map((z, i) => (
        <mesh key={i} position={[ZONE.C, 0.03, z]} material={sleeperMat} receiveShadow castShadow>
          <boxGeometry args={[1.15, 0.06, 0.14]} />
        </mesh>
      ))}

      {/* River Gorge Masonry Piers & Steel Plate Girder Railway Bridge (z = -11..+11) */}
      {[-11.5, -4.0, 4.0, 11.5].map((bz, idx) => (
        <mesh key={'pier' + idx} position={[ZONE.C, -3.2, bz]} material={stoneMat} castShadow receiveShadow>
          <boxGeometry args={[2.2, 6.2, 1.5]} />
        </mesh>
      ))}
      {/* Bridge deck girders */}
      {[-0.78, 0.78].map((gx, i) => (
        <mesh key={'gir' + i} position={[ZONE.C + gx, -0.18, 0]} material={trussMat} castShadow receiveShadow>
          <boxGeometry args={[0.16, 0.56, 23.5]} />
        </mesh>
      ))}
      <mesh position={[ZONE.C, -0.04, 0]} material={sleeperMat} receiveShadow>
        <boxGeometry args={[1.7, 0.1, 23.5]} />
      </mesh>
      {/* Bridge side handrail */}
      {[-0.92, 0.92].map((rx, side) => (
        <group key={'hr' + side}>
          <mesh position={[ZONE.C + rx, 0.78, 0]} material={trussMat} castShadow>
            <boxGeometry args={[0.05, 0.05, 23.0]} />
          </mesh>
          {[-10, -5, 0, 5, 10].map((pz) => (
            <mesh key={pz} position={[ZONE.C + rx, 0.38, pz]} material={trussMat} castShadow>
              <boxGeometry args={[0.06, 0.8, 0.06]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* 1908 0-4-2T STEAM TANK LOCOMOTIVE at z = sz */}
      <group position={[ZONE.C, 0.14, sz]}>
        {/* Red buffer beams front & back + cowcatcher */}
        <mesh position={[0, 0.42, -2.25]} material={locoRed} castShadow>
          <boxGeometry args={[1.18, 0.24, 0.14]} />
        </mesh>
        <mesh position={[0, 0.42, 2.05]} material={locoRed} castShadow>
          <boxGeometry args={[1.18, 0.24, 0.14]} />
        </mesh>
        <mesh position={[0, 0.22, -2.42]} rotation={[0.55, 0, 0]} material={locoBlack} castShadow>
          <boxGeometry args={[0.92, 0.06, 0.44]} />
        </mesh>

        {/* Main steel chassis frame */}
        <mesh position={[0, 0.44, -0.1]} material={locoBlack} castShadow>
          <boxGeometry args={[0.94, 0.22, 4.25]} />
        </mesh>

        {/* Riveted Brunswick-Green Cylindrical Boiler & Smokebox */}
        <mesh position={[0, 1.08, -0.58]} rotation={[Math.PI / 2, 0, 0]} material={locoGreen} castShadow receiveShadow>
          <cylinderGeometry args={[0.46, 0.46, 2.25, 20]} />
        </mesh>
        {/* Black smokebox front */}
        <mesh position={[0, 1.08, -1.78]} rotation={[Math.PI / 2, 0, 0]} material={locoBlack} castShadow>
          <cylinderGeometry args={[0.47, 0.47, 0.62, 20]} />
        </mesh>
        {/* Polished brass boiler bands */}
        {[-0.2, -0.8, -1.4].map((bz, idx) => (
          <mesh key={'bb' + idx} position={[0, 1.08, bz]} rotation={[Math.PI / 2, 0, 0]} material={brassMat}>
            <cylinderGeometry args={[0.472, 0.472, 0.05, 20]} />
          </mesh>
        ))}

        {/* Side Saddle Water Tanks */}
        {[-0.48, 0.48].map((tx, idx) => (
          <mesh key={'tk' + idx} position={[tx, 0.94, -0.25]} material={locoGreen} castShadow receiveShadow>
            <boxGeometry args={[0.24, 0.56, 1.75]} />
          </mesh>
        ))}

        {/* Polished Brass Steam Dome & Tall Copper-Capped Chimney */}
        <mesh position={[0, 1.58, -0.58]} material={brassMat} castShadow>
          <cylinderGeometry args={[0.16, 0.20, 0.36, 16]} />
        </mesh>
        <mesh position={[0, 1.76, -0.58]} material={brassMat} castShadow>
          <sphereGeometry args={[0.16, 14, 12]} />
        </mesh>
        <mesh position={[0, 1.82, -1.45]} material={locoBlack} castShadow>
          <cylinderGeometry args={[0.12, 0.15, 0.85, 14]} />
        </mesh>
        <mesh position={[0, 2.26, -1.45]} material={brassMat} castShadow>
          <cylinderGeometry args={[0.16, 0.12, 0.12, 14]} />
        </mesh>

        {/* Warm Brass Headlamp */}
        <mesh position={[0, 1.48, -2.02]} rotation={[Math.PI / 2, 0, 0]} material={brassMat} castShadow>
          <cylinderGeometry args={[0.11, 0.13, 0.18, 12]} />
        </mesh>
        <mesh position={[0, 1.48, -2.12]}>
          <sphereGeometry args={[0.09, 10, 10]} />
          <meshStandardMaterial color="#FFF3C8" emissive="#FFBA52" emissiveIntensity={12} />
        </mesh>

        {/* Open Cab (leaving doorway clear for engineer card eng_7!) */}
        <mesh position={[0, 0.84, 1.28]} material={locoGreen} castShadow>
          <boxGeometry args={[1.14, 0.65, 1.38]} />
        </mesh>
        <mesh position={[0, 1.76, 1.28]} material={locoBlack} castShadow>
          <boxGeometry args={[1.22, 0.08, 1.55]} />
        </mesh>
        {[[-0.52, 0.62], [0.52, 0.62], [-0.52, 1.9], [0.52, 1.9]].map(([cx, cz], idx) => (
          <mesh key={'cp' + idx} position={[cx, 1.42, cz]} material={locoGreen} castShadow>
            <boxGeometry args={[0.07, 0.68, 0.07]} />
          </mesh>
        ))}

        {/* Spoked Driving Wheels (4) + Trailing Wheels (2) + Linked Coupling Rods */}
        {[-0.85, 0.25].map((wz, idx) => (
          <React.Fragment key={'dw' + idx}>
            <group position={[-0.36, wheelR, wz]}>
              <SpokedWheel radius={wheelR} width={0.09} spokes={10} rotX={theta} mat={locoRed} hubMat={brassMat} />
            </group>
            <group position={[0.36, wheelR, wz]}>
              <SpokedWheel radius={wheelR} width={0.09} spokes={10} rotX={theta} mat={locoRed} hubMat={brassMat} />
            </group>
          </React.Fragment>
        ))}
        {/* Trailing smaller wheels */}
        {[-0.36, 0.36].map((wx, idx) => (
          <group key={'tw' + idx} position={[wx, 0.26, 1.45]}>
            <SpokedWheel radius={0.26} width={0.08} spokes={8} rotX={theta * 1.5} mat={locoRed} />
          </group>
        ))}
        {/* Linked steel coupling rods driven directly by crank angle */}
        {[-0.44, 0.44].map((rx, side) => (
          <mesh
            key={'cr' + side}
            position={[rx, wheelR + rodY, -0.3 + rodZ]}
            material={railMat}
            castShadow
          >
            <boxGeometry args={[0.035, 0.06, 1.25]} />
          </mesh>
        ))}
        {/* Cylinders ahead of wheels */}
        {[-0.46, 0.46].map((cx, side) => (
          <mesh key={'cyl' + side} position={[cx, 0.36, -1.72]} rotation={[Math.PI / 2, 0, 0]} material={locoBlack} castShadow>
            <cylinderGeometry args={[0.16, 0.16, 0.55, 12]} />
          </mesh>
        ))}

        {/* Two Coupled Wooden Tea Boxcars behind locomotive */}
        {[4.1, 7.6].map((cz, ci) => (
          <group key={'car' + ci} position={[0, 0, cz]}>
            <mesh position={[0, 0.36, 0]} material={locoBlack} castShadow>
              <boxGeometry args={[1.05, 0.16, 3.1]} />
            </mesh>
            <mesh position={[0, 1.04, 0]} material={plankMat} castShadow receiveShadow>
              <boxGeometry args={[1.18, 1.18, 2.95]} />
            </mesh>
            <mesh position={[0, 1.66, 0]} material={locoBlack} castShadow>
              <boxGeometry args={[1.26, 0.1, 3.05]} />
            </mesh>
            {/* Tea chests visible beside open car */}
            <TeaChest pos={[0, 0.46, -1.75]} size={0.36} mat={chestMat} />
            {[-0.95, 0.95].map((wz) =>
              [-0.35, 0.35].map((wx, wi) => (
                <group key={wz + '_' + wi} position={[wx, 0.24, wz]}>
                  <SpokedWheel radius={0.24} width={0.07} spokes={8} rotX={theta * 1.6} mat={locoBlack} />
                </group>
              ))
            )}
          </group>
        ))}
      </group>

      {/* Steam & Coal Smoke Plumes */}
      {puffs.map((p, i) => (
        <mesh key={'sm' + i} position={[p.x, p.y, p.z]} castShadow>
          <dodecahedronGeometry args={[p.r, 1]} />
          <meshStandardMaterial color={p.col} roughness={0.95} transparent opacity={p.op} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

// ---------- ZONE D (Top Station Cliff & Kottagudi Aerial Ropeway) ----------
export const TopStationRopeway: React.FC<{ t: number }> = ({ t }) => {
  const mats = useMemo(() => KVR_MATS(), []);
  const stoneMat = useMemo(() => mats.stone(), [mats]);
  const timberMat = useMemo(() => mats.sleeper(), [mats]);
  const steelMat = useMemo(() => mats.trussSteel(), [mats]);
  const chestMat = useMemo(() => mats.teaChest(), [mats]);

  // Cable endpoints from upper terminal at z = 0 down into Kottagudi valley (z = -240, y = -76)
  const startY = 2.6, startZ = 0.0;
  const endY = -76.0, endZ = -240.0;
  const len = Math.hypot(endY - startY, endZ - startZ);
  const pitch = Math.atan2(endY - startY, endZ - startZ);

  const buckets = useMemo(() => Array.from({ length: 7 }, (_, i) => i), []);

  return (
    <group>
      {/* Stone & Timber Upper Ropeway Terminal Platform */}
      <mesh position={[ZONE.D, -0.3, 2.2]} material={stoneMat} receiveShadow castShadow>
        <boxGeometry args={[6.4, 0.8, 5.2]} />
      </mesh>
      {/* Timber A-frame Gantry */}
      {[-1.5, 1.5].map((gx, i) => (
        <group key={'gf' + i} position={[ZONE.D + gx, 0.1, 0.4]}>
          <mesh position={[0, 1.5, 0.35]} rotation={[0.16, 0, 0]} material={timberMat} castShadow>
            <boxGeometry args={[0.28, 3.1, 0.28]} />
          </mesh>
          <mesh position={[0, 1.5, -0.35]} rotation={[-0.16, 0, 0]} material={timberMat} castShadow>
            <boxGeometry args={[0.28, 3.1, 0.28]} />
          </mesh>
        </group>
      ))}
      <mesh position={[ZONE.D, 3.0, 0.4]} material={timberMat} castShadow>
        <boxGeometry args={[3.8, 0.3, 0.45]} />
      </mesh>

      {/* Spinning Horizontal Bull-Wheel Sheave */}
      <group position={[ZONE.D, 2.65, 0.4]} rotation={[0, t * 0.9, 0]}>
        <mesh material={steelMat} castShadow>
          <cylinderGeometry args={[1.15, 1.15, 0.14, 24]} />
        </mesh>
      </group>

      {/* Stacked Tea Chests waiting at Top Station */}
      <TeaChest pos={[ZONE.D + 1.8, 0.1, 3.2]} rotY={0.12} size={0.58} mat={chestMat} />
      <TeaChest pos={[ZONE.D + 2.45, 0.1, 3.1]} rotY={-0.08} size={0.56} mat={chestMat} />
      <TeaChest pos={[ZONE.D + 2.1, 0.68, 3.15]} rotY={0.22} size={0.52} mat={chestMat} />

      {/* Twin Steel Haulage Cables descending 5 km down toward Kottagudi */}
      {[-0.95, 0.95].map((cx, i) => (
        <mesh
          key={'cb' + i}
          position={[ZONE.D + cx, (startY + endY) / 2, (startZ + endZ) / 2]}
          rotation={[pitch + Math.PI / 2, 0, 0]}
          material={steelMat}
        >
          <cylinderGeometry args={[0.032, 0.032, len, 8]} />
        </mesh>
      ))}

      {/* Suspended Tea-Chest Ropeway Cradles gliding smoothly down the mountain */}
      {buckets.map((b) => {
        const u = ((t * 0.028 + b / 7) % 1);
        const side = b % 2 === 0 ? -0.95 : 0.95;
        const bx = ZONE.D + side;
        const by = startY + (endY - startY) * u;
        const bz = startZ + (endZ - startZ) * u;
        const sway = Math.sin(t * 1.4 + b * 1.7) * 0.04;
        return (
          <group key={'bk' + b} position={[bx, by, bz]} rotation={[0, 0, sway]}>
            {/* Hanger J-bar */}
            <mesh position={[0, -0.55, 0]} material={steelMat} castShadow>
              <cylinderGeometry args={[0.03, 0.03, 1.1, 6]} />
            </mesh>
            {/* Cradle platform */}
            <mesh position={[0, -1.12, 0]} material={timberMat} castShadow>
              <boxGeometry args={[0.82, 0.08, 0.82]} />
            </mesh>
            <TeaChest pos={[0, -1.08, 0]} size={0.58} mat={chestMat} />
          </group>
        );
      })}
    </group>
  );
};
