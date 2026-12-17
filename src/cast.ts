// Acting & staging for "The Lost Train of Munnar" (Kundala Valley Railway).
// ACTING.md + LOOK_MOTION.md:
// - Shot number in every character id so castLook never blends poses across cuts.
// - Dead still between accents; slow wind-up -> 3-7f fast move -> hold (act()).
// - Feet firmly on groundY(x, z) or locomotive cab floor; walks scissor legs ~17 deg without vertical hop.
import type { CharSpec } from './draw';
import {
  PLUCKER_A, PLUCKER_B, PLANTER, WORKER_A, WORKER_B, DRIVER, LAUGHER_A, LAUGHER_B, ENGINEER, ROPE_A, ROPE_B,
} from './chars';
import { T, V3, ZONE, shotNo, clamp, lerp, groundY, monoZ, steamZ } from './cues';

export type Actor = {
  id: string;
  spec: CharSpec;
  pos: V3;
  facing: 1 | -1;
  roll?: number;
  s?: number;
  noShadow?: boolean;
  lie?: boolean;
  ground?: boolean;
  pivot?: number;
  deck?: 'cab';
};

type F = Partial<CharSpec>;
const MOOD: Record<string, F> = {
  intent: { eyes: 'half', mouth: 'line', brow: 0.35, headRot: 0.08, headDY: 2, look: 0.45 },
  puzzled: { eyes: 'dot', mouth: 'squiggle', brow: -0.45, headRot: 0.16, headDY: 4, look: -0.3 },
  proud: { eyes: 'half', mouth: 'grin', brow: -0.25, headRot: -0.14, headDY: -3, look: 0.25 },
  smug: { eyes: 'half', mouth: 'smirk', brow: 0.25, headRot: -0.16, headDY: -2, look: 0.4 },
  amused: { eyes: 'arc', mouth: 'grin', brow: -0.25, headRot: -0.18, headDY: -4, look: -0.4 },
  belly: { eyes: 'shut', mouth: 'laughHold', brow: -0.3, headRot: -0.24, headDY: -6, look: -0.3 },
  alert: { eyes: 'dot', mouth: 'line', brow: -0.2, headRot: 0.1, headDY: -2, look: 0.6 },
};
const face = (m: string, extra: F = {}): F => ({ ...MOOD[m], ...extra });
const life = (t: number, ph: number, k = 1): F => ({ __life: true, headDY: k * 1.0 * Math.sin(t * 2.1 + ph) } as F);

const mix = (base: CharSpec, ...fs: F[]): CharSpec => {
  const out = { ...base } as Record<string, unknown>;
  const adds: F[] = [];
  for (const f of fs) {
    if ((f as Record<string, unknown>).__life) { adds.push(f); continue; }
    for (const [k, v] of Object.entries(f)) out[k] = v;
  }
  for (const f of adds) {
    for (const [k, v] of Object.entries(f)) {
      if (k !== '__life') out[k] = ((out[k] as number | undefined) ?? 0) + (v as number);
    }
  }
  return out as CharSpec;
};

const beats = (t: number, list: [number, string, F?][]): F => {
  let cur: F = {};
  for (const [a, m, x] of list) if (t >= a) cur = face(m, x ?? {});
  return cur;
};

const ease = (x: number) => {
  const u = clamp(x);
  return u * u * (3 - 2 * u);
};

// Slow wind-up (-0.18) -> fast 3-7f move (1.0) -> hold
const act = (t: number, at: number, wind = 0.28, hit = 0.15) =>
  t < at - wind ? 0 : t < at ? -0.18 * ease((t - (at - wind)) / wind) : -0.18 + 1.18 * (1 - (1 - clamp((t - at) / hit)) ** 3);

// Steady walk leg cycle (17 deg scissor, 1.25 m/s stride)
const WALK = (dist: number): F => {
  const ph = (dist / 0.85) * Math.PI * 2;
  const s = Math.sin(ph);
  return { legL: 0.30 * s, legR: -0.30 * s, armL: -0.18 * s, armR: 0.18 * s, bodyY: Math.abs(Math.cos(ph)) * 2.5 };
};

