// Contract for "The Lost Train of Munnar" (Kundala Valley Railway, 1902-1924).
// Single source of truth for word-anchored timing, terrain heightfields, vehicle kinematics, palettes, and camera keys.
import words from './words.json';

export const FPS = 30;
const W = words as { w: string; s: number; e: number }[];
const ws = (i: number) => W[Math.min(i, W.length - 1)].s;
const we = (i: number) => W[Math.min(i, W.length - 1)].e;

export const DURATION = 76.0; // 2280 frames @ 30 fps (last word ends at 75.34s)

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const smooth = (u: number) => {
  const x = clamp(u);
  return x * x * (3 - 2 * x);
};
export const prog = (t: number, a: number, b: number) => clamp((t - a) / Math.max(0.0001, b - a));
export const sprog = (t: number, a: number, b: number) => smooth(prog(t, a, b));
export type V3 = [number, number, number];
export const lerp3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const cutAt = (t: number) => (Math.floor(t * FPS) + 0.5) / FPS;

// ---------- Word anchors ----------
export const T = {
  munnar: ws(3),        // 1.09s
  train: ws(7),         // 3.73s
  buried: ws(13),       // 6.65s
  y1902: ws(18),        // 10.70s
  teaChests: ws(22),    // 13.72s
  british: ws(26),      // 16.14s
  kvrName: ws(30),      // 18.72s
  notNormal: ws(34),    // 20.82s
  singleRail: ws(39),   // 23.31s
  bullocks: ws(42),     // 24.72s
  monorail: ws(46),     // 27.21s
  balance: ws(49),      // 28.81s
  smallWheel: ws(52),   // 30.19s
  bigWheel: ws(57),     // 32.23s
  ewing: ws(62),        // 34.43s
  laughed: ws(66),      // 36.51s
  laughBurst: ws(71),   // 37.79s
  y1908: ws(72),        // 38.69s
  steamEng: ws(75),     // 40.81s
  mattupetty: ws(84),   // 44.51s
  whistle: ws(88),      // 46.40s
  topToKott: ws(91),    // 47.74s
  ropeway: ws(98),      // 51.16s
  floodTurn: ws(102),   // 53.93s
  flood99: ws(106),     // 55.88s
  landslide: ws(109),   // 59.47s
  washedAway: ws(111),  // 60.87s
  neverRebuilt: ws(114),// 63.12s
  tataOffice: ws(120),  // 66.52s
  alumBridge: ws(129),  // 70.22s
  topRuins: ws(131),    // 71.61s
  end: we(W.length - 1),
};

// ---------- Shot boundaries (11 shots) ----------
export const CUTS = [
  0,
  cutAt(5.45),   // S2: Buried railway track in tea bushes
  cutAt(10.30),  // S3: 1902 Construction & Tea Chests (British planter + workers)
  cutAt(20.45),  // S4: Bullock-drawn Ewing Monorail (tracking -> wide drone)
  cutAt(28.60),  // S5: Hero Mechanism close-up (small rail wheel + big road wheel)
  cutAt(36.30),  // S6: Villagers laughing on the roadside bank
  cutAt(38.50),  // S7: 1908 Steam Narrow-Gauge Train over river bridge -> drone chase
  cutAt(47.55),  // S8: Top Station Cliff & 5km Kottagudi Aerial Ropeway
  cutAt(53.75),  // S9: 1924 Great Flood of '99 (storm, landslide, bridge collapse)
  cutAt(62.85),  // S10: Quiet misty aftermath (lone broken rail)
  cutAt(65.90),  // S11: Modern relics (Tata Tea Office, Aluminium Bridge, Top Station ruins -> drone finale)
];

export const shotNo = (t: number): number => {
  for (let i = CUTS.length - 1; i >= 0; i--) if (t >= CUTS[i]) return i + 1;
  return 1;
};

export const shotStart = (t: number): number => {
  const all = [...CUTS, cutAt(69.40), cutAt(71.50)];
  for (let i = all.length - 1; i >= 0; i--) if (t >= all[i]) return all[i];
  return 0;
};
export const todOf = (n: number): 'day' | 'dusk' | 'storm' =>
  n <= 2 || n === 7 || n === 10 || n === 11 ? 'dusk' : n === 9 ? 'storm' : 'day';

