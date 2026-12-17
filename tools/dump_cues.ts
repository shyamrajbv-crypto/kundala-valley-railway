import fs from 'node:fs';
import { DURATION, FPS, CUTS, T, todOf } from '../src/cues';

fs.mkdirSync('voice', { recursive: true });
fs.writeFileSync(
  'voice/cues.json',
  JSON.stringify(
    {
      duration: DURATION,
      fps: FPS,
      cuts: CUTS,
      anchors: T,
      todOf: CUTS.map((_, i) => todOf(i + 1)),
    },
    null,
    1
  )
);
console.log('cuts:', CUTS.map((x) => x.toFixed(2)).join(' '), '| duration:', DURATION);