export function castAt(t: number, _cam: V3): Actor[] {
  const n = shotNo(t);
  const out: Actor[] = [];
  const id = (s: string) => `${s}_${n}`;

  switch (n) {
    case 1: {
      // Tea pluckers standing squarely on terraced hillside slopes away from the buried rail
      const pxA = -6.2, pzA = 4.2;
      const pxB = 5.4, pzB = -3.8;
      const reachA = act(t, T.munnar + 0.5, 0.3, 0.18);
      out.push({
        id: id('pluckA'),
        pos: [pxA, groundY(pxA, pzA), pzA],
        facing: 1,
        ground: true,
        s: 0.94,
        spec: mix(PLUCKER_A,
          beats(t, [[0, 'intent', { look: 0.3 }], [T.train, 'alert', { look: 0.65, headRot: -0.15 }]]),
          { armR: lerp(0.5, 1.15, reachA), bendR: 28, armL: 0.35, bendL: 24, lean: 0.14 },
          life(t, 0.4)),
      });
      out.push({
        id: id('pluckB'),
        pos: [pxB, groundY(pxB, pzB), pzB],
        facing: -1,
        ground: true,
        s: 0.92,
        spec: mix(PLUCKER_B,
          beats(t, [[0, 'intent', { look: -0.4 }], [T.train + 0.2, 'puzzled', { look: -0.6, headRot: 0.14 }]]),
          { armL: 0.65, bendL: 30, armR: 0.4, bendR: 22, lean: -0.12 },
          life(t, 1.7)),
      });
      break;
    }

    case 3: {
      // 1902 Construction: British planter on road shoulder inspecting, two Kerala workers laying the single iron rail
      const pX = ZONE.B + 1.55, pZ = -2.6;
      const w1X = ZONE.B - 0.35, w1Z = -4.2;
      const w2X = ZONE.B + 0.65, w2Z = -5.8;
      const strike = act(t, T.teaChests + 0.2, 0.35, 0.12);
      const point = act(t, T.british, 0.28, 0.16);
      out.push({
        id: id('planter'),
        pos: [pX, groundY(pX, pZ), pZ],
        facing: -1,
        ground: true,
        s: 1.0,
        spec: mix(PLANTER,
          beats(t, [
            [0, 'smug', { look: -0.5 }],
            [T.teaChests, 'proud', { look: -0.65, headRot: -0.16 }],
            [T.kvrName, 'intent', { look: -0.35, headRot: 0.12 }],
          ]),
          { armL: lerp(0.35, 1.45, point), bendL: lerp(22, 10, point), armR: 0.65, bendR: 35, propR: 'scroll' },
          life(t, 0.5)),
      });
      out.push({
        id: id('workerA'),
        pos: [w1X, groundY(w1X, w1Z), w1Z],
        facing: -1,
        ground: true,
        s: 0.94,
        spec: mix(WORKER_A,
          beats(t, [[0, 'intent', { look: -0.4 }], [T.teaChests + 0.2, 'intent', { look: -0.5, headRot: 0.2 }]]),
          { armR: lerp(2.2, 0.55, strike), bendR: lerp(25, 12, strike), armL: 0.7, bendL: 28, lean: lerp(0.18, 0.42, strike), propR: 'hammer' },
          life(t, 1.1)),
      });
      out.push({
        id: id('workerB'),
        pos: [w2X, groundY(w2X, w2Z), w2Z],
        facing: -1,
        ground: true,
        s: 0.92,
        spec: mix(WORKER_B,
          beats(t, [[0, 'intent', { look: 0.3 }], [T.british + 0.3, 'alert', { look: 0.55, headRot: -0.14 }]]),
          { armL: 0.85, armR: 0.85, bendL: 35, bendR: 35, lean: 0.28, propR: 'none' },
          life(t, 2.2)),
      });
      break;
    }

    case 4: {
      // Bullock-drawn monorail: driver walks steadily on the outer dirt road beside the yoked bullocks
      const mz = monoZ(t);
      const dx = ZONE.B + 1.95;
      const dz = mz - 3.35; // alongside front pair of bullocks
      const dist = Math.max(0, 10.0 - mz);
      const turnHead = act(t, T.monorail, 0.25, 0.15);
      out.push({
        id: id('driver'),
        pos: [dx, groundY(dx, dz), dz],
        facing: -1,
        ground: true,
        s: 0.95,
        spec: mix(DRIVER,
          beats(t, [[0, 'intent', { look: -0.45 }], [T.bullocks, 'proud', { look: 0.25, headRot: 0.16 }], [T.monorail, 'intent', { look: -0.5, headRot: -0.12 }]]),
          WALK(dist),
          { armR: lerp(0.75, 1.15, turnHead), bendR: 25, propR: 'stick' },
          life(t, 0.8)),
      });
      break;
    }

    case 6: {
      // Two villagers standing safely on the grassy roadside bank (x = ZONE.B + 3.45 & 3.95), pointing and laughing at the passing monorail!
      const lx1 = ZONE.B + 3.45, lz1 = -18.6;
      const lx2 = ZONE.B + 3.95, lz2 = -19.8;
      const pt1 = act(t, T.laughed + 0.15, 0.2, 0.14);
      const pt2 = act(t, T.laughed + 0.28, 0.2, 0.14);
      out.push({
        id: id('laughA'),
        pos: [lx1, groundY(lx1, lz1), lz1],
        facing: -1,
        ground: true,
        s: 0.96,
        spec: mix(LAUGHER_A,
          beats(t, [[0, 'amused', { look: -0.6 }], [T.laughBurst - 0.15, 'belly', { look: -0.5, blush: true }]]),
          { armL: lerp(0.4, 1.65, pt1), bendL: lerp(25, 8, pt1), armR: 0.35, lean: lerp(0.05, 0.16, pt1) },
          life(t, 0.4)),
      });
      out.push({
        id: id('laughB'),
        pos: [lx2, groundY(lx2, lz2), lz2],
        facing: -1,
        ground: true,
        s: 0.94,
        spec: mix(LAUGHER_B,
          beats(t, [[0, 'amused', { look: -0.55 }], [T.laughBurst, 'belly', { look: -0.4, blush: true }]]),
          { armL: lerp(0.3, 1.5, pt2), bendL: lerp(25, 10, pt2), armR: 0.55, lean: lerp(-0.04, 0.14, pt2) },
          life(t, 1.9)),
      });
      break;
    }

    case 7: {
      // 1908 Steam locomotive engineer inside cab standing on cab floor (y = 0.62) looking forward
      const sz = steamZ(t);
      const pullWhistle = act(t, T.whistle, 0.22, 0.12);
      out.push({
        id: id('eng'),
        pos: [ZONE.C + 0.26, 0.55, sz + 1.62],
        facing: 1,
        deck: 'cab',
        s: 0.86,
        spec: mix(ENGINEER,
          beats(t, [[0, 'intent', { look: -0.5 }], [T.whistle, 'proud', { look: -0.3, headRot: -0.16 }]]),
          { armR: lerp(0.5, 2.3, pullWhistle), bendR: 25, armL: 0.6 },
          life(t, 0.6)),
      });
      break;
    }

    case 8: {
      // Top Station ropeway terminal workers loading tea chests onto the aerial cable cradle
      const rx1 = ZONE.D + 2.35, rz1 = 1.8;
      const rx2 = ZONE.D - 2.15, rz2 = 2.6;
      const heave = act(t, T.ropeway, 0.28, 0.16);
      out.push({
        id: id('ropeA'),
        pos: [rx1, groundY(rx1, rz1), rz1],
        facing: -1,
        ground: true,
        s: 0.95,
        spec: mix(ROPE_A,
          beats(t, [[0, 'intent', { look: -0.5 }], [T.ropeway, 'proud', { look: -0.4, headRot: 0.16 }]]),
          { armL: lerp(0.6, 1.45, heave), armR: lerp(0.55, 1.35, heave), bendL: 26, bendR: 26, lean: -0.18 },
          life(t, 0.9)),
      });
      out.push({
        id: id('ropeB'),
        pos: [rx2, groundY(rx2, rz2), rz2],
        facing: 1,
        ground: true,
        s: 0.94,
        spec: mix(ROPE_B,
          beats(t, [[0, 'intent', { look: 0.5 }], [T.ropeway + 0.15, 'alert', { look: 0.4, headRot: -0.14 }]]),
          { armL: 0.5, armR: 0.75, bendL: 28, bendR: 24, lean: 0.14 },
          life(t, 2.1)),
      });
      break;
    }
  }

  return out;
}