// ---------- Zone X centres (240 m apart so sets never bleed) ----------
export const ZONE = {
  A: 0,      // S1-S2: Present-day overgrown Munnar tea valley & ghost rail
  B: 240,    // S3-S6: 1902 cart road, single iron rail, station shed, bullock monorail
  C: 500,    // S7: 1908 narrow-gauge steam bridge & valley
  D: 760,    // S8: Top Station cliff edge & Kottagudi ropeway
  E: 1000,   // S9-S10: 1924 flood river gorge & landslide embankment
  F: 1280,   // S11: Present-day Tata Tea office, Aluminium Bridge & Top Station ruins
} as const;

// ---------- Zone B (1902 Monorail Road) exact layout ----------
// Single iron rail sits at x = ZONE.B - 0.85 (239.15), rail top y = 0.14
// Dirt cart road runs x = ZONE.B - 0.3 .. ZONE.B + 2.2 (road surface y = 0.0)
// Big balance wheel rolls at x = ZONE.B + 0.80 (240.80) on the dirt road (spacing = 1.65 m)
export const MONO = {
  railX: ZONE.B - 0.85,
  railTopY: 0.14,
  bigWheelX: ZONE.B + 0.80,
  roadY: 0.0,
  smallR: 0.22,
  bigR: 0.68,
};

// Monorail Z position (moves toward -Z across S4, S5, S6)
export const monoZ = (t: number): number => {
  if (t < CUTS[3]) return 8.0;
  // S4 (20.45..28.60): z +10 -> -3.0; S5 (28.60..36.30): z -3.0 -> -15.3; S6 (36.30..38.50): z -15.3 -> -21.5
  return 10.0 - (t - CUTS[3]) * 1.62;
};

// 1908 Steam train Z position in Zone C (moves toward -Z from +18 to -24 across S7)
export const steamZ = (t: number): number => {
  const u = prog(t, CUTS[6], CUTS[7]);
  return lerp(17.5, -21.0, u);
};

// Bridge deck heights
export const BRIDGE_C_Y = 0.0; // Zone C river bed at y = -5.5
export const BRIDGE_E_Y = 0.0; // Zone E river bed at y = -4.2

// Landslide & flood washout progress in S9
export const slideU = (t: number) => sprog(t, 58.6, 61.2);
export const washU = (t: number) => sprog(t, 60.0, 62.4);

