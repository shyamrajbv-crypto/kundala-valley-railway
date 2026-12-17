// Material & texture factory for Kundala Valley Railway.
// Every surface gets a rich procedural colour canvas + matching bump map via tm(), cached by key.
import * as THREE from 'three';
import { ct, plankTex } from './tex2';
import { stoneTex, tileTex, rustTex, timberTex, brassTex, gunTex, clayTex } from './tex3';

const blot = (g: CanvasRenderingContext2D, r: () => number, w: number, h: number, n: number, cols: string[], rad: [number, number], a: number) => {
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, rr = rad[0] + r() * (rad[1] - rad[0]);
    const gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, cols[i % cols.length]);
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = a;
    g.fillStyle = gr;
    g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  g.globalAlpha = 1;
};

// Packed Kerala red-laterite dirt road with cart ruts & gravel
export const lateriteTex = () => ct('laterite', 512, 512, (g, r) => {
  g.fillStyle = '#8A5236';
  g.fillRect(0, 0, 512, 512);
  blot(g, r, 512, 512, 50, ['rgba(58,32,20,1)', 'rgba(168,104,68,1)', 'rgba(110,66,42,1)'], [22, 90], 0.35);
  // Cart wheel ruts running vertically (along Z)
  g.fillStyle = 'rgba(48,26,16,0.35)';
  g.fillRect(140, 0, 36, 512);
  g.fillRect(340, 0, 36, 512);
  for (let i = 0; i < 4500; i++) {
    g.globalAlpha = 0.2 + r() * 0.4;
    g.fillStyle = ['#4E2C1B', '#B87852', '#C9A882', '#6B3D26'][i % 4];
    const sz = 1 + r() * 3.5;
    g.fillRect(r() * 512, r() * 512, sz, sz);
  }
  g.globalAlpha = 1;
}, { repeat: [1, 1] });

// Stenciled plywood tea chest texture ("K.D.H.P. / MUNNAR")
export const teaChestTex = () => ct('tea_chest', 256, 256, (g, r) => {
  g.fillStyle = '#C99D62';
  g.fillRect(0, 0, 256, 256);
  // Horizontal wood grain
  for (let i = 0; i < 80; i++) {
    g.strokeStyle = r() < 0.5 ? 'rgba(90,56,24,0.22)' : 'rgba(245,218,170,0.2)';
    g.lineWidth = 1 + r() * 2;
    const y = r() * 256;
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(256, y + (r() - 0.5) * 4);
    g.stroke();
  }
  // Tin metal corner edging
  g.strokeStyle = '#4E5258';
  g.lineWidth = 18;
  g.strokeRect(9, 9, 238, 238);
  g.fillStyle = '#2A2218';
  g.font = '900 28px "Open Sans", Arial';
  g.textAlign = 'center';
  g.fillText('K.D.H.P.', 128, 108);
  g.font = '800 20px "Open Sans", Arial';
  g.fillText('MUNNAR TEA', 128, 140);
  g.font = '700 16px "Open Sans", Arial';
  g.fillText('ESTD 1902', 128, 168);
});

// Pale-yellow colonial stucco facade (Tata Tea / Old Munnar Station)
export const stuccoYellowTex = () => ct('stucco_yellow', 512, 512, (g, r) => {
  g.fillStyle = '#E6CE7E';
  g.fillRect(0, 0, 512, 512);
  blot(g, r, 512, 512, 45, ['rgba(170,145,75,1)', 'rgba(255,244,195,1)'], [30, 110], 0.25);
  // Subtle damp base & window lintel weathering
  const gr = g.createLinearGradient(0, 360, 0, 512);
  gr.addColorStop(0, 'rgba(60,55,35,0)');
  gr.addColorStop(1, 'rgba(60,55,35,0.28)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 512);
}, { repeat: [1, 1] });

// Silver-grey riveted steel girder texture (Aluminium Bridge)
export const trussSteelTex = () => ct('truss_steel', 256, 256, (g, r) => {
  g.fillStyle = '#9BA4AE';
  g.fillRect(0, 0, 256, 256);
  blot(g, r, 256, 256, 24, ['rgba(55,62,72,1)', 'rgba(220,228,236,1)'], [16, 64], 0.25);
  for (let y = 16; y < 256; y += 32) {
    for (let x = 16; x < 256; x += 32) {
      g.fillStyle = '#5B626B';
      g.beginPath();
      g.arc(x, y, 3.2, 0, Math.PI * 2);
      g.fill();
    }
  }
}, { repeat: [1, 1] });

// Crisp Munnar tea bush leaf-cluster texture
export const teaBushTex = () => ct('tea_bush', 256, 256, (g, r) => {
  g.fillStyle = '#2B5B22';
  g.fillRect(0, 0, 256, 256);
  const cols = ['#3A7B2C', '#4D9436', '#65AB42', '#264E1D', '#7AB84D'];
  for (let i = 0; i < 650; i++) {
    g.fillStyle = cols[i % cols.length];
    g.beginPath();
    g.ellipse(r() * 256, r() * 256, 4 + r() * 7, 2.5 + r() * 4, r() * Math.PI, 0, Math.PI * 2);
    g.fill();
  }
}, { repeat: [1, 1] });

// Signboard painter for in-world readable signs
export const signTex = (key: string, bg: string, fg: string, lines: string[], border = '#1D1814') =>
  ct('sign_' + key, 512, 256, (g) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, 512, 256);
    g.strokeStyle = border;
    g.lineWidth = 14;
    g.strokeRect(7, 7, 498, 242);
    g.fillStyle = fg;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const step = 200 / Math.max(1, lines.length);
    lines.forEach((ln, idx) => {
      g.font = idx === 0 ? '900 40px "Open Sans", Arial' : '800 28px "Open Sans", Arial';
      g.fillText(ln, 256, 36 + step * (idx + 0.5), 460);
    });
  });

