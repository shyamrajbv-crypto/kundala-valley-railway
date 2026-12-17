import { castAt } from '../src/cast';
import { DURATION, FPS, camAt } from '../src/cues';

const argStart = process.argv[1]?.endsWith('run-ts.mjs') ? 3 : 2;
const lead = process.argv.slice(argStart);
const N = Math.round(DURATION * FPS);
const tracks = new Map<string, { f: number; face: string; mouth: string; rot: number; lie?: boolean }[]>();

for (let f = 0; f < N; f++) {
  const t = f / FPS;
  for (const a of castAt(t, camAt(t).p)) {
    if (lead.length && !lead.some((p) => a.id.startsWith(p))) continue;
    if (!tracks.has(a.id)) tracks.set(a.id, []);
    tracks.get(a.id)!.push({
      f,
      face: a.spec.eyes + '/' + a.spec.mouth,
      mouth: a.spec.mouth,
      rot: (a.spec.headRot ?? 0) * 57.2958,
      lie: a.lie,
    });
  }
}

const q = (a: number[], p: number) => {
  const s = [...a].sort((x, y) => x - y);
  return s[Math.floor((s.length - 1) * p)] ?? 0;
};

const holds: number[] = [];
const tilts: number[] = [];
let bad = 0;

for (const [id, tr] of tracks) {
  const runs: { face: string; f: number; n: number }[] = [];
  for (const x of tr) {
    const r = runs.at(-1);
    if (r && r.face === x.face) r.n++;
    else runs.push({ face: x.face, f: x.f, n: 1 });
    tilts.push(Math.abs(x.rot));
  }
  let flap = 0;
  for (let i = 0; i < tr.length; i++) {
    let n = 0;
    for (let k = i + 1; k < Math.min(tr.length, i + 30); k++) {
      if (tr[k].mouth !== tr[k - 1].mouth) n++;
    }
    flap = Math.max(flap, n);
  }
  if (flap > 6) {
    console.log(`FLAP  ${id}: ${flap} mouth changes in a second (from f${tr[0].f})`);
  } else {
    runs.forEach((r, i) => {
      if (r.n === 1 && i > 0 && i < runs.length - 1) {
        bad++;
        console.log(`LEAK  ${id} f${r.f}: ${runs[i - 1].face} -> ${r.face} (1 frame) -> ${runs[i + 1].face}`);
      }
    });
  }
  const rots = tr.map((x) => x.rot);
  if (tr.length > 45 && !tr[0].lie && lead.length && Math.max(...rots) - Math.min(...rots) < 3) {
    bad++;
    console.log(`STILL ${id}: the head moves under 3 degrees over ${tr.length} frames`);
  }
  if (flap <= 6) holds.push(...runs.map((r) => r.n));
}

console.log(`holds (frames): shortest tenth ${q(holds, 0.1)}, middle ${q(holds, 0.5)}, longest tenth ${q(holds, 0.9)}`);
console.log(`head tilt (deg): middle ${q(tilts, 0.5).toFixed(0)}, top tenth ${q(tilts, 0.9).toFixed(0)}, biggest ${Math.max(0, ...tilts).toFixed(0)}`);
console.log(bad ? `${bad} to fix` : 'no leaks or frozen heads');
if (bad) process.exitCode = 1;