// ---------- Deterministic Terrain Heightfield groundY(x, z) ----------
// Smoothly shapes each zone's hills, road beds, river gorges, and cliffs.
export function groundY(x: number, z: number): number {
  const hillNoise =
    Math.sin(x * 0.045 + z * 0.032) * 1.8 +
    Math.cos(x * 0.09 - z * 0.07) * 0.75 +
    Math.sin(x * 0.018 - z * 0.021) * 4.5;

  // Zone A (x ~ 0): Overgrown railway bench along x = 0, terraced tea hills rising on both sides
  if (Math.abs(x - ZONE.A) < 95) {
    const dx = Math.abs(x - ZONE.A);
    if (dx < 2.2) return 0.04 * Math.sin(z * 0.25); // flat old rail bench
    const bank = clamp((dx - 2.2) / 38);
    // Terraced tea plantation slope + subtle step ridges
    const rawSlope = bank * bank * 18.0 + bank * Math.max(0, hillNoise + 2.5);
    const terrace = Math.floor(rawSlope * 1.1) / 1.1 * 0.35 + rawSlope * 0.65;
    return terrace;
  }

  // Zone B (x ~ 240): Mountain ledge! Flat cart road at x in [238, 242.4], steep drop on left, tea hill rising on right
  if (Math.abs(x - ZONE.B) < 95) {
    const dx = x - ZONE.B;
    if (dx >= -2.2 && dx <= 2.4) return 0.0; // flat cart road + rail shoulder
    if (dx > 2.4 && dx <= 4.4) return lerp(0.0, 0.26, smooth((dx - 2.4) / 2.0)); // grassy roadside bank for onlookers
    if (dx > 4.4) {
      const k = clamp((dx - 4.4) / 42);
      const slope = 0.26 + k * k * 20.0 + k * (2.5 + Math.sin(z * 0.08 + x * 0.06) * 1.6);
      return Math.floor(slope * 1.2) / 1.2 * 0.3 + slope * 0.7;
    }
    // Left side drops sharply into misty valley
    const drop = clamp((-2.2 - dx) / 30);
    return -drop * drop * 16.0 + Math.sin(z * 0.07) * 0.9 * drop;
  }

  // Zone C (x ~ 500): Narrow-gauge railway across river gorge (z in [-11, +11] is the river channel)
  if (Math.abs(x - ZONE.C) < 95) {
    const dx = x - ZONE.C;
    const riverMask = 1 - smooth((Math.abs(z) - 8.5) / 5.5);
    const trackFlat = 1 - smooth((Math.abs(dx) - 2.2) / 4.0);
    const gorgeDepth = -6.2 * riverMask * (1 - 0.15 * Math.abs(Math.sin(x * 0.08)));
    const sideHills = Math.pow(clamp((Math.abs(dx) - 2.4) / 36), 1.7) * 19.0 * (1 - riverMask * 0.65);
    const n = Math.sin(x * 0.06 + z * 0.05) * 1.1 * (1 - trackFlat);
    if (Math.abs(dx) < 2.2 && Math.abs(z) > 12.5) return 0.0; // railway embankment approaches
    return Math.min(0.0 + sideHills + n, gorgeDepth + sideHills * 0.7);
  }

  // Zone D (x ~ 760): Top Station cliff edge at z = 0! z > 0 is plateau, z < 0 plunges 85m down to Kottagudi plains
  if (Math.abs(x - ZONE.D) < 110) {
    const dx = x - ZONE.D;
    if (z >= -1.0) {
      // Plateau & ridge behind Top Station
      const edgeFlat = Math.abs(dx) < 8 && z < 16 ? 0 : clamp((Math.abs(dx) - 6) / 32);
      return edgeFlat * edgeFlat * 9.0 + clamp((z - 14) / 40) * 8.0;
    }
    // Sheer cliff plunge for z < -1
    const cliff = clamp((-1.0 - z) / 55);
    const plain = -84.0 * (1 - Math.exp(-cliff * 2.6));
    const ridge = Math.sin(x * 0.05 + z * 0.04) * 3.5 * cliff;
    return plain + ridge;
  }

  // Zone E (x ~ 1000): 1924 flood river gorge (river along X at z in [-9, +9]; steep landslide mountain on left x < 996)
  if (Math.abs(x - ZONE.E) < 95) {
    const dx = x - ZONE.E;
    const riverMask = 1 - smooth((Math.abs(z) - 7.5) / 5.0);
    const gorge = -4.6 * riverMask;
    // Steep mountain slope on left (-X) where the landslide crashes down
    const leftMountain = dx < -2.6 ? Math.pow(clamp((-2.6 - dx) / 28), 1.4) * 24.0 : 0;
    const rightSlope = dx > 3.5 ? Math.pow(clamp((dx - 3.5) / 36), 1.7) * 14.0 * (1 - riverMask * 0.7) : 0;
    if (Math.abs(dx) < 2.4 && Math.abs(z) > 10.5) return 0.0;
    return gorge + leftMountain + rightSlope;
  }

  // Zone F (x ~ 1280): Present-day heritage landmarks:
  //   F1 (x=1280, z=0..15): Old Munnar Station / Tata Tea Office compound (flat y=0)
  //   F2 (x=1280, z=-32..-14): Aluminium Bridge over Munnar river (river at z=-23)
  //   F3 (x=1320, z=-65): Top Station ruins cliff viewpoint
  if (Math.abs(x - ZONE.F) < 115) {
    const dx = x - ZONE.F;
    // River under Aluminium Bridge around z = -23
    if (z > -34 && z < -12) {
      const rm = 1 - smooth((Math.abs(z + 23) - 6.5) / 4.5);
      return -3.8 * rm + Math.pow(clamp((Math.abs(dx) - 5) / 35), 1.7) * 12.0 * (1 - rm * 0.6);
    }
    // Cliff drop beyond z < -72 at Top Station ruins
    if (z < -72) {
      const c = clamp((-72 - z) / 45);
      return -58.0 * (1 - Math.exp(-c * 2.4)) + Math.sin(x * 0.06) * 2.5 * c;
    }
    const side = Math.pow(clamp((Math.abs(dx) - 8) / 40), 1.6) * 14.0;
    return side;
  }

  return hillNoise;
}

// ---------- Palettes across era & mood ----------
export type Pal = {
  sun: string; sunI: number; sunDir: V3;
  hemiTop: string; hemiBot: string; hemi: number;
  skyTop: string; skyBot: string;
  fog: string; fogNear: number; fogFar: number;
  cloudCover: number; cloudBelly: string;
  amb: string; ambI: number; exp: number;
  rim: number; tod: 'day' | 'dusk' | 'storm';
  rain: number;
};

