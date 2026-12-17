import fs from 'node:fs';
import { camAt, FPS, DURATION, shotStart, V3 } from '../src/cues';

const n = (x: V3) => Math.hypot(x[0], x[1], x[2]);
const sp: { t: number; v: number; ang: number; s: number }[] = [];
for (let f = 0; f < Math.round(DURATION * FPS); f++) {
  const t = f / FPS;
  const a = camAt(t);
  const b = camAt(t + 1 / FPS);
  if (shotStart(t) !== shotStart(t + 1 / FPS)) {
    sp.push({ t, v: 0, ang: 0, s: 0 });
    continue;
  }
  const v = n([b.p[0] - a.p[0], b.p[1] - a.p[1], b.p[2] - a.p[2]]) * FPS;
  const da: V3 = [a.l[0] - a.p[0], a.l[1] - a.p[1], a.l[2] - a.p[2]];
  const db: V3 = [b.l[0] - b.p[0], b.l[1] - b.p[1], b.l[2] - b.p[2]];
  const ang =
    Math.acos(Math.min(1, Math.max(-1, (da[0] * db[0] + da[1] * db[1] + da[2] * db[2]) / (n(da) * n(db))))) * FPS;
  const s = Math.max(Math.min(1, Math.max(0, (v - 1.0) / 8)), Math.min(1, Math.max(0, (ang - 0.6) / 3)));
  sp.push({ t, v, ang, s });
}

const moves: { t: number; start: number; end: number; s: number; v: number; ang: number }[] = [];
for (let i = 1; i < sp.length - 1; i++) {
  const x = sp[i];
  if (x.s > 0.12 && x.s >= sp[i - 1].s && x.s >= sp[i + 1].s) {
    let a = i, b = i;
    while (a > 0 && sp[a - 1].s > x.s / 3) a--;
    while (b < sp.length - 1 && sp[b + 1].s > x.s / 3) b++;
    const last = moves[moves.length - 1];
    if (last && sp[a].t <= last.end) {
      if (x.s > last.s) Object.assign(last, { t: x.t, s: x.s, v: x.v, ang: x.ang });
      last.end = sp[b].t;
      continue;
    }
    moves.push({ t: x.t, start: sp[a].t, end: sp[b].t, s: x.s, v: x.v, ang: x.ang });
  }
}

for (const m of moves) {
  console.log(`${m.t.toFixed(2)}  [${m.start.toFixed(2)}-${m.end.toFixed(2)}]  score ${m.s.toFixed(2)}  v ${m.v.toFixed(1)} m/s`);
}
fs.writeFileSync(
  'voice/cam_moves.json',
  JSON.stringify(
    moves.map((m) => ({ t: +m.t.toFixed(3), start: +m.start.toFixed(3), end: +m.end.toFixed(3), s: +m.s.toFixed(2), v: +m.v.toFixed(2) })),
    null,
    0
  )
);
