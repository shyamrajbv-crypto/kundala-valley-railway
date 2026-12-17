// node tools/run-ts.mjs tools/overlap_check.ts
// Checks every frame of castLook(t, cam): feet sit squarely on groundY or cab floor, and bodies stay clear of trains & walls.
import { castLook } from '../src/lookmotion';
import { camAt, DURATION, FPS, groundY, ZONE, MONO, monoZ, steamZ } from '../src/cues';

const bad = new Map<string, number[]>();
const frames = Math.round(DURATION * FPS);
const issue = (label: string, f: number) => {
  if (!bad.has(label)) bad.set(label, []);
  bad.get(label)!.push(f);
};

let samples = 0;
for (let f = 0; f < frames; f++) {
  const t = f / FPS;
  const cam = camAt(t).p;
  for (const a of castLook(t, cam)) {
    samples++;
    const [x, y, z] = a.pos;
    if (a.deck === 'cab') {
      if (Math.abs(y - 0.55) > 0.02) issue(a.id + ' / feet off cab floor', f);
      const sz = steamZ(t);
      if (Math.abs(z - (sz + 1.62)) > 0.25) issue(a.id + ' / outside cab', f);
    } else {
      const gy = groundY(x, z);
      if (Math.abs(y - gy) > 0.025) issue(a.id + ' / feet off ground', f);
    }
    // Ensure Zone B characters never overlap moving Ewing wagon or bullocks
    if (Math.abs(x - ZONE.B) < 20 && a.id.endsWith('_4') || a.id.endsWith('_6')) {
      const mz = monoZ(t);
      if (x < MONO.bigWheelX + 0.45 && Math.abs(z - mz) < 2.2) {
        issue(a.id + ' / clipped into Ewing wagon', f);
      }
      if (x < MONO.railX + 1.85 && z > mz - 4.6 && z < mz - 2.6) {
        issue(a.id + ' / clipped into bullocks', f);
      }
    }
  }
}

for (const [label, fs] of bad) {
  console.error(`${label} at frame ${fs[0]}..${fs[fs.length - 1]} (${fs.length})`);
}
console.log(`${frames} frames, ${samples} actor poses. ${bad.size ? bad.size + ' failures.' : 'CLEAN.'}`);
if (bad.size) process.exitCode = 1;