export function palette(t: number): Pal {
  const n = shotNo(t);
  // S1-S2: Misty golden morning over present-day Munnar tea valley
  if (n <= 2) {
    return {
      sun: '#FFDCA8', sunI: 2.9, sunDir: [0.65, 0.42, -0.63],
      hemiTop: '#8CA6FF', hemiBot: '#5A4A7C', hemi: 0.95,
      skyTop: '#2E67B8', skyBot: '#D9E4EC',
      fog: '#D6E0E8', fogNear: 28, fogFar: 320,
      cloudCover: 0.42, cloudBelly: '#A8B6CE',
      amb: '#C8CEFF', ambI: 0.36, exp: 1.0,
      rim: 0.55, tod: 'dusk', rain: 0,
    };
  }
  // S3-S6: Bright 1902 Kannan Devan daylight (crisp sunlit green tea slopes, cool violet shadows)
  if (n <= 6) {
    return {
      sun: '#FFF0D6', sunI: 3.15, sunDir: [-0.62, 0.68, 0.39],
      hemiTop: '#8C98FF', hemiBot: '#6A588C', hemi: 1.0,
      skyTop: '#3B78CE', skyBot: '#D6E2EE',
      fog: '#D6E2EE', fogNear: 36, fogFar: 380,
      cloudCover: 0.36, cloudBelly: '#B6C0D0',
      amb: '#DCDCFF', ambI: 0.48, exp: 1.0,
      rim: 0.0, tod: 'day', rain: 0,
    };
  }
  // S7: 1908 Steam locomotive — low amber morning sun side-lighting the steam plumes
  if (n === 7) {
    return {
      sun: '#FFD296', sunI: 3.0, sunDir: [-0.72, 0.44, -0.53],
      hemiTop: '#8A98FF', hemiBot: '#5D4C82', hemi: 0.92,
      skyTop: '#356CC0', skyBot: '#E2DCCE',
      fog: '#DFDACE', fogNear: 30, fogFar: 340,
      cloudCover: 0.44, cloudBelly: '#AAB4C6',
      amb: '#C4C2FF', ambI: 0.38, exp: 1.0,
      rim: 0.6, tod: 'dusk', rain: 0,
    };
  }
  // S8: Top Station cliffside overlooking Tamil Nadu plains — vivid sunlit mountain haze
  if (n === 8) {
    return {
      sun: '#FFF0D4', sunI: 3.2, sunDir: [0.58, 0.62, -0.52],
      hemiTop: '#8C9EFF', hemiBot: '#645488', hemi: 1.0,
      skyTop: '#2E6EC8', skyBot: '#DCE6F0',
      fog: '#DCE6F0', fogNear: 40, fogFar: 460,
      cloudCover: 0.38, cloudBelly: '#B4C0D2',
      amb: '#D8DAFF', ambI: 0.46, exp: 1.0,
      rim: 0.15, tod: 'day', rain: 0,
    };
  }
  // S9: 1924 Great Flood of '99 — dark storm clouds, torrential monsoon rain, dramatic slate-violet shadows
  if (n === 9) {
    return {
      sun: '#9AB2D8', sunI: 1.15, sunDir: [0.45, 0.55, 0.70],
      hemiTop: '#4A5CA8', hemiBot: '#2C224A', hemi: 1.15,
      skyTop: '#283248', skyBot: '#626C80',
      fog: '#5B6578', fogNear: 14, fogFar: 165,
      cloudCover: 0.88, cloudBelly: '#485064',
      amb: '#9EA8E0', ambI: 0.28, exp: 0.92,
      rim: 0.25, tod: 'storm', rain: 1.0,
    };
  }
  // S10: Silent post-flood dawn mist
  if (n === 10) {
    return {
      sun: '#C6CEE0', sunI: 1.55, sunDir: [-0.55, 0.40, -0.73],
      hemiTop: '#6A78C8', hemiBot: '#3E3262', hemi: 0.95,
      skyTop: '#4B5C7E', skyBot: '#9BA6B8',
      fog: '#9BA6B8', fogNear: 12, fogFar: 140,
      cloudCover: 0.74, cloudBelly: '#6E788E',
      amb: '#B8C0EE', ambI: 0.32, exp: 0.95,
      rim: 0.3, tod: 'dusk', rain: 0.15,
    };
  }
  // S11: Present-day golden heritage tribute & panoramic drone finale
  return {
    sun: '#FFD59E', sunI: 3.05, sunDir: [0.64, 0.42, -0.64],
    hemiTop: '#8C98FF', hemiBot: '#5E4B80', hemi: 0.98,
    skyTop: '#2F6BC2', skyBot: '#E6DACA',
    fog: '#E2D8C8', fogNear: 32, fogFar: 380,
    cloudCover: 0.34, cloudBelly: '#B6BECA',
    amb: '#C8C4FF', ambI: 0.40, exp: 1.0,
    rim: 0.55, tod: 'dusk', rain: 0,
  };
}