const MATS = new Map<string, THREE.MeshStandardMaterial>();
export function tm(
  key: string,
  tex: THREE.Texture,
  o: { rough?: number; metal?: number; bump?: number; rep?: [number, number]; side?: THREE.Side; col?: string } = {}
): THREE.MeshStandardMaterial {
  let m = MATS.get(key);
  if (m) return m;
  let map = tex;
  if (o.rep && (o.rep[0] !== 1 || o.rep[1] !== 1)) {
    map = tex.clone();
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(o.rep[0], o.rep[1]);
    map.needsUpdate = true;
  }
  m = new THREE.MeshStandardMaterial({
    map,
    bumpMap: map,
    bumpScale: o.bump ?? 0.04,
    roughness: o.rough ?? 0.78,
    metalness: o.metal ?? 0.05,
    side: o.side ?? THREE.FrontSide,
    color: o.col ?? '#ffffff',
  });
  m.name = key;
  MATS.set(key, m);
  return m;
}

export const KVR_MATS = () => ({
  laterite: () => tm('laterite', lateriteTex(), { rough: 0.92, bump: 0.06, rep: [2, 16] }),
  railSteel: () => tm('railSteel', gunTex('rail', '#4D5259'), { rough: 0.36, metal: 0.85, bump: 0.02 }),
  railRust: () => tm('railRust', rustTex(), { rough: 0.78, metal: 0.45, bump: 0.05 }),
  sleeper: () => tm('sleeper', timberTex(), { rough: 0.88, bump: 0.05 }),
  stone: () => tm('stone', stoneTex('munnar', '#8D8679'), { rough: 0.90, bump: 0.07, rep: [2, 2] }),
  ruinStone: () => tm('ruinStone', stoneTex('ruin', '#777468'), { rough: 0.92, bump: 0.08, rep: [1, 1] }),
  roofTile: () => tm('roofTile', tileTex(), { rough: 0.74, bump: 0.06, rep: [3, 2] }),
  stuccoYellow: () => tm('stuccoYellow', stuccoYellowTex(), { rough: 0.84, bump: 0.03, rep: [2, 1] }),
  trussSteel: () => tm('trussSteel', trussSteelTex(), { rough: 0.42, metal: 0.76, bump: 0.03, rep: [2, 1] }),
  locoGreen: () => tm('locoGreen', gunTex('loco', '#1E4631'), { rough: 0.42, metal: 0.45, bump: 0.02 }),
  locoBlack: () => tm('locoBlack', gunTex('locoblk', '#1E2026'), { rough: 0.45, metal: 0.65, bump: 0.02 }),
  locoRed: () => tm('locoRed', gunTex('locored', '#8C2520'), { rough: 0.48, metal: 0.35, bump: 0.02 }),
  brass: () => tm('brass', brassTex(), { rough: 0.24, metal: 0.92, bump: 0.01 }),
  plank: () => tm('plank', plankTex('wagon', '#7E5A3A', 512, 256), { rough: 0.82, bump: 0.04 }),
  teaChest: () => tm('teaChest', teaChestTex(), { rough: 0.76, bump: 0.03 }),
  teaBush: () => tm('teaBush', teaBushTex(), { rough: 0.85, bump: 0.06, rep: [2, 2] }),
  mud: () => tm('mud', clayTex(), { rough: 0.94, bump: 0.07, rep: [2, 2] }),
});
