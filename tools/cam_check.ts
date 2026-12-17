// node tools/cam_check.ts (via tools/run-ts.mjs)
// Checks every frame's camera + 6 cm probe sphere against terrain groundY(x,z), bridges, trains, and buildings.
import { camAt, FPS, DURATION, CUTS, groundY, ZONE, monoZ, steamZ, MONO, V3 } from '../src/cues';

const inside = ([x, y, z]: V3, t: number): string | null => {
  // Check terrain clearance (except over bridges where deck is y=0 above river gorge)
  const onBridgeC = Math.abs(x - ZONE.C) < 1.2 && Math.abs(z) < 12;
  const onBridgeE = Math.abs(x - ZONE.E) < 1.2 && Math.abs(z) < 10.5;
  const onBridgeF = Math.abs(x - ZONE.F) < 2.2 && z > -33 && z < -13;
  if (!onBridgeC && !onBridgeE && !onBridgeF) {
    if (y < groundY(x, z) + 0.14) return 'ground';
  }
  // Ewing wagon in S4-S6
  if (t >= CUTS[3] && t < CUTS[6]) {
    const mz = monoZ(t);
    if (x > MONO.railX - 0.5 && x < MONO.bigWheelX + 0.2 && Math.abs(z - mz) < 2.1 && y < 1.9 && y > 0.0) {
      return 'ewing_wagon';
    }
  }
  // Steam locomotive in S7
  if (t >= CUTS[6] && t < CUTS[7]) {
    const sz = steamZ(t);
    if (Math.abs(x - ZONE.C) < 0.72 && z > sz - 2.3 && z < sz + 9.2 && y < 2.0 && y > 0.1) {
      return 'steam_train';
    }
  }
  // Old Munnar Station / Tata Tea building in S11
  if (t >= CUTS[10] && Math.abs(x - ZONE.F) < 6.5 && z > -1.5 && z < 5.5 && y < 4.8) {
    return 'tata_tea_building';
  }
  return null;
};

const R = 0.06;
const n = Math.round(DURATION * FPS);
const bad: { f: number; what: string; shot: number }[] = [];

for (let f = 0; f < n; f++) {
  const t = (f + 0.5) / FPS;
  const { p } = camAt(t);
  for (const [dx, dy, dz] of [
    [0, 0, 0], [R, 0, 0], [-R, 0, 0], [0, R, 0], [0, -R, 0], [0, 0, R], [0, 0, -R],
  ]) {
    const w = inside([p[0] + dx, p[1] + dy, p[2] + dz], t);
    if (w) {
      let shot = 1;
      for (let i = 0; i < CUTS.length; i++) if (t >= CUTS[i]) shot = i + 1;
      bad.push({ f, what: w, shot });
      break;
    }
  }
}

for (const b of bad.slice(0, 20)) console.log(`S${b.shot} frame ${b.f}: ${b.what}`);
console.log(`${n} frames, ${bad.length} with camera inside set.${bad.length ? '' : ' CLEAN.'}`);
if (bad.length) process.exitCode = 1;