// ---------- Camera keyframes (always moving; drone wides + close mechanisms + character mediums) ----------
type CamKey = { t: number; p: V3; l: V3; f: number; fd: number; ap: number; r?: number; near?: number };

// Monotone Hermite interpolation across keys inside a shot
function hermite(keys: CamKey[], t: number): CamKey {
  if (t <= keys[0].t) return keys[0];
  if (t >= keys[keys.length - 1].t) return keys[keys.length - 1];
  let i = 0;
  while (i < keys.length - 2 && t >= keys[i + 1].t) i++;
  const k0 = keys[i], k1 = keys[i + 1];
  const u = (t - k0.t) / Math.max(0.0001, k1.t - k0.t);
  const s = u * u * (3 - 2 * u);
  return {
    t,
    p: lerp3(k0.p, k1.p, s),
    l: lerp3(k0.l, k1.l, s),
    f: lerp(k0.f, k1.f, s),
    fd: lerp(k0.fd, k1.fd, s),
    ap: lerp(k0.ap, k1.ap, s),
    r: lerp(k0.r ?? 0, k1.r ?? 0, s),
    near: lerp(k0.near ?? 0.04, k1.near ?? 0.04, s),
  };
}

export function camAt(t: number): { p: V3; l: V3; f: number; fd: number; ap: number; r: number; near: number } {
  const n = shotNo(t);

  // S1 (0..5.45): Sweeping drone reveal over lush Munnar tea valley & hidden ghost rail
  if (n === 1) {
    const k = hermite([
      { t: CUTS[0], p: [1.1, 1.4, 15.5], l: [0.0, 0.5, 2.0], f: 66, fd: 8.5, ap: 9 },
      { t: 2.2, p: [5.5, 4.8, 7.5], l: [-0.8, 1.2, -5.0], f: 64, fd: 14.0, ap: 8.5 },
      { t: CUTS[1], p: [14.0, 12.5, -2.0], l: [0.0, 1.6, -15.0], f: 62, fd: 22.0, ap: 8 },
    ], t);
    return { ...k, r: k.r ?? 0, near: 0.04 };
  }

  // S2 (5.45..10.30): Low rail-skimming track along mossy submerged sleepers & milestone sign
  if (n === 2) {
    const k = hermite([
      { t: CUTS[1], p: [1.45, 0.65, 6.2], l: [-0.3, 0.35, -1.5], f: 64, fd: 4.5, ap: 12 },
      { t: 8.2, p: [0.85, 0.52, 2.2], l: [-0.55, 0.45, -2.2], f: 62, fd: 3.4, ap: 13 },
      { t: CUTS[2], p: [-0.65, 0.72, -0.4], l: [-1.05, 0.65, -2.4], f: 60, fd: 2.2, ap: 14 },
    ], t);
    return { ...k, r: k.r ?? 0, near: 0.04 };
  }

  // S3 (10.30..20.45): 1902 Construction (British planter & workers -> wide mountain crane showing 35km line)
  if (n === 3) {
    const k = hermite([
      { t: CUTS[2], p: [ZONE.B + 2.4, 1.35, 1.2], l: [ZONE.B + 0.5, 1.0, -3.6], f: 64, fd: 4.8, ap: 12 },
      { t: 15.6, p: [ZONE.B + 1.8, 1.45, -0.6], l: [ZONE.B + 0.3, 0.95, -4.8], f: 62, fd: 4.2, ap: 12 },
      { t: CUTS[3], p: [ZONE.B + 9.5, 8.8, 4.5], l: [ZONE.B - 0.5, 0.8, -14.0], f: 62, fd: 18.0, ap: 8.5 },
    ], t);
    return { ...k, r: k.r ?? 0, near: 0.04 };
  }

  // S4 (20.45..28.60): 1902 Bullock-Drawn Ewing Monorail (dynamic low tracking -> 3/4 aerial drone!)
  if (n === 4) {
    const mz = monoZ(t);
    const u = prog(t, CUTS[3], CUTS[4]);
    const lift = smooth(prog(t, 24.4, 28.4));
    const p: V3 = [
      lerp(ZONE.B + 3.4, ZONE.B + 8.6, lift),
      lerp(1.15, 5.4, lift),
      mz - lerp(0.5, -4.8, lift),
    ];
    const l: V3 = [
      ZONE.B + 0.1,
      lerp(0.95, 0.8, lift),
      mz - lerp(2.2, 1.6, lift),
    ];
    const dist = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
    return { p, l, f: lerp(64, 60, u), fd: dist, ap: lerp(11.5, 8.5, lift), r: 0, near: 0.04 };
  }

  // S5 (28.60..36.30): Hero Ewing System Wheel Close-Up (small rail wheel -> smooth C0 rear arc -> big road wheel)
  if (n === 5) {
    const mz = monoZ(t);
    const u1 = sprog(t, 28.6, 31.7);
    const u2 = sprog(t, 31.7, 33.8);
    const u3 = sprog(t, 33.8, 36.3);
    // Arc smoothly behind the wagon tail (sin(PI)=0 at start, sin(0)=0 at end -> zero jump!)
    const ang = lerp(Math.PI, 0, u2);
    const p: V3 = u2 <= 0.0001
      ? [lerp(ZONE.B - 2.35, ZONE.B - 2.25, u1), lerp(0.62, 0.50, u1), mz + lerp(1.3, 0.45, u1)]
      : u2 < 0.9999
      ? [ZONE.B + 0.15 + Math.cos(ang) * 2.40, lerp(0.50, 0.86, u2), mz + 0.45 + Math.sin(ang) * 2.75]
      : [ZONE.B + lerp(2.55, 2.75, u3), lerp(0.86, 1.05, u3), mz + lerp(0.45, 0.65, u3)];
    const l: V3 = u2 < 0.5
      ? [MONO.railX, 0.38, mz]
      : [MONO.bigWheelX, 0.68, mz];
    const dist = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
    return { p, l, f: 58, fd: dist, ap: 14, r: 0, near: 0.04 };
  }

  // S6 (36.30..38.50): Villagers laughing on the roadside bank as the odd monorail passes
  if (n === 6) {
    const k = hermite([
      { t: CUTS[5], p: [ZONE.B + 1.6, 1.25, -16.8], l: [ZONE.B + 3.5, 1.18, -19.2], f: 62, fd: 3.1, ap: 14 },
      { t: CUTS[6], p: [ZONE.B + 2.0, 1.22, -17.4], l: [ZONE.B + 3.6, 1.22, -19.2], f: 56, fd: 2.5, ap: 15 },
    ], t);
    return { ...k, r: 0, near: 0.04 };
  }

  // S7 (38.50..47.55): 1908 Steam Narrow-Gauge Train crossing river bridge -> high drone chase!
  if (n === 7) {
    const sz = steamZ(t);
    const lift = smooth(prog(t, 41.8, 47.0));
    const p: V3 = [
      ZONE.C + lerp(2.8, 11.5, lift),
      lerp(0.85, 8.8, lift),
      sz + lerp(-1.8, 10.5, lift),
    ];
    const l: V3 = [
      ZONE.C,
      lerp(1.05, 0.9, lift),
      sz - lerp(1.5, 3.0, lift),
    ];
    const dist = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
    return { p, l, f: lerp(64, 60, lift), fd: dist, ap: lerp(12, 8.5, lift), r: 0, near: 0.04 };
  }

  // S8 (47.55..53.75): Top Station Cliff Edge & Kottagudi Aerial Ropeway Drone
  if (n === 8) {
    const k = hermite([
      { t: CUTS[7], p: [ZONE.D + 4.8, 2.8, 5.2], l: [ZONE.D + 0.5, 1.2, -3.5], f: 66, fd: 8.5, ap: 10 },
      { t: 50.6, p: [ZONE.D + 7.2, 4.6, -2.5], l: [ZONE.D, -5.5, -26.0], f: 64, fd: 22.0, ap: 9 },
      { t: CUTS[8], p: [ZONE.D + 11.5, 8.5, -14.0], l: [ZONE.D, -18.0, -55.0], f: 64, fd: 45.0, ap: 8 },
    ], t);
    return { ...k, r: 0, near: 0.04 };
  }

  // S9 (53.75..62.85): 1924 Great Flood of '99 — Stormy wide drone -> landslide impact + jolt!
  if (n === 9) {
    const k = hermite([
      { t: CUTS[8], p: [ZONE.E + 10.5, 5.2, 13.5], l: [ZONE.E, 0.2, 0.0], f: 66, fd: 16.0, ap: 9 },
      { t: 58.6, p: [ZONE.E + 7.8, 3.2, 9.8], l: [ZONE.E - 1.5, 0.6, 0.0], f: 64, fd: 12.5, ap: 10 },
      { t: CUTS[9], p: [ZONE.E + 11.0, 4.5, 12.5], l: [ZONE.E + 0.5, -1.2, -1.0], f: 66, fd: 15.0, ap: 9.5 },
    ], t);
    // Decaying camera jolt when landslide & bridge snap hit (t = 59.5..61.4)
    const jAge = t - 59.5;
    const jEnv = jAge > 0 && jAge < 1.8 ? Math.exp(-jAge * 2.6) : 0;
    const jx = jEnv * 0.22 * Math.sin(jAge * 58);
    const jy = jEnv * 0.28 * Math.cos(jAge * 67);
    return { ...k, p: [k.p[0] + jx, k.p[1] + jy, k.p[2]], r: jEnv * 0.03 * Math.sin(jAge * 44), near: 0.04 };
  }

  // S10 (62.85..65.90): Silent misty dawn aftermath — lone twisted rail sticking out over washed-out pier
  if (n === 10) {
    const k = hermite([
      { t: CUTS[9], p: [ZONE.E + 3.0, 1.35, 11.5], l: [ZONE.E, 0.2, 7.2], f: 60, fd: 4.8, ap: 13 },
      { t: CUTS[10], p: [ZONE.E + 5.2, 2.2, 14.0], l: [ZONE.E, -0.2, 5.5], f: 62, fd: 8.5, ap: 11 },
    ], t);
    return { ...k, r: 0, near: 0.04 };
  }

  // S11 (65.90..76.00): 3 crisp heritage beats -> sweeping golden drone finale!
  //   a) 65.90..69.40: Old Munnar Station (Tata Tea Office)
  //   b) 69.40..71.50: Aluminium Bridge over river
  //   c) 71.50..76.00: Top Station ruins -> soaring panoramic drone pull-back over the Western Ghats!
  const cutAlum = cutAt(69.40);
  const cutRuins = cutAt(71.50);
  if (t < cutAlum) {
    const k = hermite([
      { t: CUTS[10], p: [ZONE.F - 7.5, 1.9, 14.0], l: [ZONE.F, 2.2, 3.0], f: 62, fd: 13.0, ap: 11 },
      { t: cutAlum, p: [ZONE.F - 4.5, 2.4, 11.2], l: [ZONE.F, 2.3, 3.0], f: 60, fd: 9.5, ap: 11 },
    ], t);
    return { ...k, r: 0, near: 0.04 };
  }
  if (t < cutRuins) {
    const k = hermite([
      { t: cutAlum, p: [ZONE.F + 8.5, 2.4, -15.5], l: [ZONE.F, 0.9, -23.0], f: 62, fd: 11.5, ap: 10 },
      { t: cutRuins, p: [ZONE.F + 6.2, 3.6, -28.0], l: [ZONE.F, 0.8, -23.0], f: 60, fd: 8.5, ap: 10 },
    ], t);
    return { ...k, r: 0, near: 0.04 };
  }
  const k = hermite([
    { t: cutRuins, p: [ZONE.F + 5.2, 1.6, -54.0], l: [ZONE.F, 1.4, -64.0], f: 62, fd: 11.0, ap: 11 },
    { t: 73.80, p: [ZONE.F + 11.0, 6.2, -52.0], l: [ZONE.F, 0.5, -70.0], f: 64, fd: 22.0, ap: 9 },
    { t: DURATION, p: [ZONE.F + 22.0, 15.5, -45.0], l: [ZONE.F - 2.0, -4.0, -90.0], f: 64, fd: 45.0, ap: 8 },
  ], t);
  return { ...k, r: 0, near: 0.04 };
}
