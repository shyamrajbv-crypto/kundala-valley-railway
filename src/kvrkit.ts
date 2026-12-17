// KVR KIT: 1902-1924 Munnar / Kerala costume kit for the Kundala Valley Railway short.
// Plugged into draw.ts cleanly: British colonial planter/engineer (khaki bush jacket, Sam Browne belt, pith helmet),
// Kerala tea plucker (blouse, draped mundu/saree sash, woven bamboo koodai basket), and Kerala railway worker/villager
// (mundu with kasavu border, waistcoat/vest, knotted thorthu headcloth).
import type { CharSpec, Prop } from './draw';

export const isKvr = (s: CharSpec) =>
  s.outfit === 'planter' || s.outfit === 'kerala' || s.outfit === 'plucker' || s.outfit === 'eng';

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return '#' + [f((n >> 16) & 255), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('');
};

export function kvrBody(g: CanvasRenderingContext2D, s: CharSpec, L: string) {
  const dk = shade(s.coat, 0.72), lt = shade(s.coat, 1.15);
  g.lineCap = 'round';
  g.lineJoin = 'round';

  if (s.outfit === 'planter') {
    // Colonial khaki bush jacket: center placket, 4 brass buttons, two chest pockets, Sam Browne leather belt & cross-strap
    g.fillStyle = '#F6F0DF';
    g.strokeStyle = L;
    g.lineWidth = 2.8;
    g.beginPath();
    g.moveTo(110, 180);
    g.lineTo(146, 180);
    g.lineTo(128, 212);
    g.closePath();
    g.fill();
    g.stroke();

    // Collar lapels
    g.fillStyle = dk;
    for (const k of [-1, 1]) {
      g.beginPath();
      g.moveTo(128 + k * 18, 180);
      g.lineTo(128 + k * 34, 188);
      g.lineTo(128 + k * 24, 212);
      g.closePath();
      g.fill();
      g.stroke();
    }

    // Center placket & brass buttons
    g.strokeStyle = L;
    g.lineWidth = 2.8;
    g.beginPath();
    g.moveTo(128, 212);
    g.lineTo(128, 296);
    g.stroke();
    for (const yy of [222, 240, 258, 278]) {
      g.fillStyle = '#D9A93A';
      g.beginPath();
      g.arc(128, yy, 3.6, 0, Math.PI * 2);
      g.fill();
      g.lineWidth = 1.4;
      g.stroke();
    }

    // Twin breast pockets with buttoned flaps
    for (const px of [82, 148]) {
      g.fillStyle = lt;
      g.strokeStyle = L;
      g.lineWidth = 2.2;
      g.beginPath();
      g.roundRect(px, 216, 26, 24, 3);
      g.fill();
      g.stroke();
      g.fillStyle = dk;
      g.beginPath();
      g.roundRect(px - 1, 215, 28, 9, 2);
      g.fill();
      g.stroke();
    }

    // Sam Browne diagonal leather strap & waist belt
    g.strokeStyle = L;
    g.lineWidth = 11;
    g.beginPath();
    g.moveTo(80, 184);
    g.lineTo(176, 272);
    g.stroke();
    g.strokeStyle = '#5E341D';
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(80, 184);
    g.lineTo(176, 272);
    g.stroke();

    // Waist belt + brass buckle
    g.fillStyle = '#5E341D';
    g.strokeStyle = L;
    g.lineWidth = 3;
    g.beginPath();
    g.roundRect(62, 266, 132, 14, 3);
    g.fill();
    g.stroke();
    g.fillStyle = '#E0B244';
    g.beginPath();
    g.roundRect(120, 265, 16, 16, 2);
    g.fill();
    g.stroke();
  } else if (s.outfit === 'plucker') {
    // Tea plucker: woven koodai basket slung behind shoulder + patterned cotton blouse + tucked mundu/saree sash
    g.save();
    g.fillStyle = '#B8884A';
    g.strokeStyle = L;
    g.lineWidth = 3.2;
    g.beginPath();
    g.moveTo(156, 188);
    g.lineTo(206, 198);
    g.lineTo(194, 270);
    g.lineTo(154, 262);
    g.closePath();
    g.fill();
    g.stroke();
    // Basket weave lines & fresh green tea leaves peeking out top
    g.fillStyle = '#4B8E38';
    g.beginPath();
    g.ellipse(181, 192, 22, 9, 0.16, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.strokeStyle = 'rgba(70,40,15,0.45)';
    g.lineWidth = 1.6;
    for (let yy = 208; yy <= 256; yy += 12) {
      g.beginPath();
      g.moveTo(157, yy);
      g.lineTo(198, yy + 6);
      g.stroke();
    }
    g.restore();

    // Draped sari/sash over left shoulder + decorative border
    g.fillStyle = s.accent;
    g.strokeStyle = L;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(82, 182);
    g.quadraticCurveTo(132, 220, 186, 286);
    g.lineTo(170, 298);
    g.quadraticCurveTo(116, 240, 68, 194);
    g.closePath();
    g.fill();
    g.stroke();

    // Gold kasavu hem stripe along the draped sash
    g.strokeStyle = '#E6C25A';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(74, 190);
    g.quadraticCurveTo(122, 236, 174, 292);
    g.stroke();
  } else if (s.outfit === 'eng') {
    // 1908 narrow-gauge locomotive driver / fireman: soot-streaked canvas coat, brass buttons, red kerchief at neck
    g.fillStyle = '#9C2E28';
    g.strokeStyle = L;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(106, 180);
    g.lineTo(150, 180);
    g.lineTo(128, 212);
    g.closePath();
    g.fill();
    g.stroke();

    g.strokeStyle = L;
    g.lineWidth = 2.8;
    g.beginPath();
    g.moveTo(128, 212);
    g.lineTo(128, 296);
    g.stroke();
    for (const yy of [226, 248, 270]) {
      g.fillStyle = '#D8A842';
      g.beginPath();
      g.arc(128, yy, 3.6, 0, Math.PI * 2);
      g.fill();
      g.lineWidth = 1.4;
      g.stroke();
    }
    // Coal smudge on coat
    g.fillStyle = 'rgba(26,20,18,0.22)';
    g.beginPath();
    g.ellipse(92, 250, 14, 22, 0.2, 0, Math.PI * 2);
    g.fill();
  } else {
    // Kerala worker / villager ('kerala'): open-neck vest/shirt or bare shoulder + thorthu towel slung + mundu waist wrap
    if (s.accent) {
      // Draped thorthu towel over left shoulder
      g.fillStyle = s.accent;
      g.strokeStyle = L;
      g.lineWidth = 3;
      g.beginPath();
      g.roundRect(78, 178, 26, 98, 7);
      g.fill();
      g.stroke();
      g.strokeStyle = '#B8342A';
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(80, 262);
      g.lineTo(102, 262);
      g.stroke();
    }
    // Traditional wrapped mundu belt/fold at waist
    g.fillStyle = '#F7F1E2';
    g.strokeStyle = L;
    g.lineWidth = 3.2;
    g.beginPath();
    g.roundRect(62, 272, 132, 30, 5);
    g.fill();
    g.stroke();
    // Gold/colored border band along lower mundu
    g.strokeStyle = '#C99B38';
    g.lineWidth = 3.2;
    g.beginPath();
    g.moveTo(64, 294);
    g.lineTo(192, 294);
    g.stroke();
  }
}

export function kvrHat(g: CanvasRenderingContext2D, s: CharSpec, hx: number, hy: number, L: string): boolean {
  if (s.hat === 'pith') {
    // British colonial Wolseley pith helmet: wide sloped oval brim, rounded dome crown, khaki puggaree band & vent button
    const hc = s.hatCol ?? '#E9DEC0';
    const dk = shade(hc, 0.78);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    // Chin strap
    g.strokeStyle = L;
    g.lineWidth = 4.5;
    g.beginPath();
    g.moveTo(hx - 74, hy - 34);
    g.quadraticCurveTo(hx - 62, hy + 48, hx, hy + 82);
    g.quadraticCurveTo(hx + 62, hy + 48, hx + 74, hy - 34);
    g.stroke();

    // Crown dome
    g.fillStyle = hc;
    g.strokeStyle = L;
    g.lineWidth = 6.5;
    g.beginPath();
    g.moveTo(hx - 78, hy - 54);
    g.bezierCurveTo(hx - 84, hy - 144, hx + 84, hy - 144, hx + 78, hy - 54);
    g.closePath();
    g.fill();
    g.stroke();

    // Puggaree cloth band around base of crown
    g.fillStyle = '#C4A876';
    g.beginPath();
    g.roundRect(hx - 79, hy - 74, 158, 22, 6);
    g.fill();
    g.stroke();

    // Top ventilator button
    g.fillStyle = dk;
    g.beginPath();
    g.ellipse(hx, hy - 128, 12, 6, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();

    // Wide flared sun brim
    g.fillStyle = hc;
    g.beginPath();
    g.moveTo(hx - 116, hy - 48);
    g.quadraticCurveTo(hx, hy - 72, hx + 116, hy - 48);
    g.quadraticCurveTo(hx + 106, hy - 30, hx + 86, hy - 32);
    g.quadraticCurveTo(hx, hy - 50, hx - 86, hy - 32);
    g.quadraticCurveTo(hx - 106, hy - 30, hx - 116, hy - 48);
    g.closePath();
    g.fill();
    g.stroke();
    return true;
  }

  if (s.hat === 'headcloth') {
    // Traditional Kerala knotted cotton headcloth (thorthu turban)
    const hc = s.hatCol ?? '#F4EFE2';
    const dk = shade(hc, 0.8);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    // Side knot tails
    g.fillStyle = dk;
    g.strokeStyle = L;
    g.lineWidth = 4.5;
    g.beginPath();
    g.moveTo(hx + 76, hy - 64);
    g.quadraticCurveTo(hx + 108, hy - 44, hx + 98, hy - 14);
    g.lineTo(hx + 82, hy - 20);
    g.closePath();
    g.fill();
    g.stroke();

    // Wrapped cloth band across crown
    g.fillStyle = hc;
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(hx - 82, hy - 46);
    g.quadraticCurveTo(hx - 86, hy - 102, hx, hy - 106);
    g.quadraticCurveTo(hx + 86, hy - 102, hx + 82, hy - 46);
    g.quadraticCurveTo(hx, hy - 64, hx - 82, hy - 46);
    g.closePath();
    g.fill();
    g.stroke();

    // Fold lines & red border stripe
    g.strokeStyle = '#B8342A';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(hx - 74, hy - 58);
    g.quadraticCurveTo(hx, hy - 74, hx + 74, hy - 58);
    g.stroke();
    return true;
  }

  return false;
}

export function kvrProp(g: CanvasRenderingContext2D, p: Prop, x: number, y: number, side: 1 | -1, L: string): boolean {
  if (p === 'hammer') {
    // Railway track-laying sledgehammer
    g.save();
    g.translate(x, y);
    g.rotate(side * 0.45);
    g.strokeStyle = L;
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(0, 20);
    g.lineTo(0, -64);
    g.stroke();
    g.strokeStyle = '#8B5A2B';
    g.lineWidth = 4.5;
    g.beginPath();
    g.moveTo(0, 20);
    g.lineTo(0, -64);
    g.stroke();
    g.fillStyle = '#4A4E58';
    g.strokeStyle = L;
    g.lineWidth = 4.5;
    g.beginPath();
    g.roundRect(-22, -78, 44, 18, 3);
    g.fill();
    g.stroke();
    g.restore();
    return true;
  }
  return false;
}
